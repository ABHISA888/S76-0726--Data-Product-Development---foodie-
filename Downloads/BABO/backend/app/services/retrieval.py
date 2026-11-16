from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.services.embeddings import EmbeddingService
from app.services.vector_store import VectorStoreService
from app.db.models import Document, DocumentChunk


class RetrievalService:
    """Performs semantic vector search and metadata-aware candidate ranking."""

    def __init__(
        self,
        embedding_service: Optional[EmbeddingService] = None,
        vector_store: Optional[VectorStoreService] = None,
    ):
        self.embedding_service = embedding_service or EmbeddingService()
        self.vector_store = vector_store or VectorStoreService()

    def retrieve_candidates(
        self,
        query: str,
        top_k: int = 5,
        document_type_filter: Optional[str] = None,
        db: Optional[Session] = None,
    ) -> List[Dict[str, Any]]:
        """
        1. Embeds user query.
        2. Queries Qdrant vector index.
        3. Enriches and re-ranks with database records.
        """
        if not query.strip():
            return []

        # 1. Generate Query Vector
        query_vector = self.embedding_service.generate_embedding(query)

        # 2. Vector Search in Qdrant
        raw_results = self.vector_store.search(
            query_vector=query_vector,
            top_k=top_k * 2,  # Retrieve slightly more for re-ranking
            document_type_filter=document_type_filter,
        )

        if not raw_results and db:
            # Fallback to database search if vector store returns empty (e.g. cold start)
            return self._db_keyword_fallback(query, top_k, db)

        # 3. Enrich & Rank candidates
        enriched_results = []
        for r in raw_results:
            doc_id = r.get("document_id")
            score = r.get("score", 0.0)

            # Metadata boost for explicit matches
            doc_title = r.get("document", "")
            eff_date = r.get("effective_date", "")

            adjusted_score = score
            if "2025" in doc_title or "2025" in eff_date:
                adjusted_score += 0.05
            if "superseded" in doc_title.lower() or "superseded" in r.get("status", "").lower():
                adjusted_score -= 0.1

            enriched_results.append({**r, "adjusted_score": adjusted_score})

        # Sort by adjusted score descending
        enriched_results.sort(key=lambda x: x.get("adjusted_score", 0.0), reverse=True)
        return enriched_results[:top_k]

    def _db_keyword_fallback(
        self, query: str, top_k: int, db: Session
    ) -> List[Dict[str, Any]]:
        """Keyword search fallback against PostgreSQL/database chunks."""
        keywords = [w.lower() for w in query.split() if len(w) > 3]
        if not keywords:
            return []

        # Query chunks containing keywords
        chunks = (
            db.query(DocumentChunk, Document)
            .join(Document, DocumentChunk.document_id == Document.id)
            .all()
        )

        scored = []
        for chunk, doc in chunks:
            text_lower = chunk.text.lower()
            matches = sum(1 for kw in keywords if kw in text_lower)
            if matches > 0:
                scored.append(
                    {
                        "chunk_id": chunk.id,
                        "document_id": doc.id,
                        "document": doc.title,
                        "document_type": doc.document_type,
                        "version": doc.version,
                        "published_date": doc.published_date or "",
                        "effective_date": doc.effective_date or "",
                        "page": chunk.page_number,
                        "section": chunk.section or "General",
                        "text": chunk.text,
                        "score": round(matches / len(keywords), 3),
                    }
                )

        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]

