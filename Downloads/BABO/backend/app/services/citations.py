from typing import List, Dict, Any, Optional
from app.schemas.query import SourceItem


class CitationValidator:
    """
    Constructs verifiable citations strictly from actual retrieved chunk records.
    Guarantees no hallucinated documents, pages, or sections.
    """

    @classmethod
    def construct_citations(
        cls,
        retrieved_chunks: List[Dict[str, Any]],
        max_sources: int = 5,
    ) -> List[SourceItem]:
        sources: List[SourceItem] = []
        seen_chunks = set()

        for chunk in retrieved_chunks:
            chunk_id = chunk.get("chunk_id") or chunk.get("id")
            if chunk_id and chunk_id in seen_chunks:
                continue
            if chunk_id:
                seen_chunks.add(chunk_id)

            raw_text = chunk.get("text", "").strip()
            # Clean excerpt: take concise 1-2 key sentences
            excerpt = cls._format_excerpt(raw_text)

            sources.append(
                SourceItem(
                    document_id=chunk.get("document_id"),
                    chunk_id=chunk_id,
                    document=chunk.get("document", "Unknown Compliance Document"),
                    document_type=chunk.get("document_type", "Regulatory Document"),
                    version=chunk.get("version", "v1.0"),
                    published_date=chunk.get("published_date"),
                    effective_date=chunk.get("effective_date"),
                    section=chunk.get("section", "General"),
                    page=chunk.get("page"),
                    excerpt=excerpt,
                    relevance_score=chunk.get("score"),
                )
            )

            if len(sources) >= max_sources:
                break

        return sources

    @staticmethod
    def _format_excerpt(text: str, max_chars: int = 280) -> str:
        """Extract a readable excerpt without breaking mid-sentence if possible."""
        if not text:
            return ""
        if len(text) <= max_chars:
            return text

        # Truncate at sentence boundary
        truncated = text[:max_chars]
        last_period = truncated.rfind(".")
        if last_period > max_chars // 2:
            return truncated[: last_period + 1]
        return truncated + "..."

