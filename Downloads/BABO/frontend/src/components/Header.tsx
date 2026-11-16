"use client";

import Link from "next/link";
import { RefreshCw, Bell, HelpCircle } from "lucide-react";
import { MOCK_USER, MOCK_SYSTEM_METRICS } from "@/lib/mock-data";

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200/80 px-6 py-2.5 flex items-center justify-between shrink-0 select-none">
      {/* Node & Environment Badge */}
      <div className="flex items-center gap-2.5 text-xs text-slate-600">
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: "#16866A" }}
        />
        <span className="font-semibold text-slate-800">
          {MOCK_SYSTEM_METRICS.nodeName}
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-slate-500 font-mono text-[11px]">
          {MOCK_SYSTEM_METRICS.environment}
        </span>
      </div>

      {/* Right Actions & Status */}
      <div className="flex items-center gap-3">
        {/* Sync Pill */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono border"
          style={{
            backgroundColor: "rgba(22, 134, 106, 0.08)",
            color: "#16866A",
            borderColor: "rgba(22, 134, 106, 0.25)",
          }}
        >
          <RefreshCw className="w-3 h-3 text-[#16866A]" />
          <span>Index Synced</span>
        </div>

        {/* Action Icons */}
        <button
          type="button"
          aria-label="View notifications"
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Help and documentation"
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* User Mini-Avatar (Initials, NO stock photo) */}
        <Link
          href="/profile"
          aria-label="View officer profile"
          className="w-7 h-7 rounded-full bg-[#0B1220] text-white flex items-center justify-center text-[10px] font-bold border border-slate-300 hover:border-[#635BFF] transition-all ml-1 shrink-0"
        >
          {MOCK_USER.initials}
        </Link>
      </div>
    </header>
  );
}
