import os
import shutil
import uuid
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.models import Document, DocumentChunk
from app.services.extraction import DocumentExtractor
from app.services.chunking import DocumentChunker
from app.services.embeddings import EmbeddingService
from app.services.vector_store import VectorStoreService


class IngestionService:
    """Orchestrates document validation, storage, text extraction, chunking, embedding, and vector indexing."""

    def __init__(
        self,
        embedding_service: Optional[EmbeddingService] = None,
        vector_store: Optional[VectorStoreService] = None,
    ):
        self.extractor = DocumentExtractor()
        self.chunker = DocumentChunker()
        self.embedding_service = embedding_service or EmbeddingService()
        self.vector_store = vector_store or VectorStoreService()

    def process_file_upload(
        self,
        db: Session,
        temp_file_path: str,
        original_filename: str,
        title: str,
        subtitle: Optional[str] = None,
        document_type: str = "Circular",
        version: str = "v1.0",
        published_date: Optional[str] = None,
        effective_date: Optional[str] = None,
        supersedes_id: Optional[str] = None,
        supersedes_title: Optional[str] = None,
        purpose: Optional[str] = None,
    ) -> Document:
        """
        Validates, saves, extracts, chunks, embeds, and indexes a compliance document.
        """
        # Validate extension
        _, ext = os.path.splitext(original_filename.lower())
        if ext not in DocumentExtractor.ALLOWED_EXTENSIONS:
            raise ValueError(f"Unsupported file format: {ext}. Permitted formats: PDF, DOCX, TXT.")

        file_size_bytes = os.path.getsize(temp_file_path)
        if file_size_bytes > settings.MAX_UPLOAD_SIZE_BYTES:
            raise ValueError(f"File exceeds maximum allowed size ({settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)}MB).")

        # Generate unique document ID and persistent path
        doc_id = str(uuid.uuid4())
        safe_filename = f"{doc_id}_{os.path.basename(original_filename)}"
        saved_path = os.path.join(settings.UPLOAD_DIR, safe_filename)

        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        shutil.copyfile(temp_file_path, saved_path)

        file_size_formatted = f"{(file_size_bytes / (1024 * 1024)):.1f} MB" if file_size_bytes >= 1024 * 1024 else f"{(file_size_bytes / 1024):.1f} KB"

        # Compute initial hash & create preliminary database record
        file_hash = DocumentExtractor.compute_sha256(saved_path)

        # Check for supersedes title if ID provided
        if supersedes_id and not supersedes_title:
            sup_doc = db.query(Document).filter(Document.id == supersedes_id).first()
            if sup_doc:
                supersedes_title = sup_doc.title
                # Mark previous document as SUPERSEDED if currently active
                if sup_doc.status in ("CURRENT", "ACTIVE"):
                    sup_doc.status = "SUPERSEDED"

        doc = Document(
            id=doc_id,
            title=title or os.path.splitext(original_filename)[0],
            subtitle=subtitle or f"{document_type} / Regulatory Reference",
            filename=original_filename,
            file_path=saved_path,
            file_size=file_size_formatted,
            file_hash=file_hash,
            document_type=document_type,
            status="PROCESSING",
            version=version or "v1.0",
            published_date=published_date,
            effective_date=effective_date,
            supersedes_id=supersedes_id,
            supersedes_title=supersedes_title,
            purpose=purpose or f"Compliance documentation for {title}",
            statutory_scope="Pending Ingestion",
            corpus_volume="Pending Ingestion",
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)

        try:
            # 1. Extraction
            segments, page_count, _ = self.extractor.extract(saved_path)

            # 2. Chunking
            doc_meta = {
                "document_id": doc_id,
                "document_title": doc.title,
                "document_type": doc.document_type,
                "version": doc.version,
                "published_date": doc.published_date or "",
                "effective_date": doc.effective_date or "",
                "file_hash": file_hash,
            }
            chunks = self.chunker.chunk_segments(segments, doc_meta)

            if not chunks:
                raise ValueError("No text chunks could be generated from document content.")

            # 3. Create database chunk records
            chunk_records = []
            chunk_texts = []
            chunk_ids = []
            payloads = []

            for c in chunks:
                chunk_id = str(uuid.uuid4())
                chunk_rec = DocumentChunk(
                    id=chunk_id,
                    document_id=doc_id,
                    chunk_index=c.chunk_index,
                    text=c.text,
                    page_number=c.page_number,
                    section=c.section,
                    chunk_hash=DocumentExtractor.compute_sha256(saved_path),
                    chunk_metadata=c.metadata,
                )
                chunk_records.append(chunk_rec)
                chunk_ids.append(chunk_id)
                chunk_texts.append(c.text)
                payloads.append(
                    {
                        "chunk_id": chunk_id,
                        "document_id": doc_id,
                        "document": doc.title,
                        "document_type": doc.document_type,
                        "version": doc.version,
                        "published_date": doc.published_date or "",
                        "effective_date": doc.effective_date or "",
                        "page": c.page_number,
                        "section": c.section or "General",
                        "text": c.text,
                    }
                )

            db.add_all(chunk_records)

            # 4. Generate Embeddings
            embeddings = self.embedding_service.generate_embeddings(chunk_texts)

            # 5. Index in Qdrant
            self.vector_store.upsert_chunks(
                chunk_ids=chunk_ids,
                vectors=embeddings,
                payloads=payloads,
            )

            # 6. Mark Document as Ready
            page_label = f"{page_count} pages" if page_count > 1 else "1 page"
            doc.corpus_volume = f"{page_label} - {len(chunks)} chunks"
            doc.statutory_scope = f"{len(segments)} clauses / sections"
            doc.status = "CURRENT" if "2025" in doc.title or "Master" in doc.title else "ACTIVE"
            db.commit()
            db.refresh(doc)
            return doc

        except Exception as e:
            db.rollback()
            doc.status = "FAILED"
            db.commit()
            print(f"[IngestionService] Ingestion failed for {original_filename}: {e}")
            raise e

