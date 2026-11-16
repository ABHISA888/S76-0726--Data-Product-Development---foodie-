from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field


class QueryRequest(BaseModel):
    question: str = Field(..., min_length=2, description="Natural language compliance question")
    document_type_filter: Optional[str] = Field(None, description="Optional document type filter")
    top_k: int = Field(5, ge=1, le=20, description="Number of evidence chunks to retrieve")


class SourceItem(BaseModel):
    document_id: Optional[str] = None
    chunk_id: Optional[str] = None
    document: str
    document_type: Optional[str] = None
    version: Optional[str] = None
    published_date: Optional[str] = None
    effective_date: Optional[str] = None
    section: Optional[str] = None
    page: Optional[int] = None
    excerpt: str
    relevance_score: Optional[float] = None


class HistoricalRuleItem(BaseModel):
    year: str
    amount: Optional[str] = None
    title: str
    notes: str
    badge: str  # ACTIVE, SUPERSEDED, ARCHIVED


class DeterminationData(BaseModel):
    headline: str
    summary: str
    inquiry_amount: Optional[str] = None
    applicable_threshold: Optional[str] = None
    variance: Optional[str] = None
    mathematical_comparison: Optional[str] = None


class QueryResponse(BaseModel):
    query_id: str
    ref_id: str
    question: str
    answer: str
    explanation: str
    status: str  # SUPPORTED, INSUFFICIENT_EVIDENCE, CONFLICT, REVIEW_REQUIRED
    status_label: Optional[str] = None
    review_required: bool = False
    confidence: Optional[float] = None
    sources: List[SourceItem] = []
    conflicts: List[str] = []
    historical_rules: List[HistoricalRuleItem] = []
    determination: Optional[DeterminationData] = None
    verbatim_excerpt: Optional[Dict[str, Any]] = None
    created_at: Optional[str] = None

