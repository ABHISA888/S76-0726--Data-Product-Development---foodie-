#!/usr/bin/env python3
"""
Seed script to create synthetic compliance documents and index them into BABO.
Run this script to initialize or reset demo compliance documents.
"""

import os
import sys
import fitz  # PyMuPDF
import docx

# Ensure app is in path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings
from app.db.database import SessionLocal, init_db
from app.db.models import Document, DocumentChunk, QueryHistory, QuerySource
from app.services.ingestion import IngestionService
from app.services.vector_store import VectorStoreService


def create_synthetic_files(demo_dir: str):
    os.makedirs(demo_dir, exist_ok=True)

    # 1. Regulatory Update 2025.pdf
    pdf2025_path = os.path.join(demo_dir, "Regulatory_Update_2025.pdf")
    doc2025 = fitz.open()
    
    # Page 1
    p1 = doc2025.new_page()
    text_p1 = """THE GAZETTE OF INDIA : EXTRAORDINARY
PART II - Section 3 - Sub-section (i)
PUBLISHED BY AUTHORITY
No. 134-B, NEW DELHI, SATURDAY, MARCH 10, 2025
MINISTRY OF FINANCE (Department of Revenue / Banking Division)

NOTIFICATION - RBI/2025-26/18 - REGULATORY UPDATE 2025

Section 3.1: Scope and Application
These rules shall apply to every banking company, financial institution, and intermediary regulated by the Reserve Bank of India under Section 35A of the Banking Regulation Act, 1949.

Section 3.2(a): Base Retail Exemption
Standard retail customer transactions executed within verified domestic clearing channels under aggregate monthly velocity caps shall remain subject to baseline customer identification."""
    p1.insert_text(fitz.Point(50, 72), text_p1, fontsize=10)

    # Page 2 (with the critical governing threshold)
    p2 = doc2025.new_page()
    text_p2 = """NOTIFICATION - RBI/2025-26/18 (Continued - Page 14)

Section 3.2(b): Enhanced Verification Threshold [TRIGGERED RULE]
Transactions exceeding Rs. 7,00,000 (Rupees Seven Lakhs / INR 7,00,000) shall require additional verification in accordance with the applicable verification procedure, including enhanced customer due diligence, verified identification of ultimate beneficial ownership, and source-of-funds validation prior to ledger settlement.

Section 3.2(c): Transition and Supersession
Subsection IV: This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking companies shall align their automated verification mechanisms accordingly."""
    p2.insert_text(fitz.Point(50, 72), text_p2, fontsize=10)
    doc2025.save(pdf2025_path)
    doc2025.close()

    # 2. Regulatory Update 2024.pdf
    pdf2024_path = os.path.join(demo_dir, "Regulatory_Update_2024.pdf")
    doc2024 = fitz.open()
    p_2024 = doc2024.new_page()
    text_2024 = """RESERVE BANK OF INDIA
CIRCULAR RBI/2024/09 - ANNUAL REGULATORY UPDATE 2024
Date of Issue: 15 January 2024 | Effective Date: 01 February 2024

Section 2.1: Interim Verification Threshold
Transactions exceeding Rs. 10,00,000 (Rupees Ten Lakhs / INR 10,00,000) shall require secondary compliance approval and verification under the interim prudential framework.

Section 2.2: Historical Precedence
This annual framework clarification replaces the historical Rs. 5,00,000 threshold established in the 2023 Master Direction. Transitional accounts may operate under interim monitoring parameters."""
    p_2024.insert_text(fitz.Point(50, 72), text_2024, fontsize=10)
    doc2024.save(pdf2024_path)
    doc2024.close()

    # 3. Regulatory Update 2023.txt
    txt2023_path = os.path.join(demo_dir, "Regulatory_Update_2023.txt")
    with open(txt2023_path, "w", encoding="utf-8") as f:
        f.write("""RESERVE BANK OF INDIA - MASTER DIRECTION 2023
Notification No. RBI/2022-23/88 - Date: 05 January 2023 - Effective: 01 February 2023

Section 1.1: Historical Compliance Baseline
This Master Direction establishes institutional Know Your Customer (KYC) standards and customer onboarding mandates.

Section 1.4: Base Verification Threshold Cap
Transactions exceeding Rs. 5,00,000 (Rupees Five Lakhs / INR 5,00,000) shall be subject to enhanced transaction monitoring and branch verification. Accounts exceeding this threshold require physical address verification within 30 calendar days.

Section 1.8: Transitional Provisions
Regulated entities must ensure full adherence to the Rs. 5 Lakhs cap across all retail and commercial customer segments.""")

    # 4. Customer Verification Circular.docx
    docx_path = os.path.join(demo_dir, "Customer_Verification_Circular.docx")
    doc_docx = docx.Document()
    doc_docx.add_heading("Customer Verification Circular - Master Direction KYC", level=0)
    doc_docx.add_paragraph("Ref: RBI/2024-25/112 | Effective Date: 01 February 2024 | Published: 04 January 2024")
    
    doc_docx.add_heading("Section 1: Video-based Customer Identification Process (V-CIP)", level=1)
    doc_docx.add_paragraph(
        "Clause 22: Mandatory secondary authentication and live geo-location match within Indian territory "
        "are strictly required for all accounts opened via non-face-to-face channels where aggregate annual "
        "transactions exceed Rs. 50,00,000 (Rupees Fifty Lakhs). The customer identification process must record authorized official verification."
    )

    doc_docx.add_heading("Section 2: Politically Exposed Persons (PEP) Protocol", level=1)
    doc_docx.add_paragraph(
        "Clause 23: Prior senior management approval and verified source-of-wealth documentation are mandatory "
        "before establishing banking relationships with foreign or domestic Politically Exposed Persons (PEPs)."
    )

    doc_docx.add_heading("Section 3: Ultimate Beneficial Ownership (UBO) SLA", level=1)
    doc_docx.add_paragraph(
        "Clause 24: For all high-risk corporate entity accounts with beneficial ownership exceeding 10%, "
        "full KYC documentation must be verified and uploaded to CKYCR within 30 calendar days of account opening."
    )
    doc_docx.save(docx_path)

    # 5. Transaction Monitoring Policy.pdf
    pdf_policy_path = os.path.join(demo_dir, "Transaction_Monitoring_Policy.pdf")
    doc_pol = fitz.open()
    p_pol = doc_pol.new_page()
    text_pol = """INSTITUTIONAL AML-CFT TRANSACTION MONITORING POLICY (v5.0)
HDFC Global Institutional Compliance Node | Effective: 01 December 2024

Section 4.1: Smurfing and Structuring Detection Rules
Automated surveillance rules shall immediately flag multiple transactions structured just below the Rs. 50,000 reporting threshold executed within a 48-hour rolling window across related beneficiary accounts.

Section 4.2: Suspicious Transaction Reporting (STR) Mandate
Under Rule 7(3) of Prevention of Money-Laundering Rules (PMLA 2002), filing of a Suspicious Transaction Report (STR) with FIU-IND has zero monetary threshold. Reporting is legally mandatory within 7 working days upon suspecting proceeds of crime, irrespective of transaction amount or account standing."""
    p_pol.insert_text(fitz.Point(50, 72), text_pol, fontsize=10)
    doc_pol.save(pdf_policy_path)
    doc_pol.close()

    return {
        "2025": pdf2025_path,
        "2024": pdf2024_path,
        "2023": txt2023_path,
        "customer": docx_path,
        "policy": pdf_policy_path,
    }


def seed_database():
    print("[Seed] Initializing database and storage directories...")
    init_db()
    db = SessionLocal()

    # Clear existing data to ensure clean reproducible demo state
    print("[Seed] Clearing old demo collections...")
    vs = VectorStoreService()
    docs = db.query(Document).all()
    for d in docs:
        vs.delete_document_vectors(d.id)
    db.query(QuerySource).delete()
    db.query(QueryHistory).delete()
    db.query(DocumentChunk).delete()
    db.query(Document).delete()
    db.commit()

    demo_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "demo_files")
    files = create_synthetic_files(demo_dir)
    print(f"[Seed] Created synthetic compliance files in {demo_dir}")

    ingestion = IngestionService(vector_store=vs)

    # Ingest 2023
    print("[Seed] Ingesting Regulatory Update 2023 (TXT)...")
    doc_2023 = ingestion.process_file_upload(
        db=db,
        temp_file_path=files["2023"],
        original_filename="Regulatory Update 2023.txt",
        title="Regulatory Update 2023",
        subtitle="Compliance / Historical Base Threshold",
        document_type="Regulatory Update",
        version="v1.0 (Archived)",
        published_date="05 January 2023",
        effective_date="01 February 2023",
        purpose="Historical transaction monitoring and base Rs. 5 Lakh verification threshold under PMLA 2023 guidelines.",
    )
    doc_2023.status = "SUPERSEDED"
    db.commit()

    # Ingest 2024
    print("[Seed] Ingesting Regulatory Update 2024 (PDF)...")
    doc_2024 = ingestion.process_file_upload(
        db=db,
        temp_file_path=files["2024"],
        original_filename="Regulatory Update 2024.pdf",
        title="Regulatory Update 2024",
        subtitle="Interim Framework / Annual Direction",
        document_type="Regulatory Update",
        version="v2.0 (Interim)",
        published_date="15 January 2024",
        effective_date="01 February 2024",
        supersedes_id=doc_2023.id,
        supersedes_title=doc_2023.title,
        purpose="Interim framework establishing Rs. 10 Lakh verification threshold cap prior to 2025 gazette revision.",
    )
    doc_2024.status = "SUPERSEDED"
    db.commit()

    # Ingest 2025
    print("[Seed] Ingesting Regulatory Update 2025 (PDF)...")
    doc_2025 = ingestion.process_file_upload(
        db=db,
        temp_file_path=files["2025"],
        original_filename="Regulatory Update 2025.pdf",
        title="Regulatory Update 2025",
        subtitle="Compliance / Transaction Verification Thresholds",
        document_type="Regulatory Update",
        version="v3 (Build 2025-03)",
        published_date="10 March 2025",
        effective_date="15 March 2025",
        supersedes_id=doc_2024.id,
        supersedes_title=doc_2024.title,
        purpose="Provides updated verification requirements and applicable transaction thresholds (Rs. 7,00,000 cap). Directly governs cross-border remittance and non-face-to-face KYC verification.",
    )
    doc_2025.status = "CURRENT"
    db.commit()

    # Ingest Customer Verification Circular (DOCX)
    print("[Seed] Ingesting Customer Verification Circular (DOCX)...")
    doc_cust = ingestion.process_file_upload(
        db=db,
        temp_file_path=files["customer"],
        original_filename="Customer Verification Circular.docx",
        title="Customer Verification Circular",
        subtitle="Master Direction KYC / Customer Due Diligence",
        document_type="Circular",
        version="v2.1",
        published_date="04 January 2024",
        effective_date="01 February 2024",
        purpose="Mandates Video-based Customer Identification Process (V-CIP) and strict beneficial owner identification procedures for high-risk accounts.",
    )
    doc_cust.status = "CURRENT"
    db.commit()

    # Ingest Transaction Monitoring Policy (PDF)
    print("[Seed] Ingesting Transaction Monitoring Policy (PDF)...")
    doc_pol = ingestion.process_file_upload(
        db=db,
        temp_file_path=files["policy"],
        original_filename="Transaction Monitoring Policy.pdf",
        title="Transaction Monitoring Policy",
        subtitle="AML-CFT Institutional Framework",
        document_type="Policy",
        version="v5.0",
        published_date="12 November 2024",
        effective_date="01 December 2024",
        purpose="Sets automated alert velocity scenarios, structuring detection parameters below Rs. 50,000, and daily batch transaction surveillance thresholds.",
    )
    doc_pol.status = "ACTIVE"
    db.commit()

    db.close()
    print("[Seed] Seeding completed successfully! 5 compliance documents indexed.")


if __name__ == "__main__":
    seed_database()
