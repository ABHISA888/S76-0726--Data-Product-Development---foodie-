# BABO — Banking Compliance AI Assistant

> **"Ask a compliance question. Get a grounded answer. See the evidence."**

BABO is an institutional-grade, evidence-backed AI assistant purpose-built for banking compliance officers and risk management teams. It ingests complex regulatory circulars, master directions, audit reports, and internal policies, providing verifiable answers with traceable citations to exact documents, statutory sections, and pages.

---

## Key Capabilities

- **Deterministic Grounding**: Every answer is anchored strictly in indexed regulatory documentation. Hallucination is actively guarded against.
- **Traceable Citations**: Lineage references provide exact document name, classification, published date, effective enforcement date, statutory section, and page number.
- **Temporal & Supersession Analysis**: Understands regulatory evolution over time (e.g., 2023 baseline vs. 2024 interim clarification vs. 2025 gazette update). Accurately applies newer governing thresholds that explicitly supersede historical rules.
- **Mathematical Variance Auditing**: Compares inquiry amounts against statutory thresholds (e.g. ₹8,00,000 exceeds ₹7,00,000 statutory cap by +14.3%) and flags required dual sign-off or Enhanced Customer Due Diligence (EDD).
- **Ambiguity & Conflict Detection**: Identifies conflicting circulars or transitional account overlaps and elevates them to `REVIEW_REQUIRED` or `CONFLICT` with human-in-the-loop attestation.
- **Institutional Design System**: Built with the **Midnight Intelligence** visual design system adhering closely to the provided Stitch designs.

---

## Tech Stack & Architecture

### Backend
- **Framework**: FastAPI (Python 3.10+ / 3.14 compatible)
- **Validation**: Pydantic v2 & Pydantic Settings
- **Relational DB**: PostgreSQL (production/docker) with automatic local SQLite fallback (`sqlite:///./babo.db`)
- **Vector Database**: Qdrant (dense vector similarity search via HNSW cosine distance)
- **Embeddings & AI**: OpenAI API (`text-embedding-3-small`, `gpt-4o`) with unit-normalized deterministic fallback when external credentials are offline
- **Extraction**: PyMuPDF (`pymupdf`) for PDFs, `python-docx` for Word documents, standard Python for TXT
- **Test Suite**: Pytest & HTTPX (`15 passing unit and integration tests`)

### Frontend
- **Framework**: Next.js 16 (App Router with Turbopack)
- **UI Engine**: React 19, TypeScript
- **Styling**: Tailwind CSS
- **Design System**: Midnight Intelligence
  - Background: `#F7F8F6`
  - Sidebar: `#0B1220`
  - Surface: `#FFFFFF`
  - AI Accent: `#635BFF`
  - Secondary AI: `#35C2C9`
  - Verified: `#16866A`
  - Review: `#C98A22`
  - Conflict: `#C94B5B`
- **Typography**: Manrope & JetBrains Mono

---

## Implemented Frontend Screens (Stitch Designs)

1. **Ask BABO (`/`)**: Natural language inquiry box with regulatory scope selector, suggestion chips, and live signal pipeline status.
2. **Answer and Verification (`/answer`)**: Full formal determination view, mathematical threshold comparison bar, verbatim excerpt, citations, and 2023-2025 precedence history.
3. **Knowledge Base (`/documents`)**: Document repository with type/status filters, search, document inspector, and delete capabilities.
4. **Add Document (`/documents/add`)**: Drag-and-drop document upload (PDF, DOCX, TXT) with statutory metadata collection and live pipeline telemetry.
5. **Verification History (`/history`)**: Immutable audit trail ledger grouped by date, with search, review focus filtering, and JSON export.
6. **Source Viewer (`/documents/[id]` and `/source`)**: Side-by-side evidence inspection, clause navigator, page references, verbatim copy, and zoom controls.
7. **Officer Profile & Settings (`/profile`)**: Institutional node parameters, audit export preferences, and officer credential management.

---

## Directory Structure

```
BABO/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── documents.py      # Upload, list, detail, delete, chunks
│   │   │   │   ├── query.py          # RAG compliance inquiry endpoint
│   │   │   │   ├── history.py        # Audit trail history retrieval
│   │   │   │   └── health.py         # Versioned health check
│   │   ├── core/
│   │   │   └── config.py             # App configuration (ports, keys, paths)
│   │   ├── db/
│   │   │   ├── database.py           # DB engine, session & init
│   │   │   └── models.py             # SQLAlchemy models (Documents, Chunks, QueryHistory)
│   │   ├── schemas/
│   │   │   ├── document.py           # Document Pydantic schemas
│   │   │   ├── query.py              # Query request/response schemas
│   │   │   └── response.py           # Health & History schemas
│   │   ├── services/
│   │   │   ├── extraction.py         # PDF, DOCX, TXT text extractors
│   │   │   ├── chunking.py           # Section & page-aware chunking
│   │   │   ├── embeddings.py         # OpenAI & deterministic dense vectors
│   │   │   ├── vector_store.py       # Qdrant client management
│   │   │   ├── ingestion.py          # Ingestion pipeline coordinator
│   │   │   ├── applicability.py      # Temporal rule precedence & threshold engine
│   │   │   ├── retrieval.py          # Vector search & re-ranking
│   │   │   ├── rag.py                # LLM grounded generation & audit logging
│   │   │   └── citations.py          # Strict evidence citation builder
│   │   └── main.py                   # FastAPI entrypoint with CORS & lifespan
│   ├── tests/
│   │   ├── test_health.py            # Health endpoint tests
│   │   ├── test_extraction.py        # Extraction tests (PDF, DOCX, TXT)
│   │   ├── test_chunking.py          # Chunking & metadata tests
│   │   ├── test_vector_store.py      # Qdrant upsert, search, delete tests
│   │   └── test_documents_and_rag_api.py # Full RAG & API integration tests
│   ├── seed.py                       # Synthetic demo collection generator & indexer
│   ├── requirements.txt              # Backend dependencies
│   ├── run.py                        # Local runner script (Port 8001)
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # 1. Ask BABO
│   │   │   ├── answer/page.tsx       # 2. Answer & Verification
│   │   │   ├── documents/page.tsx    # 3. Knowledge Base
│   │   │   ├── documents/add/page.tsx# 4. Add Document
│   │   │   ├── documents/[id]/page.tsx# 6. Document Source Viewer
│   │   │   ├── history/page.tsx      # 5. Verification History
│   │   │   ├── profile/page.tsx      # 7. Officer Profile & Node Settings
│   │   │   ├── source/page.tsx       # Standalone Source Inspection
│   │   │   ├── layout.tsx
│   │   │   └── globals.css           # Midnight Intelligence design system styles
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── SourceViewerDrawer.tsx
│   │   └── lib/
│   │       ├── api.ts                # Centralized typed API client
│   │       └── mock-data.ts          # Stitch design taxonomy & baseline
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Local Development & Setup

### Port Configuration Notice
> **IMPORTANT**: The backend is configured to use **Port 8001** by default to prevent conflicts with Jenkins running on Port 8000. Next.js runs on **Port 3000**.

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Configure environment variables:
cp .env.example .env

# Seed the synthetic compliance document collection
python seed.py

# Start the FastAPI backend server on port 8001
python run.py
# Or: uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

Backend URLs:
- **API Base**: [http://localhost:8001](http://localhost:8001)
- **Interactive Swagger Docs**: [http://localhost:8001/docs](http://localhost:8001/docs)
- **Health Check**: [http://localhost:8001/health](http://localhost:8001/health)

### 2. Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Configure environment variables (points to port 8001)
cp .env.example .env.local

# Run production build check
npm run build

# Start Next.js development server
npm run dev
```

Frontend URL:
- **Application**: [http://localhost:3000](http://localhost:3000)

---

## Synthetic Demo Collection & Seed Data

The project includes a repeatable synthetic compliance collection generator (`python backend/seed.py`). It produces 5 realistic compliance files:

1. **`Regulatory Update 2025.pdf`**: Official Gazette notification establishing a strict **₹7,00,000** verification threshold cap, mandatory dual sign-off, and explicit supersession of Circular 2024/09 effective **15 March 2025**.
2. **`Regulatory Update 2024.pdf`**: Annual prudential update with interim **₹10,00,000** threshold.
3. **`Regulatory Update 2023.txt`**: Historical base KYC direction with **₹5,00,000** threshold.
4. **`Customer Verification Circular.docx`**: Master Direction on KYC, Video KYC (V-CIP) geotagging, Politically Exposed Persons (PEP) diligence, and 30-day beneficial ownership (UBO) SLA.
5. **`Transaction Monitoring Policy.pdf`**: Internal AML-CFT policy, structuring/smurfing surveillance below ₹50,000 in 48-hour windows, and mandatory PMLA Rule 7(3) STR reporting with zero monetary threshold.

---

## Running Automated Tests

Run backend tests:

```bash
PYTHONPATH=backend backend/.venv/bin/pytest backend/tests/ -v
```

Test Results (15/15 passing):
- `test_root_endpoint`: Verifies API info and status
- `test_health_endpoint`: Verifies top-level `/health`
- `test_api_v1_health_endpoint`: Verifies DB and vector store health
- `test_pdf_extraction`: Tests PyMuPDF page and section extraction
- `test_docx_extraction`: Tests DOCX heading and paragraph extraction
- `test_txt_extraction`: Tests TXT extraction
- `test_unsupported_file_extension`: Validates format restrictions
- `test_chunking_and_metadata_preservation`: Tests clause chunking with metadata
- `test_embedding_generation`: Tests 1536-dim normalized vector generation
- `test_vector_store_upsert_search_delete`: Tests Qdrant indexing, cosine retrieval, and cascade deletion
- `test_document_lifecycle_and_deletion`: End-to-end document upload, chunks retrieval, and deletion consistency
- `test_query_rag_supported_threshold`: Tests ₹8 lakh inquiry against ₹7 lakh threshold (Returns `SUPPORTED`)
- `test_query_rag_insufficient_evidence`: Tests unsupported query (Returns `INSUFFICIENT_EVIDENCE`)
- `test_query_rag_transitional_ambiguity`: Tests transitional overlap (Returns `REVIEW_REQUIRED`)
- `test_history_api`: Tests verification history persistence and retrieval

---

## Docker Compose Setup

To launch the complete containerized stack (PostgreSQL + Qdrant + FastAPI + Next.js):

```bash
docker compose up --build -d
```

Services:
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend**: [http://localhost:8001](http://localhost:8001)
- **Qdrant Vector DB**: [http://localhost:6333](http://localhost:6333)
- **PostgreSQL**: Port 5432
