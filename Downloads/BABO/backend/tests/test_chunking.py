from app.services.extraction import ExtractedSegment
from app.services.chunking import DocumentChunker


def test_chunking_and_metadata_preservation():
    chunker = DocumentChunker(target_chunk_size=300, chunk_overlap=50)

    segments = [
        ExtractedSegment(
            text="Section 3.1: First paragraph with compliance text. " * 5,
            page_number=1,
            section="Section 3.1",
        ),
        ExtractedSegment(
            text="Section 3.2: Second paragraph with critical threshold limit. " * 8,
            page_number=2,
            section="Section 3.2",
        ),
    ]

    doc_meta = {
        "document_id": "test-doc-123",
        "document_title": "Test Circular 2025",
        "document_type": "Circular",
        "version": "v1.0",
        "published_date": "2025-01-01",
        "effective_date": "2025-01-15",
    }

    chunks = chunker.chunk_segments(segments, doc_meta)
    assert len(chunks) >= 2

    # Verify metadata preservation on every chunk
    for c in chunks:
        assert c.metadata["document_id"] == "test-doc-123"
        assert c.metadata["document_title"] == "Test Circular 2025"
        assert c.metadata["version"] == "v1.0"
        assert c.page_number in (1, 2)
        assert c.section is not None
        assert len(c.text) > 0

