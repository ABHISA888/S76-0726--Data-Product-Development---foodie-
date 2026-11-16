from typing import List, Optional, Dict, Any
from dataclasses import dataclass
from app.services.extraction import ExtractedSegment


@dataclass
class TextChunk:
    chunk_index: int
    text: str
    page_number: Optional[int]
    section: Optional[str]
    metadata: Dict[str, Any]


class DocumentChunker:
    """
    Splits extracted segments into discrete chunks while preserving
    page numbers, section headings, and regulatory context.
    """

    def __init__(self, target_chunk_size: int = 600, chunk_overlap: int = 100):
        self.target_chunk_size = target_chunk_size
        self.chunk_overlap = chunk_overlap

    def chunk_segments(
        self,
        segments: List[ExtractedSegment],
        doc_metadata: Dict[str, Any],
    ) -> List[TextChunk]:
        chunks: List[TextChunk] = []
        chunk_idx = 0

        for segment in segments:
            text = segment.text.strip()
            if not text:
                continue

            # If segment is within target size, keep it as a clean cohesive chunk
            if len(text) <= self.target_chunk_size + 150:
                meta = {
                    **doc_metadata,
                    "page_number": segment.page_number,
                    "section": segment.section,
                    "chunk_index": chunk_idx,
                }
                chunks.append(
                    TextChunk(
                        chunk_index=chunk_idx,
                        text=text,
                        page_number=segment.page_number,
                        section=segment.section,
                        metadata=meta,
                    )
                )
                chunk_idx += 1
                continue

            # Segment is larger; split by paragraphs or sentences
            paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
            current_buffer = []
            current_len = 0

            for para in paragraphs:
                para_len = len(para)
                if current_len + para_len > self.target_chunk_size and current_buffer:
                    chunk_text = "\n\n".join(current_buffer)
                    meta = {
                        **doc_metadata,
                        "page_number": segment.page_number,
                        "section": segment.section,
                        "chunk_index": chunk_idx,
                    }
                    chunks.append(
                        TextChunk(
                            chunk_index=chunk_idx,
                            text=chunk_text,
                            page_number=segment.page_number,
                            section=segment.section,
                            metadata=meta,
                        )
                    )
                    chunk_idx += 1

                    # Retain last paragraph if suitable for overlap
                    if len(current_buffer[-1]) <= self.chunk_overlap:
                        current_buffer = [current_buffer[-1], para]
                        current_len = len(current_buffer[0]) + para_len + 2
                    else:
                        current_buffer = [para]
                        current_len = para_len
                else:
                    current_buffer.append(para)
                    current_len += para_len + 2

            if current_buffer:
                chunk_text = "\n\n".join(current_buffer)
                meta = {
                    **doc_metadata,
                    "page_number": segment.page_number,
                    "section": segment.section,
                    "chunk_index": chunk_idx,
                }
                chunks.append(
                    TextChunk(
                        chunk_index=chunk_idx,
                        text=chunk_text,
                        page_number=segment.page_number,
                        section=segment.section,
                        metadata=meta,
                    )
                )
                chunk_idx += 1

        return chunks

