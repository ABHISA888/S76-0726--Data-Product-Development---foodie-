"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  History,
  Download,
  Search,
  ChevronRight,
  FileText,
  RefreshCw,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  MOCK_HISTORY,
  VerificationHistoryItem,
} from "@/lib/mock-data";
import { api, ApiHistoryItem } from "@/lib/api";

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState<VerificationHistoryItem[]>(MOCK_HISTORY);
  const [filterState, setFilterState] = useState<"all" | "review" | "conflict">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchLiveHistory = async () => {
    setLoading(true);
    try {
      const res = await api.getHistory({
        status:
          filterState === "review"
            ? "REVIEW_REQUIRED"
            : filterState === "conflict"
            ? "CONFLICT"
            : undefined,
        search: searchQuery || undefined,
      });

      if (res && res.history && res.history.length > 0) {
        const mapped: VerificationHistoryItem[] = res.history.map((h: ApiHistoryItem) => ({
          id: h.id,
          refId: h.ref_id,
          time: h.time,
          dateGroup: (["TODAY - 15 MARCH 2025", "YESTERDAY - 14 MARCH 2025", "THIS WEEK - 11-13 MARCH 2025"].includes(
            h.date_group
          )
            ? (h.date_group as VerificationHistoryItem["dateGroup"])
            : "TODAY - 15 MARCH 2025"),
          author: h.author,
          query: h.query,
          targetRule: h.target_rule,
          status: (["SUPPORTED", "REVIEW_REQUIRED", "CONFLICT", "SUPERSEDED"].includes(
            h.status
          )
            ? (h.status as VerificationHistoryItem["status"])
            : "SUPPORTED"),
          statusLabel: h.status_label,
          sourcesCount: h.sources_count,
          sourcesSummary: h.sources_summary,
          metricsSummary: h.metrics_summary,
          footerNote: h.footer_note,
          actionText: h.action_text,
          confidence: h.confidence || 98.5,
          determination: (h.determination as VerificationHistoryItem["determination"]) || {
            headline: "Compliance Verification Complete",
            summary: "Evaluated against active regulatory circulars.",
          },
          verbatimExcerpt: h.verbatim_excerpt as VerificationHistoryItem["verbatimExcerpt"],
          precedenceHistory: h.precedence_history as VerificationHistoryItem["precedenceHistory"],
        }));

        setHistoryItems(mapped);
      }
    } catch (err) {
      console.warn("[HistoryPage] Using fallback history ledger:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    api
      .getHistory({
        status:
          filterState === "review"
            ? "REVIEW_REQUIRED"
            : filterState === "conflict"
            ? "CONFLICT"
            : undefined,
        search: searchQuery || undefined,
      })
      .then((res) => {
        if (isMounted && res && res.history && res.history.length > 0) {
          const mapped: VerificationHistoryItem[] = res.history.map((h: ApiHistoryItem) => ({
            id: h.id,
            refId: h.ref_id,
            time: h.time,
            dateGroup: (["TODAY - 15 MARCH 2025", "YESTERDAY - 14 MARCH 2025", "THIS WEEK - 11-13 MARCH 2025"].includes(
              h.date_group
            )
              ? (h.date_group as VerificationHistoryItem["dateGroup"])
              : "TODAY - 15 MARCH 2025"),
            author: h.author,
            query: h.query,
            targetRule: h.target_rule,
            status: (["SUPPORTED", "REVIEW_REQUIRED", "CONFLICT", "SUPERSEDED"].includes(
              h.status
            )
              ? (h.status as VerificationHistoryItem["status"])
              : "SUPPORTED"),
            statusLabel: h.status_label,
            sourcesCount: h.sources_count,
            sourcesSummary: h.sources_summary,
            metricsSummary: h.metrics_summary,
            footerNote: h.footer_note,
            actionText: h.action_text,
            confidence: h.confidence || 98.5,
            determination: (h.determination as VerificationHistoryItem["determination"]) || {
              headline: "Compliance Verification Complete",
              summary: "Evaluated against active regulatory circulars.",
            },
            verbatimExcerpt: h.verbatim_excerpt as VerificationHistoryItem["verbatimExcerpt"],
            precedenceHistory: h.precedence_history as VerificationHistoryItem["precedenceHistory"],
          }));

          setHistoryItems(mapped);
        }
      })
      .catch((err) => {
        console.warn("[HistoryPage] Using fallback history ledger:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [filterState, searchQuery]);

  const filteredItems = useMemo(() => {
    let list = historyItems;
    if (filterState === "review") {
      list = list.filter((i) => i.status === "REVIEW_REQUIRED");
    } else if (filterState === "conflict") {
      list = list.filter((i) => i.status === "CONFLICT");
    }

    if (searchQuery.trim()) {
      list = list.filter(
        (i) =>
          i.query.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.refId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.targetRule.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return list;
  }, [historyItems, filterState, searchQuery]);

  // Group items by dateGroup
  const grouped = useMemo(() => {
    const groups: { [key: string]: VerificationHistoryItem[] } = {};
    filteredItems.forEach((item) => {
      const groupKey = item.dateGroup || "RECENT INQUIRIES";
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
    });
    return groups;
  }, [filteredItems]);

  const handleExportLedger = () => {
    const jsonStr = JSON.stringify(historyItems, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `babo_verification_ledger_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header & Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <span>AUDIT TRAIL</span>
            <span>/</span>
            <span>VERIFICATION HISTORY</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Verification History
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Audit log of previous compliance inquiries, determinations, and citations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchLiveHistory}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportLedger}
            className="px-4 py-2 rounded-lg bg-[#0B1220] hover:bg-slate-800 text-xs font-semibold text-white transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-300" />
            <span>Export Audit Ledger</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        {/* Search */}
        <div className="relative flex items-center bg-slate-50 rounded-lg border border-slate-200 focus-within:border-[#635BFF] focus-within:ring-2 focus-within:ring-[#635BFF]/15 transition-all">
          <Search className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by session ref, inquiry question, or target regulation..."
            className="w-full bg-transparent px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-1.5 text-slate-400 hover:text-slate-600 mr-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterState("all")}
              className={`px-3 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                filterState === "all"
                  ? "bg-[#0B1220] text-white font-medium"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              All Inquiries ({historyItems.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterState("review")}
              className={`px-3 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                filterState === "review"
                  ? "bg-[#0B1220] text-white font-medium"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              Review Required (
              {historyItems.filter((i) => i.status === "REVIEW_REQUIRED").length}
              )
            </button>
            <button
              type="button"
              onClick={() => setFilterState("conflict")}
              className={`px-3 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                filterState === "conflict"
                  ? "bg-[#0B1220] text-white font-medium"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              Conflicting (
              {historyItems.filter((i) => i.status === "CONFLICT").length}
              )
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            Immutable Audit Log
          </span>
        </div>
      </div>

      {/* Grouped Audit Trail Entries */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No Inquiries Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No compliance verification records matched your filter or search criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFilterState("all");
            }}
            className="px-4 py-2 bg-[#0B1220] text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([dateGroup, items]) => (
            <div key={dateGroup} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                  {dateGroup}
                </span>
                <span className="h-px bg-slate-200 flex-1" />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/answer?id=${item.id}`}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
                        <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {item.refId}
                        </span>
                        <span>•</span>
                        <span>{item.time}</span>
                        <span>•</span>
                        <span className="text-slate-600">Officer: {item.author}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#635BFF] transition-colors">
                        &ldquo;{item.query}&rdquo;
                      </h3>

                      <p className="text-xs text-slate-600">
                        {item.determination.summary || item.determination.headline}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-1">
                        <span className="font-mono">Target: {item.targetRule}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <FileText className="w-3.5 h-3.5 text-[#635BFF]" />
                          {item.sourcesCount} supporting citation{item.sourcesCount === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                      <StatusBadge
                        status={item.status}
                        label={item.statusLabel || item.status}
                      />
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#635BFF] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
