"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Settings as SettingsIcon,
  CheckCircle2,
  Save,
  ArrowLeft,
  Database,
  Cpu,
  Layers,
} from "lucide-react";
import { MOCK_USER, MOCK_SYSTEM_METRICS } from "@/lib/mock-data";

export default function ProfilePage() {
  const [saved, setSaved] = useState(false);
  const [syncInterval, setSyncInterval] = useState("5m");
  const [strictThreshold, setStrictThreshold] = useState(true);
  const [autoFlagAmbiguity, setAutoFlagAmbiguity] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
            <span>SETTINGS &amp; PROFILE</span>
            <span>/</span>
            <span>NODE ADMINISTRATION</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Officer Profile &amp; Settings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage compliance officer identity, institutional node parameters, and retrieval preferences.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Ask BABO</span>
        </Link>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 flex items-center gap-2 text-xs text-emerald-800 font-semibold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#16866A]" />
          <span>Institutional Node Configuration Updated Successfully!</span>
        </div>
      )}

      {/* Compliance Officer Profile Card (Clean initials avatar, NO stock photo) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {/* Institutional Initials Avatar */}
          <div className="w-16 h-16 rounded-2xl bg-[#0B1220] border-2 border-slate-200 flex items-center justify-center text-xl font-bold text-white shadow-xs shrink-0">
            {MOCK_USER.initials}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {MOCK_USER.name}
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-[#16866A] border border-emerald-200 font-semibold">
                ACTIVE OFFICER
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600">
              {MOCK_USER.role} · {MOCK_USER.department}
            </p>
            <p className="text-[11px] font-mono text-slate-400">
              {MOCK_USER.email}
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono space-y-1 text-slate-600 shrink-0">
          <div>
            <span className="text-slate-400">Node ID: </span>
            <span className="font-bold text-slate-800">{MOCK_USER.nodeId}</span>
          </div>
          <div>
            <span className="text-slate-400">Organization: </span>
            <span className="font-bold text-slate-800">{MOCK_USER.institution}</span>
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Node Parameters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <SettingsIcon className="w-4 h-4 text-[#635BFF]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                INSTITUTIONAL NODE PARAMETERS
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#16866A] font-semibold">
              ● Node Status: Live
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Institutional Node Name
              </label>
              <input
                type="text"
                disabled
                value={MOCK_SYSTEM_METRICS.nodeName}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-600 font-mono cursor-not-allowed"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                RAG Index Synchronization Interval
              </label>
              <select
                value={syncInterval}
                onChange={(e) => setSyncInterval(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-800 focus:border-[#635BFF] focus:outline-hidden font-mono"
              >
                <option value="1m">Every 1 minute</option>
                <option value="5m">Every 5 minutes (Recommended)</option>
                <option value="15m">Every 15 minutes</option>
                <option value="1h">Hourly batch sync</option>
              </select>
            </div>
          </div>
        </div>

        {/* Retrieval & Grounding Rules */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              COMPLIANCE GROUNDING CONTROLS
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-900">
                  Strict Evidence Grounding
                </p>
                <p className="text-slate-500 text-[11px]">
                  Enforce zero hallucination tolerance. Return &ldquo;INSUFFICIENT_EVIDENCE&rdquo; whenever statutory citations are missing.
                </p>
              </div>
              <input
                type="checkbox"
                checked={strictThreshold}
                onChange={(e) => setStrictThreshold(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#635BFF] focus:ring-[#635BFF] cursor-pointer"
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-900">
                  Regulatory Ambiguity Detection
                </p>
                <p className="text-slate-500 text-[11px]">
                  Flag conflicting rules across circulars and highlight supersession transitions for compliance officer sign-off.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoFlagAmbiguity}
                onChange={(e) => setAutoFlagAmbiguity(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#635BFF] focus:ring-[#635BFF] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Model & Architecture Overview */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              SYSTEM ARCHITECTURE
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                <Cpu className="w-4 h-4 text-[#635BFF]" />
                <span>Embedding Model</span>
              </div>
              <p className="text-slate-800 font-semibold">OpenAI text-embedding-3-small</p>
              <p className="text-slate-400 text-[10px]">1536 Dimensions · Dense Vectors</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                <Database className="w-4 h-4 text-[#635BFF]" />
                <span>Vector Store</span>
              </div>
              <p className="text-slate-800 font-semibold">Qdrant HNSW</p>
              <p className="text-slate-400 text-[10px]">Cosine Metric · Collection Index</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                <Layers className="w-4 h-4 text-[#635BFF]" />
                <span>Extraction Engine</span>
              </div>
              <p className="text-slate-800 font-semibold">PyMuPDF + python-docx</p>
              <p className="text-slate-400 text-[10px]">Native Text &amp; Metadata Parsing</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#635BFF] hover:bg-[#5249ea] text-white text-xs font-semibold transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 text-white" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
