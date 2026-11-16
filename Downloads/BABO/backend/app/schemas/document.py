from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from datetime import datetime


class DocumentChunkResponse(BaseModel):
    id: str
    document_id: str
    chunk_index: int
    text: str
    page_number: Optional[int] = None
    section: Optional[str] = None
    chunk_hash: Optional[str] = None
    chunk_metadata: Optional[dict] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class DocumentCreate(BaseModel):
    title: str
    subtitle: Optional[str] = None
    document_type: str = "Circular"
    version: str = "v1.0"
    published_date: Optional[str] = None
    effective_date: Optional[str] = None
    supersedes_id: Optional[str] = None
    supersedes_title: Optional[str] = None
    purpose: Optional[str] = None


class DocumentResponse(BaseModel):
    id: str
    title: str
    subtitle: Optional[str] = None
    filename: str
    file_size: Optional[str] = None
    file_hash: Optional[str] = None
    document_type: str
    status: str
    version: str
    published_date: Optional[str] = None
    effective_date: Optional[str] = None
    supersedes_id: Optional[str] = None
    supersedes_title: Optional[str] = None
    purpose: Optional[str] = None
    statutory_scope: Optional[str] = None
    corpus_volume: Optional[str] = None
    chunks_count: Optional[int] = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class DocumentListResponse(BaseModel):
    total: int
    documents: List[DocumentResponse]

