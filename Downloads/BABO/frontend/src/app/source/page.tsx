"use client";

import { useState } from "react";
import Link from "next/link";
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

export default function SourceViewerPage() {
  const [zoom, setZoom] = useState(100);
  const [copied, setCopied] = useState(false);

  const handleCopyClause = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
            <span>Regulatory Update 2025</span>
            <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded bg-emerald-50 text-[#16866A] border border-emerald-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16866A]" />
              Verified Gazette
            </span>
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Ref: RBI/2025-26/18 · Gazette Notification No. 134-B · Published: 10 March 2025 · Effective: 15 March 2025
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
            <span>Export Official Gazette PDF</span>
          </button>
        </div>
      </div>

      {/* Reader Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-slate-500">
            Page 14 of 42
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
            <CheckCircle2 className="w-3 h-3 text-[#16866A]" />
            Verified Extraction
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-500 truncate max-w-xs">
            Hash: {MOCK_SOURCE_GAZETTE.hash}
          </span>
        </div>
      </div>

      {/* Two-Column Inspection Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Clauses Navigator */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">
              SECTIONS &amp; SUB-CLAUSES
            </h3>
          </div>

          <div className="space-y-2">
            <div className="p-3 rounded-lg bg-slate-50 border border-[#635BFF] text-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-bold text-[#635BFF]">Section 3.2(b)</span>
                <span className="text-slate-400">Page 14</span>
              </div>
              <p className="text-[11px] text-slate-700 font-medium">
                Mandatory verification threshold specified at ₹7,00,000 for tier-1 transactions.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-slate-700">Section 3.2(a)</span>
                <span className="text-slate-400">Page 13</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Standard customer due diligence threshold for retail customer transactions.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-slate-700">Section 4.1</span>
                <span className="text-slate-400">Page 18</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Explicit supersession of previous circular RBI/2024/09.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Verbatim Text Viewer */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#635BFF]" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">
                VERBATIM DOCUMENT TEXT
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopyClause(MOCK_SOURCE_GAZETTE.excerpt)}
              className="px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? "Copied ✓" : "Copy Clause"}</span>
            </button>
          </div>

          <div
            className="bg-[#FCFCFA] border border-slate-200 rounded-xl p-8 space-y-4"
            style={{ fontSize: `${(zoom / 100) * 13}px` }}
          >
            <div className="text-center border-b border-slate-200 pb-4 space-y-1">
              <p className="text-[11px] tracking-widest font-bold uppercase text-slate-400 font-mono">
                {MOCK_SOURCE_GAZETTE.publishedBy}
              </p>
              <h4 className="text-base font-extrabold text-slate-900">
                {MOCK_SOURCE_GAZETTE.documentTitle}
              </h4>
              <p className="text-xs text-slate-500 font-mono">
                {MOCK_SOURCE_GAZETTE.part}
              </p>
            </div>

            <div className="space-y-4 text-slate-800 leading-relaxed font-serif">
              <p className="text-justify text-xs text-slate-600 font-sans">
                [...] In exercise of the powers conferred under applicable regulatory frameworks, the competent panel specifies the revised compliance verification requirements:
              </p>

              <div className="bg-amber-50/80 border-l-4 border-[#635BFF] p-4 rounded-r-lg space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-600 font-semibold uppercase font-sans">
                  <span className="text-[#635BFF]">Section 3.2(b) Triggered Mandatory Clause</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-amber-200">Page 14</span>
                </div>

                <p className="text-sm font-serif italic text-slate-900 leading-relaxed">
                  &ldquo;{MOCK_SOURCE_GAZETTE.excerpt}&rdquo;
                </p>
              </div>

              <p className="text-justify text-xs text-slate-500 font-sans pt-2">
                Subsection IV: This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking companies shall align their automated verification mechanisms accordingly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
