"""API v1 router."""
from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.documents import router as documents_router
from app.api.v1.query import router as query_router
from app.api.v1.history import router as history_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["Health"])
api_router.include_router(documents_router)
api_router.include_router(query_router)
api_router.include_router(history_router)
