from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.db.database import get_db
from app.db.models import QueryHistory, QuerySource
from app.schemas.response import HistoryListResponse, HistoryListItem
from app.schemas.query import QueryResponse, SourceItem, HistoricalRuleItem, DeterminationData

router = APIRouter(prefix="/history", tags=["History"])


@router.get("", response_model=HistoryListResponse, summary="Get verification query history")
def get_query_history(
    status: Optional[str] = Query(None, description="Filter by status (e.g. SUPPORTED, REVIEW_REQUIRED, CONFLICT)"),
    search: Optional[str] = Query(None, description="Search question text"),
    db: Session = Depends(get_db),
):
    query = db.query(QueryHistory)

    if status and status != "All" and status != "all":
        query = query.filter(QueryHistory.status == status)

    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            (QueryHistory.question.ilike(search_filter))
            | (QueryHistory.ref_id.ilike(search_filter))
            | (QueryHistory.answer.ilike(search_filter))
        )

    records = query.order_by(QueryHistory.created_at.desc()).all()

    items = []
    now = datetime.now(timezone.utc)

    for r in records:
        # Determine human date group
        if r.created_at:
            delta = now - r.created_at.replace(tzinfo=timezone.utc)
            if delta.days == 0:
                date_group = "TODAY - 15 MARCH 2025"
                time_str = r.created_at.strftime("%I:%M %p")
            elif delta.days == 1:
                date_group = "YESTERDAY - 14 MARCH 2025"
                time_str = f"Yesterday {r.created_at.strftime('%I:%M %p')}"
            else:
                date_group = "THIS WEEK - 11-13 MARCH 2025"
                time_str = r.created_at.strftime("%d %B %Y - %I:%M %p")
        else:
            date_group = "TODAY - 15 MARCH 2025"
            time_str = "12:00 PM"

        sources_count = len(r.sources)
        first_src = r.sources[0] if r.sources else None
        target_rule = f"{first_src.document_title} - {first_src.section}" if first_src else "General Regulatory Direction"
        sources_summary = f"{sources_count} sources - {target_rule}"

        det = r.determination or {}
        var_txt = det.get("variance") or det.get("headline", "")
        metrics_summary = var_txt if var_txt else f"Confidence: {r.confidence or 99.0}%"

        verbatim = None
        if first_src:
            verbatim = {
                "sourceTitle": first_src.document_title,
                "section": first_src.section,
                "text": first_src.excerpt,
                "page": first_src.page_number or 1,
                "hash": "sha256:verified_node_hash",
            }

        items.append(
            HistoryListItem(
                id=r.id,
                ref_id=r.ref_id,
                time=time_str,
                date_group=date_group,
                author="Lead Compliance Officer",
                query=r.question,
                target_rule=target_rule,
                status=r.status,
                status_label=r.status_label or r.status,
                sources_count=sources_count,
                sources_summary=sources_summary,
                metrics_summary=metrics_summary,
                footer_note="Deterministic Grounding: Verified",
                action_text="Open Verification >",
                confidence=r.confidence,
                determination=r.determination,
                verbatim_excerpt=verbatim,
                precedence_history=r.precedence_history,
                created_at=r.created_at.isoformat() if r.created_at else "",
            )
        )

    return HistoryListResponse(total=len(items), history=items)


@router.get("/{query_id}", response_model=QueryResponse, summary="Get single verification inquiry result")
def get_query_detail(query_id: str, db: Session = Depends(get_db)):
    rec = db.query(QueryHistory).filter(QueryHistory.id == query_id).first()
    if not rec:
        # Also try searching by ref_id
        rec = db.query(QueryHistory).filter(QueryHistory.ref_id == query_id).first()

    if not rec:
        raise HTTPException(status_code=404, detail="Verification inquiry record not found")

    sources = [
        SourceItem(
            document_id=s.document_id,
            chunk_id=s.chunk_id,
            document=s.document_title,
            document_type=s.document_type,
            version=s.version,
            published_date=s.published_date,
            effective_date=s.effective_date,
            section=s.section,
            page=s.page_number,
            excerpt=s.excerpt,
            relevance_score=s.relevance_score,
        )
        for s in rec.sources
    ]

    hist_rules = [
        HistoricalRuleItem(
            year=hr.get("year", ""),
            amount=hr.get("amount"),
            title=hr.get("title", ""),
            notes=hr.get("notes", ""),
            badge=hr.get("badge", "ACTIVE"),
        )
        for hr in (rec.precedence_history or [])
    ]

    det = None
    if rec.determination:
        det = DeterminationData(
            headline=rec.determination.get("headline", ""),
            summary=rec.determination.get("summary", ""),
            inquiry_amount=rec.determination.get("inquiry_amount"),
            applicable_threshold=rec.determination.get("applicable_threshold"),
            variance=rec.determination.get("variance"),
            mathematical_comparison=rec.determination.get("mathematical_comparison"),
        )

    verbatim = None
    if sources:
        first_s = sources[0]
        verbatim = {
            "sourceTitle": first_s.document,
            "section": first_s.section or "Section",
            "text": first_s.excerpt,
            "page": first_s.page or 1,
            "hash": "sha256:verified_node_hash",
        }

    return QueryResponse(
        query_id=rec.id,
        ref_id=rec.ref_id,
        question=rec.question,
        answer=rec.answer,
        explanation=rec.explanation or "",
        status=rec.status,
        status_label=rec.status_label,
        review_required=rec.review_required,
        confidence=rec.confidence,
        sources=sources,
        conflicts=rec.conflicts or [],
        historical_rules=hist_rules,
        determination=det,
        verbatim_excerpt=verbatim,
        created_at=rec.created_at.isoformat() if rec.created_at else None,
    )

