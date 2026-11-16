"use client";

import Link from "next/link";
import { X, ExternalLink, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { MOCK_SOURCE_GAZETTE } from "@/lib/mock-data";

interface SourceViewerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SourceViewerDrawer({ isOpen, onClose }: SourceViewerDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-lg bg-white shadow-2xl border-l border-slate-300 flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-[#635BFF]/10 border border-[#635BFF]/20 text-[#635BFF]">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                Source Document
              </h3>
              <p className="text-[11px] text-slate-500">
                Official Regulatory Document
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs text-slate-700">
          {/* Document Verification Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900">
                Regulatory Update 2025
              </h4>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-300/60">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Authenticated
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600 pt-1 border-t border-slate-200/60">
              <div>
                <span className="text-slate-400">Ref: </span>
                <span className="font-medium text-slate-800">RBI/2025-26/18</span>
              </div>
              <div>
                <span className="text-slate-400">Gazette: </span>
                <span className="font-medium text-slate-800">Ext. GA, Pt. II</span>
              </div>
              <div>
                <span className="text-slate-400">Effective: </span>
                <span className="font-medium text-slate-800">15 Mar 2025</span>
              </div>
              <div>
                <span className="text-slate-400">Hash: </span>
                <span className="font-medium text-slate-800 font-mono">7f4ef4d3...</span>
              </div>
            </div>
          </div>

          {/* Rendered Excerpt Header */}
          <div className="flex items-center justify-between font-mono text-[11px] pt-1">
            <span className="font-semibold text-slate-700 uppercase tracking-wider">
              GAZETTE PAGE 14 (RENDERED EXCERPT)
            </span>
            <span className="text-emerald-700 font-medium flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-[#16866A]" />
              Verified Text Extraction
            </span>
          </div>

          {/* Gazette Paper Excerpt */}
          <div className="bg-[#fefefe] border border-slate-300 rounded-lg p-4 font-serif text-[11px] leading-relaxed text-slate-800 shadow-xs space-y-3">
            <div className="text-center border-b border-slate-200 pb-2 space-y-0.5 font-sans">
              <p className="text-[10px] tracking-widest font-bold uppercase text-slate-500">
                {MOCK_SOURCE_GAZETTE.publishedBy}
              </p>
              <h5 className="font-bold text-slate-900 tracking-wider text-xs">
                {MOCK_SOURCE_GAZETTE.documentTitle}
              </h5>
              <p className="text-[10px] text-slate-500 font-mono">
                {MOCK_SOURCE_GAZETTE.part}
              </p>
            </div>

            <p className="text-justify text-slate-600 leading-normal">
              [...] In exercise of the powers conferred by Section 45-W of the Reserve Bank of India Act, 1934, and following periodic anti-money laundering structural reviews, the competent regulatory panel hereby specifies the following threshold amendments for tier-1 transactions:
            </p>

            {/* Highlighted Clause */}
            <div className="bg-slate-50 border-l-3 border-[#635BFF] p-3 rounded-r text-slate-900 font-sans text-xs space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#635BFF] font-semibold uppercase">
                <span>Section 3.2(b) Triggered Mandatory Clause</span>
                <span className="bg-[#635BFF]/10 px-1 rounded text-[#635BFF]">Page 14</span>
              </div>
              <p className="font-medium text-slate-900 leading-snug">
                <mark className="bg-amber-100 px-1 py-0.5 rounded text-slate-900 font-bold">
                  ₹7,00,000 (Rupees Seven Lakhs)
                </mark>{" "}
                shall require additional verification in accordance with the applicable verification procedure, including enhanced identification procedures and documentation of transaction purpose.
              </p>
            </div>

            <p className="text-justify text-[10px] text-slate-500 leading-normal font-sans">
              Subsection IV: This circular supersedes the interim provisions issued under Circular RBI/2024/09 with effect from 15th March 2025. All regulated banking companies shall align their automated verification mechanisms accordingly.
            </p>
          </div>

          {/* Referenced Sub-Clauses */}
          <div className="space-y-2 pt-2">
            <p className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider">
              REFERENCED SUB-CLAUSES
            </p>
            <div className="space-y-1.5 font-sans">
              <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-xs">
                <span className="font-medium text-slate-700">
                  Clause 3.2(a) - Base Retail Exemption
                </span>
                <span className="text-[11px] font-mono text-slate-400">P. 13</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-xs">
                <span className="font-medium text-slate-700">
                  Clause 3.2(c) - Politically Exposed Persons (PEP)
                </span>
                <span className="text-[11px] font-mono text-slate-400">P. 14</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 rounded-md border border-slate-300 transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
          <Link
            href="/source"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#635BFF] hover:bg-[#5249ea] rounded-md shadow-xs transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Full Document View
          </Link>
        </div>
      </div>
    </div>
  );
}
