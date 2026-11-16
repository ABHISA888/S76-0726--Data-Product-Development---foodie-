"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Search,
  Shield,
  FileText,
  Clock,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  MOCK_SYSTEM_METRICS,
  MOCK_TRY_ASKING,
  MOCK_HISTORY,
} from "@/lib/mock-data";

export default function HomePage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [selectedScope, setSelectedScope] = useState("All Circulars & Master Directions (RBI, SEBI, PMLA)");

  const handleAsk = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const queryToSubmit = question.trim() || "Does an ₹8 lakh transaction require additional verification?";
    router.push(`/answer?q=${encodeURIComponent(queryToSubmit)}`);
  };

  const handleChipClick = (chipText: string) => {
    setQuestion(chipText);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Page Title & Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <span>BABO INTELLIGENCE</span>
            <span>/</span>
            <span>COMPLIANCE ASSISTANT</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Good morning, Risk Officer.
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ask a compliance question. Get a grounded answer. See the evidence.
          </p>
        </div>

        {/* Institutional Node Summary */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: "#16866A" }}
            />
            <div>
              <p className="text-xs font-bold text-slate-900">
                {MOCK_SYSTEM_METRICS.indexedCircularsCount} Circulars Ingested
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                {MOCK_SYSTEM_METRICS.nodeName}
              </p>
            </div>
          </div>
          <div className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-[#16866A]">
            <Shield className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Visual Focus: Compliance Question Input Container */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm p-6 space-y-4">
        {/* Input Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">
              Regulatory Inquest
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              Natural-language search backed by vector retrieval &amp; citation grounding
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
            Jurisdiction: RBI / SEBI / PMLA
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleAsk} className="space-y-4">
          <div className="relative flex items-center bg-slate-50/70 rounded-xl border border-slate-200 focus-within:border-[#635BFF] focus-within:ring-2 focus-within:ring-[#635BFF]/15 transition-all">
            <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about a circular, transaction threshold, AML rule, or corporate governance mandate..."
              className="w-full bg-transparent px-3.5 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
            />
            {question && (
              <button
                type="button"
                onClick={() => setQuestion("")}
                className="px-3 text-xs text-slate-400 hover:text-slate-700 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="compliance-scope" className="text-xs text-slate-500 font-medium">Scope:</label>
              <select
                id="compliance-scope"
                value={selectedScope}
                onChange={(e) => setSelectedScope(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-1.5 font-medium hover:border-slate-300 focus:outline-hidden cursor-pointer"
              >
                <option value="All Circulars & Master Directions (RBI, SEBI, PMLA)">
                  All Circulars &amp; Master Directions (RBI, SEBI, PMLA)
                </option>
                <option value="RBI Master Directions Only">RBI Master Directions Only</option>
                <option value="SEBI & Capital Markets">SEBI &amp; Capital Markets</option>
                <option value="PMLA & FIU-IND Statutory Rules">PMLA &amp; FIU-IND Statutory Rules</option>
              </select>
            </div>

            <button
              type="submit"
              className="bg-[#635BFF] hover:bg-[#5249ea] text-white font-semibold text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Ask BABO</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Suggested Questions (Try Asking Chips) */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="text-[11px] font-mono font-medium text-slate-400 uppercase tracking-wider">
            Suggested Compliance Questions
          </div>
          <div className="flex flex-wrap gap-2">
            {MOCK_TRY_ASKING.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer text-left"
              >
                <span>{chip}</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* BABO Signal Flow: Question → Search → Evidence → Answer */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-semibold text-slate-700 uppercase tracking-wider">
            BABO SIGNAL FLOW
          </span>
          <span className="text-slate-500 text-[11px]">
            Deterministic Grounding Architecture
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10px] font-mono font-bold text-[#635BFF]">
              01 // QUESTION
            </div>
            <div className="font-bold text-slate-900 mt-1">Lexical &amp; Semantic Parsing</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Identifies inquiry parameters and regulatory domain
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10px] font-mono font-bold text-[#635BFF]">
              02 // SEARCH
            </div>
            <div className="font-bold text-slate-900 mt-1">Dense Vector Retrieval</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Queries Qdrant vector index for relevant circular clauses
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10px] font-mono font-bold text-[#635BFF]">
              03 // EVIDENCE
            </div>
            <div className="font-bold text-slate-900 mt-1">Cross-Verification &amp; Precedence</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Checks supersession status and temporal validity
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[10px] font-mono font-bold text-[#635BFF]">
              04 // ANSWER
            </div>
            <div className="font-bold text-slate-900 mt-1">Grounded Determination</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Generates answer strictly bound to verbatim citations
            </div>
          </div>
        </div>
      </div>

      {/* Grounded Compliance Evidence Demonstration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sample Grounded Answer */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#16866A]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                GROUNDED DETERMINATION PREVIEW
              </h2>
            </div>
            <StatusBadge status="VERIFIED" />
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-mono text-slate-400 font-semibold uppercase">
                COMPLIANCE INQUIRY
              </p>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                &ldquo;What is the mandatory threshold for filing a Suspicious Transaction Report (STR) under PMLA 2002?&rdquo;
              </h3>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-[#635BFF]" />
                <span>BABO ANSWER</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Under Rule 7(3) of the Prevention of Money-Laundering (Maintenance of Records) Rules, there is{" "}
                <span className="font-semibold text-slate-900 underline decoration-[#16866A]">
                  no monetary threshold
                </span>{" "}
                for reporting an STR. If there is reasonable ground to suspect that the transaction involves proceeds of crime, filing is mandatory within{" "}
                <span className="font-semibold text-slate-900">
                  7 working days
                </span>{" "}
                of verification.
              </p>

              {/* Primary Citation */}
              <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-slate-500 font-medium">Primary Citation:</span>
                  <StatusBadge status="CURRENT" size="sm" />
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 font-medium">
                  <FileText className="w-4 h-4 text-[#635BFF] shrink-0" />
                  <span className="truncate">
                    RBI Master Direction - KYC Direction, 2016 (Updated Jan 2024) § Clause 48(a)
                  </span>
                </div>
              </div>

              {/* Verbatim Excerpt */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Official Gazette Excerpt (Paragraph 48(a) Subsection III):</span>
                  <span className="text-slate-600 font-medium">Verified Text</span>
                </div>
                <p className="font-serif italic text-slate-700 text-xs leading-relaxed border-l-2 border-[#635BFF] pl-2.5">
                  &ldquo;The Principal Officer shall record reasons for suspicious transaction and furnish details to FIU-IND irrespective of the amount involved in the transaction within seven days of arriving at a conclusion...&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-mono text-slate-400">
                Traceable to authentic regulatory circular
              </span>
              <Link
                href="/answer"
                className="text-xs font-semibold text-[#635BFF] hover:text-[#5249ea] flex items-center gap-1 transition-colors"
              >
                <span>Open in Full Evidence View</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Regulatory Feeds & Ingested Updates */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              REGULATORY UPDATES
            </h2>
            <span className="text-[10px] font-mono text-slate-400">Knowledge Base</span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Update Item 1 */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Regulatory Update 2025</span>
                <StatusBadge status="CURRENT" size="sm" />
              </div>
              <p className="text-[11px] text-slate-600">
                Transaction Verification Threshold revised to ₹7,00,000 effective 15 March 2025.
              </p>
              <div className="text-[10px] font-mono text-slate-400">
                Published: 10 March 2025 · Sec 3.2
              </div>
            </div>

            {/* Update Item 2 */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Master Direction KYC 2024</span>
                <StatusBadge status="SUPERSEDED" size="sm" />
              </div>
              <p className="text-[11px] text-slate-600">
                Prior ₹10,00,000 threshold framework superseded by 2025 Update.
              </p>
              <div className="text-[10px] font-mono text-slate-400">
                Effective: 01 Jan 2024 · Historical Record
              </div>
            </div>

            {/* Add Document Link */}
            <div className="pt-2">
              <Link
                href="/documents/add"
                className="w-full py-2.5 rounded-lg border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Upload Compliance Document</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Verification Activity (Audit Trail) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              RECENT VERIFICATION ACTIVITY
            </h2>
          </div>
          <Link
            href="/history"
            className="text-xs font-semibold text-[#635BFF] hover:text-[#5249ea] flex items-center gap-1 transition-colors"
          >
            <span>View all in History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {MOCK_HISTORY.slice(0, 3).map((item) => (
            <Link
              key={item.id}
              href={`/answer?id=${item.id}`}
              className="py-3 px-2 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50 rounded-lg transition-colors group cursor-pointer"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <span className="font-semibold text-slate-600">{item.refId}</span>
                  <span>·</span>
                  <span className="font-sans font-medium text-slate-900 group-hover:text-[#635BFF] transition-colors text-xs">
                    &ldquo;{item.query}&rdquo;
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 pl-0">
                  Target: {item.targetRule}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge status={item.status} label={item.statusLabel} size="sm" />
                <span className="text-[11px] font-mono text-slate-400 min-w-16 text-right">
                  {item.time}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Institutional Legal Disclaimer & Human-in-the-Loop Safeguard */}
      <footer className="pt-4 border-t border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2 text-center md:text-left">
          <Shield className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            BABO is a decision-support assistant. Final compliance sign-offs and regulatory decisions remain with the designated officer.
          </span>
        </div>
        <div className="shrink-0 font-mono text-[11px] text-slate-400">
          BABO Deterministic Model Core 4.0.2
        </div>
      </footer>
    </div>
  );
}
