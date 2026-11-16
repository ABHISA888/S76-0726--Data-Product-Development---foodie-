import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "BABO — Banking Compliance AI Assistant",
  description:
    "Institutional Compliance Assistant with deterministic grounding, regulatory cross-verification, and verifiable audit evidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-[#F7F8F6]">
      <body className="h-full min-h-screen bg-[#F7F8F6] text-slate-900 antialiased flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Right Main Application Area */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
          <Header />
          <div className="flex-1 overflow-y-auto bg-[#F7F8F6]">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
