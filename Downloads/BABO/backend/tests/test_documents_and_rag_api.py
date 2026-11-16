import io
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_document_lifecycle_and_deletion():
    # 1. Upload a synthetic test TXT file
    file_content = b"Section 1.1: Scope\nAll banks must comply with AML directives.\n\nSection 1.2: Threshold\nTransactions above Rs. 100,000 require reporting."
    files = {"file": ("test_compliance_doc.txt", io.BytesIO(file_content), "text/plain")}
    data = {
        "title": "Automated Lifecycle Test Doc",
        "document_type": "Policy",
        "version": "v1.0",
        "published_date": "2025-02-01",
        "effective_date": "2025-02-15",
    }

    resp = client.post("/api/v1/documents", files=files, data=data)
    assert resp.status_code == 200, resp.text
    doc_data = resp.json()
    doc_id = doc_data["id"]
    assert doc_data["title"] == "Automated Lifecycle Test Doc"
    assert doc_data["status"] in ("CURRENT", "ACTIVE")
    assert doc_data["chunks_count"] >= 1

    # 2. Get document details
    get_resp = client.get(f"/api/v1/documents/{doc_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == doc_id

    # 3. Get document chunks
    chunks_resp = client.get(f"/api/v1/documents/{doc_id}/chunks")
    assert chunks_resp.status_code == 200
    chunks = chunks_resp.json()
    assert len(chunks) >= 1
    assert "AML directives" in chunks[0]["text"]

    # 4. List documents
    list_resp = client.get("/api/v1/documents?type=Policy")
    assert list_resp.status_code == 200
    doc_ids = [d["id"] for d in list_resp.json()["documents"]]
    assert doc_id in doc_ids

    # 5. Delete document
    del_resp = client.delete(f"/api/v1/documents/{doc_id}")
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] is True

    # 6. Verify 404 after deletion
    post_del_resp = client.get(f"/api/v1/documents/{doc_id}")
    assert post_del_resp.status_code == 404


def test_query_rag_supported_threshold():
    payload = {
        "question": "Does an ₹8 lakh transaction require additional verification?",
        "top_k": 5,
    }
    resp = client.post("/api/v1/query", json=payload)
    assert resp.status_code == 200, resp.text
    data = resp.json()

    assert data["status"] == "SUPPORTED"
    assert data["review_required"] is False
    assert "additional verification is required" in data["answer"].lower()
    assert len(data["sources"]) > 0
    # Citations must have actual document and section
    top_src = data["sources"][0]
    assert top_src["document"] != ""
    assert top_src["section"] != ""


def test_query_rag_insufficient_evidence():
    payload = {
        "question": "What is the policy for corporate cryptocurrency holdings in 2026?",
        "top_k": 5,
    }
    resp = client.post("/api/v1/query", json=payload)
    assert resp.status_code == 200
    data = resp.json()

    assert data["status"] == "INSUFFICIENT_EVIDENCE"
    assert data["review_required"] is True
    assert "insufficient evidence" in data["answer"].lower()
    assert len(data["sources"]) == 0


def test_query_rag_transitional_ambiguity():
    payload = {
        "question": "Which rule applies to transactions between ₹7 lakh and ₹10 lakh in transitional accounts?",
        "top_k": 5,
    }
    resp = client.post("/api/v1/query", json=payload)
    assert resp.status_code == 200
    data = resp.json()

    assert data["status"] == "REVIEW_REQUIRED"
    assert data["review_required"] is True


def test_history_api():
    # Submit a query first to ensure history exists
    client.post("/api/v1/query", json={"question": "What is the mandatory threshold for filing a Suspicious Transaction Report under PMLA?"})

    # Get history list
    resp = client.get("/api/v1/history")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] > 0
    assert len(data["history"]) > 0

    first_item = data["history"][0]
    hist_id = first_item["id"]

    # Get specific history item
    item_resp = client.get(f"/api/v1/history/{hist_id}")
    assert item_resp.status_code == 200
    item_data = item_resp.json()
    assert item_data["query_id"] == hist_id
    assert item_data["question"] != ""

