import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
)
from sqlalchemy.orm import relationship
from app.db.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    title = Column(String(255), nullable=False, index=True)
    subtitle = Column(String(255), nullable=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(String(50), nullable=True)
    file_hash = Column(String(64), nullable=True, index=True)
    document_type = Column(String(100), nullable=False, default="Circular")
    status = Column(String(50), nullable=False, default="PROCESSING")  # CURRENT, ACTIVE, SUPERSEDED, REVIEW_REQUIRED, CONFLICT, PROCESSING, FAILED
    version = Column(String(50), nullable=False, default="v1.0")
    published_date = Column(String(50), nullable=True)
    effective_date = Column(String(50), nullable=True)
    supersedes_id = Column(String, nullable=True)
    supersedes_title = Column(String(255), nullable=True)
    purpose = Column(Text, nullable=True)
    statutory_scope = Column(String(255), nullable=True)
    corpus_volume = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")
    query_sources = relationship("QuerySource", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    document_id = Column(String, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False)
    text = Column(Text, nullable=False)
    page_number = Column(Integer, nullable=True)
    section = Column(String(255), nullable=True)
    chunk_hash = Column(String(64), nullable=True)
    chunk_metadata = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    document = relationship("Document", back_populates="chunks")


class QueryHistory(Base):
    __tablename__ = "query_history"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    ref_id = Column(String(50), nullable=False, unique=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    explanation = Column(Text, nullable=True)
    status = Column(String(50), nullable=False, default="SUPPORTED")  # SUPPORTED, INSUFFICIENT_EVIDENCE, CONFLICT, REVIEW_REQUIRED
    status_label = Column(String(100), nullable=True)
    review_required = Column(Boolean, default=False)
    confidence = Column(Float, nullable=True)
    determination = Column(JSON, nullable=True)  # headline, summary, inquiry_amount, applicable_threshold, variance, etc.
    precedence_history = Column(JSON, nullable=True)  # historical progression
    conflicts = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    sources = relationship("QuerySource", back_populates="query", cascade="all, delete-orphan")


class QuerySource(Base):
    __tablename__ = "query_sources"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    query_id = Column(String, ForeignKey("query_history.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_id = Column(String, nullable=True)
    document_id = Column(String, ForeignKey("documents.id", ondelete="CASCADE"), nullable=True, index=True)
    document_title = Column(String(255), nullable=False)
    document_type = Column(String(100), nullable=True)
    version = Column(String(50), nullable=True)
    published_date = Column(String(50), nullable=True)
    effective_date = Column(String(50), nullable=True)
    section = Column(String(255), nullable=True)
    page_number = Column(Integer, nullable=True)
    excerpt = Column(Text, nullable=False)
    relevance_score = Column(Float, nullable=True)

    query = relationship("QueryHistory", back_populates="sources")
    document = relationship("Document", back_populates="query_sources")

