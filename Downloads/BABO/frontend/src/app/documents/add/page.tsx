"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UploadCloud,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  RefreshCw,
  FileCheck,
} from "lucide-react";
import { api } from "@/lib/api";

export default function AddDocumentPage() {
  // Form states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState("Regulatory Update");
  const [version, setVersion] = useState("v1.0");
  const [publishedDate, setPublishedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [effectiveDate, setEffectiveDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  // Status states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
    setErrorMessage(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage("Please select a compliance document file (PDF, DOCX, or TXT).");
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", title || selectedFile.name);
      formData.append("document_type", documentType);
      formData.append("version", version);
      formData.append("published_date", publishedDate);
      formData.append("effective_date", effectiveDate);

      const res = await api.uploadDocument(formData);
      setUploadedDocId(res.id);
      setUploadSuccess(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Document upload and vector indexing failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <Link href="/documents" className="hover:text-slate-800 transition-colors">
              KNOWLEDGE BASE
            </Link>
            <span>/</span>
            <span>DOCUMENT INGESTION</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Add Compliance Document
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload regulatory circulars, master directions, or compliance policies to index them for grounded verification.
          </p>
        </div>

        <Link
          href="/documents"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Documents</span>
        </Link>
      </div>

      {/* Success Notification Banner */}
      {uploadSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-900 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-[#16866A]" />
            <span>Document Ingested and Indexed Successfully!</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            The document has been parsed into chunks, vectorized with 1536-dimensional embeddings, and stored in Qdrant for immediate semantic retrieval.
          </p>
          <div className="flex items-center gap-3 pt-2">
            {uploadedDocId && (
              <Link
                href={`/documents/${uploadedDocId}`}
                className="px-4 py-2 rounded-lg bg-[#0B1220] text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-xs"
              >
                Inspect in Source Viewer
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setUploadSuccess(false);
                setSelectedFile(null);
                setTitle("");
                setUploadedDocId(null);
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
            >
              Upload Another Document
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-900">
          <AlertCircle className="w-5 h-5 text-[#C94B5B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Upload Error</p>
            <p className="text-slate-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Form Container */}
      {!uploadSuccess && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Upload Zone Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                01 // SELECT FILE
              </span>
              {/* Format badges */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                  PDF
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                  DOCX
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                  TXT
                </span>
              </div>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive
                ? "border-[#635BFF] bg-[#635BFF]/5"
                : selectedFile
                  ? "border-emerald-300 bg-emerald-50/30"
                  : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
                }`}
            >
              <input
                type="file"
                id="file-upload"
                accept=".pdf,.docx,.txt"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0]);
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {selectedFile ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#16866A] flex items-center justify-center mx-auto">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Click or drag another file to replace
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Drag and drop your compliance document here
                    </p>
                    <p className="text-xs text-slate-500">
                      or click to browse your computer
                    </p>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 pt-1">
                    Supports Official Gazette PDFs, Word policies, and raw statutory text files (up to 50MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Metadata Form Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                02 // DOCUMENT METADATA
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">
                  Document Title <span className="text-[#C94B5B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Regulatory Update 2025 or RBI Master Direction on KYC"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:border-[#635BFF] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    Classification / Document Type
                  </label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:border-[#635BFF] focus:outline-hidden bg-white"
                  >
                    <option value="Regulatory Update">Regulatory Update</option>
                    <option value="Circular">Circular</option>
                    <option value="Policy">Policy</option>
                    <option value="Audit Report">Audit Report</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    Version / Build Identifier
                  </label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="e.g. v3.0, Build 2025-03"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:border-[#635BFF] focus:outline-hidden font-mono"
                  >
                  </input>
                </div>

                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    Publication Date
                  </label>
                  <input
                    type="date"
                    value={publishedDate}
                    onChange={(e) => setPublishedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:border-[#635BFF] focus:outline-hidden font-mono bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    Effective Date
                  </label>
                  <input
                    type="date"
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:border-[#635BFF] focus:outline-hidden font-mono bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Ingestion Notes */}
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Automatic Ingestion Pipeline:</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Upon submission, PyMuPDF parses statutory text, generates semantic chunks with preserved section citations, calculates SHA-256 hashes, and uploads dense vectors to the Qdrant cluster.
              </p>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <Link
                href="/documents"
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isUploading}
                className="px-6 py-2.5 rounded-lg bg-[#635BFF] hover:bg-[#5249ea] text-white text-xs font-semibold transition-colors shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Processing Ingestion Pipeline...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-white" />
                    <span>Ingest Compliance Document</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
