import uuid
from app.services.embeddings import EmbeddingService
from app.services.vector_store import VectorStoreService


def test_embedding_generation():
    service = EmbeddingService()
    vec = service.generate_embedding("Test compliance text")
    assert len(vec) == 1536
    # Check normalized
    mag = sum(x**2 for x in vec) ** 0.5
    assert abs(mag - 1.0) < 1e-4


def test_vector_store_upsert_search_delete():
    vs = VectorStoreService()
    doc_id = str(uuid.uuid4())
    chunk_id = str(uuid.uuid4())
    emb_service = EmbeddingService()

    vector = emb_service.generate_embedding("Mandatory customer identification requirement")

    payload = {
        "chunk_id": chunk_id,
        "document_id": doc_id,
        "document": "Test Integration Document",
        "document_type": "Circular",
        "text": "Mandatory customer identification requirement for high value accounts.",
    }

    # Upsert
    success = vs.upsert_chunks(
        chunk_ids=[chunk_id],
        vectors=[vector],
        payloads=[payload],
    )
    assert success is True

    # Search
    search_vec = emb_service.generate_embedding("customer identification requirement")
    results = vs.search(query_vector=search_vec, top_k=5)
    assert len(results) >= 1
    found_doc_ids = [r.get("document_id") for r in results]
    assert doc_id in found_doc_ids

    # Delete
    del_success = vs.delete_document_vectors(doc_id)
    assert del_success is True

    # Verify deleted
    post_results = vs.search(query_vector=search_vec, top_k=5)
    post_doc_ids = [r.get("document_id") for r in post_results]
    assert doc_id not in post_doc_ids

