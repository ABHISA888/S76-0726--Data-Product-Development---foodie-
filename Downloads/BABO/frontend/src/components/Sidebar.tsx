"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  FileText,
  History,
  Settings as SettingsIcon,
  Shield,
} from "lucide-react";
import { MOCK_USER } from "@/lib/mock-data";

export function Sidebar() {
  const pathname = usePathname();

  const isHomeActive = pathname === "/" || pathname === "/answer";
  const isDocsActive = pathname.startsWith("/documents") || pathname.startsWith("/source");
  const isHistoryActive = pathname.startsWith("/history");
  const isProfileActive = pathname.startsWith("/profile");

  return (
    <aside className="w-64 bg-[#0B1220] text-slate-300 flex flex-col justify-between shrink-0 border-r border-slate-800/80 min-h-screen select-none">
      {/* Top Section */}
      <div>
        {/* BABO Wordmark & Product Title */}
        <div className="px-5 pt-6 pb-5 border-b border-slate-800/60">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#635BFF] flex items-center justify-center text-white shadow-md shadow-[#635BFF]/30">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white group-hover:text-slate-100 transition-colors">
                  BABO
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-[#35C2C9] border border-slate-700/80 font-medium">
                  v3.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium leading-none mt-0.5">
                Banking Compliance AI
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="px-3 pt-4">
          <p className="px-3 pb-2 text-[10px] font-mono font-semibold tracking-wider text-slate-500 uppercase">
            NAVIGATION
          </p>
          <nav className="space-y-1">
            {/* Ask BABO */}
            <Link
              href="/"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs transition-colors ${isHomeActive
                ? "bg-[#635BFF] text-white font-semibold shadow-md shadow-[#635BFF]/30"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles
                  className={`w-4 h-4 ${isHomeActive ? "text-white" : "text-slate-400"
                    }`}
                />
                <span>Ask BABO</span>
              </div>
              {isHomeActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </Link>

            {/* Documents */}
            <Link
              href="/documents"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs transition-colors ${isDocsActive
                ? "bg-[#635BFF] text-white font-semibold shadow-md shadow-[#635BFF]/30"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText
                  className={`w-4 h-4 ${isDocsActive ? "text-white" : "text-slate-400"
                    }`}
                />
                <span>Documents</span>
              </div>
              <span className="text-[11px] font-mono bg-slate-800/90 text-slate-300 px-2 py-0.5 rounded border border-slate-700/60">
                1,482
              </span>
            </Link>

            {/* History */}
            <Link
              href="/history"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs transition-colors ${isHistoryActive
                ? "bg-[#635BFF] text-white font-semibold shadow-md shadow-[#635BFF]/30"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
            >
              <div className="flex items-center gap-2.5">
                <History
                  className={`w-4 h-4 ${isHistoryActive ? "text-white" : "text-slate-400"
                    }`}
                />
                <span>History</span>
              </div>
              <span className="text-[11px] font-mono bg-slate-800/90 text-slate-300 px-2 py-0.5 rounded border border-slate-700/60">
                Audit Trail
              </span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Bottom Profile & Settings */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        {/* Settings link */}
        <Link
          href="/profile"
          className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-xs transition-colors ${isProfileActive
            ? "text-white bg-slate-800/80 font-semibold"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
        >
          <div className="flex items-center gap-2.5">
            <SettingsIcon className="w-4 h-4 text-slate-400" />
            <span>Settings</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Node</span>
        </Link>

        {/* User Card with Institutional Initials Avatar (No stock photo) */}
        <Link
          href="/profile"
          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800/50 transition-colors group cursor-pointer border border-transparent hover:border-slate-800"
        >
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white shrink-0 group-hover:border-[#635BFF] transition-colors">
            {MOCK_USER.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate group-hover:text-slate-100 transition-colors">
              {MOCK_USER.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {MOCK_USER.role}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
