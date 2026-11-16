from fastapi import APIRouter
from app.core.config import settings
from app.db.database import engine
from app.schemas.response import HealthResponse
from app.services.vector_store import VectorStoreService

router = APIRouter()


@router.get("/health", response_model=HealthResponse, summary="Health check endpoint")
def health_check():
    # Test DB
    db_status = "connected"
    try:
        with engine.connect() as conn:
            pass
    except Exception as e:
        db_status = f"error: {str(e)}"

    # Test Qdrant
    vector_status = "connected"
    try:
        vs = VectorStoreService()
        vs.client.get_collections()
    except Exception as e:
        vector_status = f"error: {str(e)}"

    return HealthResponse(
        status="ok",
        service=settings.PROJECT_NAME,
        version="1.0.0",
        database=db_status,
        vector_store=vector_status,
    )
