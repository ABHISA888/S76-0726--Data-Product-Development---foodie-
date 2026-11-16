"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  ChevronRight,
  X,
  FileCheck,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  MOCK_DOCUMENTS,
  DocumentItem,
} from "@/lib/mock-data";
import { api, ApiDocument } from "@/lib/api";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>(MOCK_DOCUMENTS);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem>(MOCK_DOCUMENTS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All Types");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchLiveDocuments = async () => {
    setLoading(true);
    try {
      const res = await api.listDocuments({
        search: searchQuery || undefined,
        type: typeFilter,
        status: statusFilter,
      });

      if (res && res.documents && res.documents.length > 0) {
        const mapped: DocumentItem[] = res.documents.map((d: ApiDocument) => ({
          id: d.id,
          title: d.title,
          subtitle: d.subtitle || `${d.document_type} / Regulatory Reference`,
          type: (["Regulatory Update", "Circular", "Policy", "Audit Report"].includes(
            d.document_type
          )
            ? (d.document_type as DocumentItem["type"])
            : "Circular"),
          status: (["CURRENT", "ACTIVE", "SUPERSEDED", "REVIEW_REQUIRED", "CONFLICT"].includes(
            d.status
          )
            ? (d.status as DocumentItem["status"])
            : "ACTIVE"),
          version: d.version,
          publishedDate: d.published_date || "Official Gazette",
          effectiveDate: d.effective_date || "15 March 2025",
          statutoryScope: d.statutory_scope || "Statutory clauses",
          corpusVolume: d.corpus_volume || `${d.chunks_count} chunks`,
          indexedTimestamp: d.created_at
            ? new Date(d.created_at).toLocaleDateString()
            : "Recently",
          vectorHash: d.file_hash || "sha256:verified_node_hash",
          fileSize: d.file_size || "Official",
          purpose:
            d.purpose ||
            `Compliance reference document for ${d.title}`,
          boundRules: [
            {
              title: "Verification Threshold",
              description: "Mandatory compliance sign-off & customer due diligence rules",
              status: "CURRENT",
            },
          ],
        }));

        setDocuments(mapped);
      }
    } catch (err) {
      console.warn("[DocumentsPage] Falling back to default compliance collection:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    api
      .listDocuments({
        search: searchQuery || undefined,
        type: typeFilter,
        status: statusFilter,
      })
      .then((res) => {
        if (isMounted && res && res.documents && res.documents.length > 0) {
          const mapped: DocumentItem[] = res.documents.map((d: ApiDocument) => ({
            id: d.id,
            title: d.title,
            subtitle: d.subtitle || `${d.document_type} / Regulatory Reference`,
            type: (["Regulatory Update", "Circular", "Policy", "Audit Report"].includes(
              d.document_type
            )
              ? (d.document_type as DocumentItem["type"])
              : "Circular"),
            status: (["CURRENT", "ACTIVE", "SUPERSEDED", "REVIEW_REQUIRED", "CONFLICT"].includes(
              d.status
            )
              ? (d.status as DocumentItem["status"])
              : "ACTIVE"),
            version: d.version,
            publishedDate: d.published_date || "Official Gazette",
            effectiveDate: d.effective_date || "15 March 2025",
            statutoryScope: d.statutory_scope || "Statutory clauses",
            corpusVolume: d.corpus_volume || `${d.chunks_count} chunks`,
            indexedTimestamp: d.created_at
              ? new Date(d.created_at).toLocaleDateString()
              : "Recently",
            vectorHash: d.file_hash || "sha256:verified_node_hash",
            fileSize: d.file_size || "Official",
            purpose:
              d.purpose ||
              `Compliance reference document for ${d.title}`,
            boundRules: [
              {
                title: "Verification Threshold",
                description: "Mandatory compliance sign-off & customer due diligence rules",
                status: "CURRENT",
              },
            ],
          }));

          setDocuments(mapped);
        }
      })
      .catch((err) => {
        console.warn("[DocumentsPage] Falling back to default compliance collection:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [searchQuery, typeFilter, statusFilter]);

  const handleDeleteDocument = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this compliance document and its associated vectors?"
      )
    )
      return;
    setDeleting(true);
    try {
      await api.deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Delete failed: ${msg}`);
    } finally {
      setDeleting(false);
    }
  };

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        searchQuery === "" ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.purpose.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType =
        typeFilter === "All Types" || doc.type === typeFilter;

      const matchesStatus =
        statusFilter === "All" || doc.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [documents, searchQuery, typeFilter, statusFilter]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header & Add Document Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <span>KNOWLEDGE BASE</span>
            <span>/</span>
            <span>REGULATORY REPOSITORY</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Documents
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse and manage statutory circulars, policies, and master directions indexed for compliance verification.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchLiveDocuments}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <Link
            href="/documents/add"
            className="px-4 py-2 rounded-lg bg-[#635BFF] hover:bg-[#5249ea] text-xs font-semibold text-white transition-colors shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Add Document</span>
          </Link>
        </div>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
            Total Documents
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {documents.length}
          </p>
          <p className="text-xs text-slate-500">Indexed in repository</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
            Current / Governing
          </p>
          <p className="text-2xl font-bold text-[#16866A] mt-1">
            {documents.filter((d) => d.status === "CURRENT" || d.status === "ACTIVE").length}
          </p>
          <p className="text-xs text-slate-500">Active applicability</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
            Review Required
          </p>
          <p className="text-2xl font-bold text-[#C98A22] mt-1">
            {documents.filter((d) => d.status === "REVIEW_REQUIRED").length}
          </p>
          <p className="text-xs text-slate-500">Flagged for officer review</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-mono text-slate-500 uppercase font-semibold">
            Superseded
          </p>
          <p className="text-2xl font-bold text-slate-600 mt-1">
            {documents.filter((d) => d.status === "SUPERSEDED").length}
          </p>
          <p className="text-xs text-slate-500">Historical archive</p>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        {/* Search Input */}
        <div className="relative flex items-center bg-slate-50 rounded-lg border border-slate-200 focus-within:border-[#635BFF] focus-within:ring-2 focus-within:ring-[#635BFF]/15 transition-all">
          <Search className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents by title, regulatory section, or keywords..."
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

        {/* Filter Pills and Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {["All Types", "Regulatory Update", "Circular", "Policy", "Audit Report"].map(
              (type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                    typeFilter === type
                      ? "bg-[#0B1220] text-white font-medium"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  }`}
                >
                  {type}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="doc-status-filter" className="text-xs text-slate-500 font-medium">Status:</label>
            <select
              id="doc-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300 focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="CURRENT">Current Only</option>
              <option value="ACTIVE">Active</option>
              <option value="REVIEW_REQUIRED">Review Required</option>
              <option value="CONFLICT">Conflict</option>
              <option value="SUPERSEDED">Superseded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content: Document Table vs Details Inspector */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-2xs">
          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">
            No Compliance Documents Found
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No documents matched your search query or filter selection. Try adjusting your query or resetting filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setTypeFilter("All Types");
              setStatusFilter("All");
            }}
            className="px-4 py-2 bg-[#0B1220] text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Document Table (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
              <span>DOCUMENT</span>
              <span>STATUS</span>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredDocs.map((doc) => {
                const isSelected = selectedDoc.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`flex items-center justify-between px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-50 border-l-4 border-[#635BFF] pl-3"
                        : "hover:bg-slate-50/80"
                    }`}
                  >
                    <div className="space-y-1 min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <FileText
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? "text-[#635BFF]" : "text-slate-400"
                          }`}
                        />
                        <span
                          className={`text-xs font-bold truncate ${
                            isSelected ? "text-slate-900" : "text-slate-800"
                          }`}
                        >
                          {doc.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 pl-6">
                        <span>{doc.type}</span>
                        <span>•</span>
                        <span>{doc.version}</span>
                        <span>•</span>
                        <span>Effective: {doc.effectiveDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={doc.status} size="sm" />
                      <ChevronRight
                        className={`w-4 h-4 ${
                          isSelected ? "text-[#635BFF]" : "text-slate-300"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Document Inspector Panel (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#635BFF]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                  DOCUMENT DETAILS
                </h3>
              </div>
              <StatusBadge status={selectedDoc.status} />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">
                {selectedDoc.title}
              </h4>
              <p className="text-xs text-slate-500">
                {selectedDoc.subtitle}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-2 gap-2.5 text-xs font-mono text-slate-600">
              <div>
                <span className="text-slate-400 block text-[10px]">Document Type</span>
                <span className="font-semibold text-slate-800">{selectedDoc.type}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Version</span>
                <span className="font-semibold text-slate-800">{selectedDoc.version}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Published Date</span>
                <span className="font-semibold text-slate-800">{selectedDoc.publishedDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Effective Date</span>
                <span className="font-semibold text-[#16866A]">{selectedDoc.effectiveDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Corpus Volume</span>
                <span className="font-semibold text-slate-800">{selectedDoc.corpusVolume}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">File Size</span>
                <span className="font-semibold text-slate-800">{selectedDoc.fileSize}</span>
              </div>
              <div className="col-span-2 pt-1 border-t border-slate-200/60">
                <span className="text-slate-400 block text-[10px]">Vector Hash</span>
                <span className="font-mono text-[10px] text-slate-500 break-all">
                  {selectedDoc.vectorHash}
                </span>
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-1">
              <p className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                DOCUMENT SCOPE &amp; PURPOSE
              </p>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/70">
                {selectedDoc.purpose}
              </p>
            </div>

            {/* Actions */}
            <div className="pt-2 space-y-2">
              <Link
                href={`/documents/${selectedDoc.id}`}
                className="w-full py-2.5 rounded-lg bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <FileText className="w-3.5 h-3.5 text-slate-300" />
                <span>Open in Source Viewer</span>
              </Link>
              <button
                type="button"
                onClick={() => handleDeleteDocument(selectedDoc.id)}
                disabled={deleting}
                className="w-full py-2 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-[#C94B5B] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#C94B5B]" />
                <span>{deleting ? "Deleting..." : "Delete from Knowledge Base"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
