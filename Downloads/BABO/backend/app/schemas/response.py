from typing import List, Optional, Any, Dict
from pydantic import BaseModel
from app.schemas.document import DocumentResponse, DocumentListResponse, DocumentChunkResponse
from app.schemas.query import QueryResponse, QueryRequest, SourceItem, HistoricalRuleItem


class HealthResponse(BaseModel):
    status: str
    service: str = "BABO Compliance AI Engine"
    version: str = "1.0.0"
    database: str
    vector_store: str


class HistoryListItem(BaseModel):
    id: str
    ref_id: str
    time: str
    date_group: str
    author: str
    query: str
    target_rule: str
    status: str
    status_label: str
    sources_count: int
    sources_summary: str
    metrics_summary: str
    footer_note: str
    action_text: str
    confidence: Optional[float] = None
    determination: Optional[Dict[str, Any]] = None
    verbatim_excerpt: Optional[Dict[str, Any]] = None
    precedence_history: Optional[List[Dict[str, Any]]] = None
    created_at: str


class HistoryListResponse(BaseModel):
    total: int
    history: List[HistoryListItem]

