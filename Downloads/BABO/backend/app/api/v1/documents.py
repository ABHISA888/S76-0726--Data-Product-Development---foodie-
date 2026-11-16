import os
import tempfile
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Document, DocumentChunk
from app.schemas.document import (
    DocumentResponse,
    DocumentListResponse,
    DocumentChunkResponse,
)
from app.services.ingestion import IngestionService
from app.services.vector_store import VectorStoreService

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("", response_model=DocumentResponse, summary="Upload and process compliance document")
async def upload_document(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    subtitle: Optional[str] = Form(None),
    document_type: str = Form("Circular"),
    version: str = Form("v1.0"),
    published_date: Optional[str] = Form(None),
    effective_date: Optional[str] = Form(None),
    supersedes_id: Optional[str] = Form(None),
    supersedes_title: Optional[str] = Form(None),
    purpose: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    """
    Upload a PDF, DOCX, or TXT compliance document.
    Extracts text, preserves pages/sections, generates chunks and embeddings,
    indexes into Qdrant, and persists document metadata.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename missing from uploaded file.")

    # Save to temp file for processing
    _, ext = os.path.splitext(file.filename.lower())
    if ext not in {".pdf", ".docx", ".txt"}:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Supported formats: .pdf, .docx, .txt",
        )

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_f:
        content = await file.read()
        temp_f.write(content)
        temp_file_path = temp_f.name

    try:
        service = IngestionService()
        doc = service.process_file_upload(
            db=db,
            temp_file_path=temp_file_path,
            original_filename=file.filename,
            title=title or os.path.splitext(file.filename)[0],
            subtitle=subtitle,
            document_type=document_type,
            version=version,
            published_date=published_date,
            effective_date=effective_date,
            supersedes_id=supersedes_id,
            supersedes_title=supersedes_title,
            purpose=purpose,
        )

        chunks_count = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).count()

        return DocumentResponse(
            id=doc.id,
            title=doc.title,
            subtitle=doc.subtitle,
            filename=doc.filename,
            file_size=doc.file_size,
            file_hash=doc.file_hash,
            document_type=doc.document_type,
            status=doc.status,
            version=doc.version,
            published_date=doc.published_date,
            effective_date=doc.effective_date,
            supersedes_id=doc.supersedes_id,
            supersedes_title=doc.supersedes_title,
            purpose=doc.purpose,
            statutory_scope=doc.statutory_scope,
            corpus_volume=doc.corpus_volume,
            chunks_count=chunks_count,
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Document processing failed: {str(e)}")
    finally:
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)


@router.get("", response_model=DocumentListResponse, summary="List all documents")
def list_documents(
    search: Optional[str] = Query(None, description="Search term for title or purpose"),
    type: Optional[str] = Query(None, description="Filter by document type"),
    status: Optional[str] = Query(None, description="Filter by status"),
    db: Session = Depends(get_db),
):
    query = db.query(Document)

    if type and type != "All" and type != "All Types":
        query = query.filter(Document.document_type == type)

    if status and status != "All":
        query = query.filter(Document.status == status)

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (Document.title.ilike(search_filter))
            | (Document.purpose.ilike(search_filter))
            | (Document.filename.ilike(search_filter))
        )

    docs = query.order_by(Document.created_at.desc()).all()

    doc_responses = []
    for d in docs:
        c_count = db.query(DocumentChunk).filter(DocumentChunk.document_id == d.id).count()
        doc_responses.append(
            DocumentResponse(
                id=d.id,
                title=d.title,
                subtitle=d.subtitle,
                filename=d.filename,
                file_size=d.file_size,
                file_hash=d.file_hash,
                document_type=d.document_type,
                status=d.status,
                version=d.version,
                published_date=d.published_date,
                effective_date=d.effective_date,
                supersedes_id=d.supersedes_id,
                supersedes_title=d.supersedes_title,
                purpose=d.purpose,
                statutory_scope=d.statutory_scope,
                corpus_volume=d.corpus_volume,
                chunks_count=c_count,
                created_at=d.created_at,
                updated_at=d.updated_at,
            )
        )

    return DocumentListResponse(total=len(doc_responses), documents=doc_responses)


@router.get("/{document_id}", response_model=DocumentResponse, summary="Get document details")
def get_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    chunks_count = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).count()

    return DocumentResponse(
        id=doc.id,
        title=doc.title,
        subtitle=doc.subtitle,
        filename=doc.filename,
        file_size=doc.file_size,
        file_hash=doc.file_hash,
        document_type=doc.document_type,
        status=doc.status,
        version=doc.version,
        published_date=doc.published_date,
        effective_date=doc.effective_date,
        supersedes_id=doc.supersedes_id,
        supersedes_title=doc.supersedes_title,
        purpose=doc.purpose,
        statutory_scope=doc.statutory_scope,
        corpus_volume=doc.corpus_volume,
        chunks_count=chunks_count,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )


@router.delete("/{document_id}", summary="Delete document and associated chunks")
def delete_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # 1. Delete physical file if exists
    if doc.file_path and os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except OSError:
            pass

    # 2. Delete vectors from Qdrant
    vector_store = VectorStoreService()
    vector_store.delete_document_vectors(document_id)

    # 3. Delete database record (cascades to chunks)
    db.delete(doc)
    db.commit()

    return {"deleted": True, "document_id": document_id}


@router.get("/{document_id}/chunks", response_model=List[DocumentChunkResponse], summary="Get extracted chunks")
def get_document_chunks(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index.asc())
        .all()
    )

    return chunks

