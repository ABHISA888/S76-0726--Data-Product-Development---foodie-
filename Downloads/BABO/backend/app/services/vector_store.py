import os
import uuid
from typing import List, Dict, Any, Optional
from qdrant_client import QdrantClient
from qdrant_client.models import (
    VectorParams,
    Distance,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
)
from app.core.config import settings


class VectorStoreService:
    """Manages Qdrant vector collection for document chunk indexing and retrieval."""

    def __init__(self):
        self.collection_name = settings.QDRANT_COLLECTION
        self.dimension = settings.EMBEDDING_DIMENSION
        self.client = self._init_client()
        self._ensure_collection()

    def _init_client(self) -> QdrantClient:
        if settings.QDRANT_URL:
            return QdrantClient(
                url=settings.QDRANT_URL,
                api_key=settings.QDRANT_API_KEY,
            )
        # Use local persistent storage directory
        os.makedirs(settings.QDRANT_PATH, exist_ok=True)
        return QdrantClient(path=settings.QDRANT_PATH)

    def _ensure_collection(self):
        try:
            collections = self.client.get_collections().collections
            exists = any(c.name == self.collection_name for c in collections)
            if not exists:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=self.dimension,
                        distance=Distance.COSINE,
                    ),
                )
        except Exception as e:
            print(f"[VectorStoreService] Error ensuring collection: {e}")

    def upsert_chunks(
        self,
        chunk_ids: List[str],
        vectors: List[List[float]],
        payloads: List[Dict[str, Any]],
    ) -> bool:
        """Upsert chunk embeddings and metadata payloads into Qdrant."""
        if not chunk_ids or not vectors:
            return False

        points = []
        for cid, vec, payload in zip(chunk_ids, vectors, payloads):
            # Qdrant point ID can be UUID or int
            point_id = cid if self._is_valid_uuid(cid) else str(uuid.uuid5(uuid.NAMESPACE_DNS, cid))
            points.append(
                PointStruct(
                    id=point_id,
                    vector=vec,
                    payload=payload,
                )
            )

        self.client.upsert(
            collection_name=self.collection_name,
            points=points,
        )
        return True

    def search(
        self,
        query_vector: List[float],
        top_k: int = 5,
        document_type_filter: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Perform semantic vector similarity search with optional metadata filtering."""
        query_filter = None
        if document_type_filter:
            query_filter = Filter(
                must=[
                    FieldCondition(
                        key="document_type",
                        match=MatchValue(value=document_type_filter),
                    )
                ]
            )

        res = self.client.query_points(
            collection_name=self.collection_name,
            query=query_vector,
            limit=top_k,
            query_filter=query_filter,
            with_payload=True,
        )

        results = []
        for p in res.points:
            payload = p.payload or {}
            results.append(
                {
                    "point_id": str(p.id),
                    "score": float(p.score) if hasattr(p, "score") and p.score is not None else 0.0,
                    **payload,
                }
            )

        return results

    def delete_document_vectors(self, document_id: str) -> bool:
        """Delete all indexed chunk vectors for a given document."""
        try:
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=Filter(
                    must=[
                        FieldCondition(
                            key="document_id",
                            match=MatchValue(value=document_id),
                        )
                    ]
                ),
            )
            return True
        except Exception as e:
            print(f"[VectorStoreService] Error deleting vectors for {document_id}: {e}")
            return False

    @staticmethod
    def _is_valid_uuid(val: str) -> bool:
        try:
            uuid.UUID(str(val))
            return True
        except (ValueError, AttributeError):
            return False

