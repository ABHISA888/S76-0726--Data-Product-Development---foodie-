"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ShieldCheck,
  Download,
  ArrowLeft,
  CheckCircle2,
  Copy,
  ZoomIn,
  ZoomOut,
  FileText,
} from "lucide-react";
import { MOCK_SOURCE_GAZETTE } from "@/lib/mock-data";
import { api, ApiDocument, ApiDocumentChunk } from "@/lib/api";

export default function DocumentSourceViewerPage() {
  const params = useParams();
  const docId = params?.id as string;

  const [document, setDocument] = useState<ApiDocument | null>(null);
  const [chunks, setChunks] = useState<ApiDocumentChunk[]>([]);
  const [selectedChunkIndex, setSelectedChunkIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchDocDetails() {
      if (!docId) return;
      try {
        const [docRes, chunksRes] = await Promise.all([
          api.getDocument(docId),
          api.getDocumentChunks(docId),
        ]);
        if (isMounted) {
          setDocument(docRes);
          setChunks(chunksRes);
        }
      } catch (err) {
        console.warn("[DocumentViewer] Fallback to mock gazette:", err);
      }
    }

    fetchDocDetails();
    return () => {
      isMounted = false;
    };
  }, [docId]);

  const handleCopyClause = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fallbackChunks: ApiDocumentChunk[] = [
    {
      id: "c1",
      document_id: docId || "doc-1",
      chunk_index: 0,
      section: "Section 3.2(b)",
      page_number: 14,
      text:
        "₹7,00,000 (Rupees Seven Lakhs) shall require additional verification in accordance with the applicable verification procedure, including enhanced identification procedures and documentation of transaction purpose.",
      content:
        "₹7,00,000 (Rupees Seven Lakhs) shall require additional verification in accordance with the applicable verification procedure, including enhanced identification procedures and documentation of transaction purpose.",
    },
    {
      id: "c2",
      document_id: docId || "doc-1",
      chunk_index: 1,
      section: "Section 3.2(a)",
      page_number: 13,
      text:
        "Base retail transactions below the designated limit are processed under standard customer due diligence protocols without supplementary audit filing.",
      content:
        "Base retail transactions below the designated limit are processed under standard customer due diligence protocols without supplementary audit filing.",
    },
    {
      id: "c3",
      document_id: docId || "doc-1",
      chunk_index: 2,
      section: "Section 4.1",
      page_number: 18,
      text:
        "This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking entities shall align verification thresholds accordingly.",
      content:
        "This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking entities shall align verification thresholds accordingly.",
    },
  ];

  const docTitle = document?.title || MOCK_SOURCE_GAZETTE.documentTitle;
  const docVersion = document?.version || "2025.1";
  const publishedDate = document?.published_date || "10 March 2025";
  const effectiveDate = document?.effective_date || MOCK_SOURCE_GAZETTE.effectiveDate;
  const fileHash = document?.file_hash || MOCK_SOURCE_GAZETTE.hash;

  const displayChunks: ApiDocumentChunk[] =
    chunks.length > 0 ? chunks : fallbackChunks;
  const activeChunk: ApiDocumentChunk =
    displayChunks[selectedChunkIndex] || displayChunks[0];
  const activeText: string =
    activeChunk.text || activeChunk.content || MOCK_SOURCE_GAZETTE.excerpt;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <Link href="/documents" className="hover:text-slate-800 transition-colors">
              KNOWLEDGE BASE
            </Link>
            <span>/</span>
            <span>SOURCE DOCUMENT VIEWER</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1 flex items-center gap-2.5">
            <span>{docTitle}</span>
            <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded bg-emerald-50 text-[#16866A] border border-emerald-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16866A]" />
              Verified Document
            </span>
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Type: {document?.document_type || "Regulatory Update"} · Version: {docVersion} · Published: {publishedDate} · Effective: {effectiveDate}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/answer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Verification</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-[#635BFF] hover:bg-[#5249ea] text-xs font-semibold text-white transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Gazette</span>
          </button>
        </div>
      </div>

      {/* Reader Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-slate-500">
            {chunks.length > 0 ? `${chunks.length} Extracted Clauses` : "Page 14 of 42"}
          </span>
          <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(z - 10, 80))}
              className="p-1 text-slate-500 hover:text-slate-800 rounded cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono text-[11px] text-slate-600 min-w-10 text-center">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(z + 10, 140))}
              className="p-1 text-slate-500 hover:text-slate-800 rounded cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-[#16866A] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Verified Text Extraction
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-500 truncate max-w-xs">
            Hash: {fileHash}
          </span>
        </div>
      </div>

      {/* Two-Column Inspection Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Metadata & Chunks/Sections (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">
              DOCUMENT METADATA &amp; CLAUSES
            </h3>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono space-y-1.5 text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px]">Title</span>
              <span className="font-semibold text-slate-800">{docTitle}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Version</span>
              <span className="font-semibold text-slate-800">{docVersion}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Effective Date</span>
              <span className="font-semibold text-[#16866A]">{effectiveDate}</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
              INDEXED SECTIONS
            </p>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {displayChunks.map((chunk, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedChunkIndex(idx)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${selectedChunkIndex === idx
                      ? "bg-slate-50 border-[#635BFF] text-slate-900 font-semibold"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#635BFF]">
                      {chunk.section || `Chunk ${idx + 1}`}
                    </span>
                    <span className="text-slate-400">
                      Page {chunk.page_number || 14}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[11px] text-slate-500 font-normal mt-1">
                    {chunk.text || chunk.content}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Verbatim Document Text Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#635BFF]" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">
                OFFICIAL VERBATIM TEXT
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopyClause(activeText)}
              className="px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 flex items-center gap-1.5 tfransition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? "Copied Clause ✓" : "Copy Clause"}</span>
            </button>
          </div>

          {/* Official Document Paper Styling */}
          <div
            className="bg-[#FCFCFA] border border-slate-200 rounded-xl p-8 space-y-4 transition-all"
            style={{ fontSize: `${(zoom / 100) * 13}px` }}
          >
            <div className="text-center border-b border-slate-200 pb-4 space-y-1">
              <p className="text-[11px] tracking-widest font-bold uppercase text-slate-400 font-mono">
                {MOCK_SOURCE_GAZETTE.publishedBy}
              </p>
              <h4 className="text-base font-extrabold text-slate-900">
                {document?.title || "Regulatory Update 2025"}
              </h4>
              <p className="text-xs text-slate-500 font-mono">
                {document?.version || "v3 (Build 2025-03)"} · Effective:{" "}
                {document?.effective_date || "15 March 2025"}
              </p>
            </div>

            {/* Verbatim Content */}
            <div className="space-y-4 text-slate-800 leading-relaxed font-serif">
              <p className="text-justify text-xs text-slate-600 font-sans">
                [...] In exercise of the statutory powers conferred under applicable regulatory frameworks, the competent regulatory panel hereby specifies the revised compliance verification requirements:
              </p>

              {/* Highlighted Selected Clause */}
              <div className="bg-amber-50/80 border-l-4 border-[#635BFF] p-4 rounded-r-lg space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-600 font-semibold uppercase font-sans">
                  <span className="text-[#635BFF]">
                    {activeChunk.section || "Section 3.2(b)"}
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-amber-200">
                    Page {activeChunk.page_number || 14}
                  </span>
                </div>

                <p className="text-sm font-serif italic text-slate-900 leading-relaxed">
                  &ldquo;{activeText}&rdquo;
                </p>
              </div>

              <p className="text-justify text-xs text-slate-500 font-sans pt-2">
                Subsection IV: This circular supersedes previous provisions issued under earlier regimes. All regulated institutions shall maintain operational adherence from the designated effective date.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
