import os
import tempfile
import pytest
import fitz
import docx
from app.services.extraction import DocumentExtractor


def test_pdf_extraction():
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f:
        pdf_path = f.name

    doc = fitz.open()
    page1 = doc.new_page()
    page1.insert_text(fitz.Point(50, 72), "Section 1.1: General Compliance Provisions", fontsize=11)
    page2 = doc.new_page()
    page2.insert_text(fitz.Point(50, 72), "Clause 4.2: Mandated Audit Procedures", fontsize=11)
    doc.save(pdf_path)
    doc.close()

    try:
        segments, page_count, file_hash = DocumentExtractor.extract(pdf_path)
        assert page_count == 2
        assert len(segments) == 2
        assert segments[0].page_number == 1
        assert "Section 1.1" in segments[0].section
        assert segments[1].page_number == 2
        assert "Clause 4.2" in segments[1].section
        assert file_hash.startswith("sha256:")
    finally:
        os.remove(pdf_path)


def test_docx_extraction():
    with tempfile.NamedTemporaryFile(suffix=".docx", delete=False) as f:
        docx_path = f.name

    doc = docx.Document()
    doc.add_heading("Section 1: Due Diligence", level=1)
    doc.add_paragraph("Customer verification requires photographic ID.")
    doc.save(docx_path)

    try:
        segments, page_count, file_hash = DocumentExtractor.extract(docx_path)
        assert page_count == 1
        assert len(segments) >= 1
        assert "Customer verification" in segments[0].text
        assert file_hash.startswith("sha256:")
    finally:
        os.remove(docx_path)


def test_txt_extraction():
    with tempfile.NamedTemporaryFile(suffix=".txt", delete=False, mode="w", encoding="utf-8") as f:
        f.write("Section 1: Base Rules\nTransactions over 50,000 need PAN card.\n\nSection 2: Foreign Remittance\nLRS limit is 250,000 USD.")
        txt_path = f.name

    try:
        segments, page_count, file_hash = DocumentExtractor.extract(txt_path)
        assert page_count == 1
        assert len(segments) >= 1
        assert "Base Rules" in segments[0].section or "Section 1" in segments[0].section
        assert file_hash.startswith("sha256:")
    finally:
        os.remove(txt_path)


def test_unsupported_file_extension():
    with tempfile.NamedTemporaryFile(suffix=".xyz", delete=False) as f:
        path = f.name

    try:
        with pytest.raises(ValueError, match="Unsupported file type"):
            DocumentExtractor.extract(path)
    finally:
        os.remove(path)

