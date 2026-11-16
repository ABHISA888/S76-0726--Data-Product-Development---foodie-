from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.query import QueryRequest, QueryResponse
from app.services.rag import RAGService

router = APIRouter(prefix="/query", tags=["Query"])


@router.post("", response_model=QueryResponse, summary="Submit compliance inquiry to BABO")
def query_compliance(
    request: QueryRequest,
    db: Session = Depends(get_db),
):
    """
    Submits a natural language banking compliance query.
    Performs dense vector retrieval in Qdrant, applies temporal/supersession evaluation,
    synthesizes a grounded answer, builds strict citations, records audit history,
    and returns a structured compliance response.
    """
    try:
        rag_service = RAGService()
        return rag_service.execute_query(request, db=db)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Compliance query processing failed: {str(e)}",
        )

