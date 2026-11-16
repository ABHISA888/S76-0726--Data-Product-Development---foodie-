import os
import re
import hashlib
from typing import List, Optional, Tuple
from dataclasses import dataclass
import fitz  # PyMuPDF
import docx


@dataclass
class ExtractedSegment:
    text: str
    page_number: Optional[int]
    section: Optional[str]


class DocumentExtractor:
    """Extracts text and metadata from PDF, DOCX, and TXT files."""

    ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}

    @staticmethod
    def compute_sha256(file_path: str) -> str:
        sha256 = hashlib.sha256()
        with open(file_path, "rb") as f:
            while chunk := f.read(8192):
                sha256.update(chunk)
        return f"sha256:{sha256.hexdigest()}"

    @staticmethod
    def clean_text(text: str) -> str:
        """Clean and normalize extracted text."""
        if not text:
            return ""
        # Remove null characters and non-printable noise
        text = text.replace("\x00", " ")
        # Normalize multiple spaces, tabs, and newlines
        text = re.sub(r"[ \t]+", " ", text)
        text = re.sub(r"\n\s*\n+", "\n\n", text)
        return text.strip()

    @classmethod
    def extract(cls, file_path: str) -> Tuple[List[ExtractedSegment], int, str]:
        """
        Extract text from file.
        Returns:
            (segments, page_count, sha256_hash)
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        _, ext = os.path.splitext(file_path.lower())
        if ext not in cls.ALLOWED_EXTENSIONS:
            raise ValueError(f"Unsupported file type: {ext}. Allowed: {cls.ALLOWED_EXTENSIONS}")

        file_hash = cls.compute_sha256(file_path)

        if ext == ".pdf":
            segments, page_count = cls._extract_pdf(file_path)
        elif ext == ".docx":
            segments, page_count = cls._extract_docx(file_path)
        elif ext == ".txt":
            segments, page_count = cls._extract_txt(file_path)
        else:
            raise ValueError(f"Unhandled file extension: {ext}")

        if not segments or all(not seg.text.strip() for seg in segments):
            raise ValueError("Document contains no extractable text or is empty.")

        return segments, page_count, file_hash

    @classmethod
    def _extract_pdf(cls, file_path: str) -> Tuple[List[ExtractedSegment], int]:
        segments = []
        doc = fitz.open(file_path)
        total_pages = len(doc)

        section_regex = re.compile(
            r"^(?:Section|Clause|Paragraph|Part|Article|\bSec\.|\bPara\.)\s*[\d\.\(\)\w\-]+",
            re.IGNORECASE,
        )

        for page_idx in range(total_pages):
            page = doc[page_idx]
            page_num = page_idx + 1
            text = page.get_text("text")
            cleaned = cls.clean_text(text)
            if not cleaned:
                continue

            # Detect current section if mentioned in headings
            current_section = None
            lines = cleaned.split("\n")
            for line in lines:
                match = section_regex.search(line.strip())
                if match:
                    current_section = match.group(0)
                    break

            segments.append(
                ExtractedSegment(
                    text=cleaned,
                    page_number=page_num,
                    section=current_section or f"Page {page_num}",
                )
            )

        doc.close()
        return segments, total_pages

    @classmethod
    def _extract_docx(cls, file_path: str) -> Tuple[List[ExtractedSegment], int]:
        segments = []
        doc = docx.Document(file_path)
        current_section = "General"
        section_paragraphs = []

        for p in doc.paragraphs:
            text = cls.clean_text(p.text)
            if not text:
                continue

            if p.style and p.style.name and p.style.name.startswith("Heading"):
                if section_paragraphs:
                    combined = "\n\n".join(section_paragraphs)
                    segments.append(
                        ExtractedSegment(
                            text=combined,
                            page_number=None,
                            section=current_section,
                        )
                    )
                    section_paragraphs = []
                current_section = text
            else:
                section_paragraphs.append(text)

        if section_paragraphs:
            combined = "\n\n".join(section_paragraphs)
            segments.append(
                ExtractedSegment(
                    text=combined,
                    page_number=None,
                    section=current_section,
                )
            )

        return segments, 1

    @classmethod
    def _extract_txt(cls, file_path: str) -> Tuple[List[ExtractedSegment], int]:
        segments = []
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            content = f.read()

        cleaned = cls.clean_text(content)
        # Split by clear section separators or double newlines
        parts = re.split(r"\n{2,}(?=[A-Z0-9\s\.\-]{3,}:|\b(?:Section|Clause|Article|NOTIFICATION)\b)", cleaned)
        
        for idx, part in enumerate(parts):
            part_cleaned = cls.clean_text(part)
            if not part_cleaned:
                continue
            first_line = part_cleaned.split("\n")[0][:60].strip()
            section_name = first_line if len(first_line) > 3 else f"Section {idx + 1}"
            segments.append(
                ExtractedSegment(
                    text=part_cleaned,
                    page_number=None,
                    section=section_name,
                )
            )

        if not segments and cleaned:
            segments.append(
                ExtractedSegment(
                    text=cleaned,
                    page_number=None,
                    section="General",
                )
            )

        return segments, 1

