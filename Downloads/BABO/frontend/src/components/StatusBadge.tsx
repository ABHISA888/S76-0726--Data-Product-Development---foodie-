import React from "react";

export type StatusType =
  | "CURRENT"
  | "ACTIVE"
  | "REVIEW_REQUIRED"
  | "CONFLICT"
  | "SUPERSEDED"
  | "SUPPORTED"
  | "INSUFFICIENT_EVIDENCE"
  | "INDEXED"
  | "VERIFIED";

interface StatusBadgeProps {
  status: StatusType | string;
  label?: string;
  size?: "sm" | "md";
  showDot?: boolean;
}

export function StatusBadge({
  status,
  label,
  size = "md",
  showDot = true,
}: StatusBadgeProps) {
  const norm = (status || "").toUpperCase();
  const text = label || status;
  const isSm = size === "sm";

  const sizeClasses = isSm
    ? "text-[10px] px-2 py-0.5 gap-1.5 font-medium tracking-tight"
    : "text-[11px] px-2.5 py-1 gap-1.5 font-medium tracking-tight";

  // Current / Verified / Supported / Active
  if (
    norm.includes("CURRENT") ||
    norm.includes("SUPPORTED") ||
    norm.includes("VERIFIED") ||
    norm === "ACTIVE"
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-md font-sans border ${sizeClasses}`}
        style={{
          color: "#16866A",
          backgroundColor: "rgba(22, 134, 106, 0.08)",
          borderColor: "rgba(22, 134, 106, 0.25)",
        }}
      >
        {showDot && (
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: "#16866A" }}
          />
        )}
        <span>{text}</span>
      </span>
    );
  }

  // Review Required / Ambiguity
  if (
    norm.includes("REVIEW") ||
    norm.includes("AMBIGUITY") ||
    norm.includes("INSUFFICIENT") ||
    norm.includes("WARN")
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-md font-sans border ${sizeClasses}`}
        style={{
          color: "#C98A22",
          backgroundColor: "rgba(201, 138, 34, 0.08)",
          borderColor: "rgba(201, 138, 34, 0.25)",
        }}
      >
        {showDot && (
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: "#C98A22" }}
          />
        )}
        <span>{text}</span>
      </span>
    );
  }

  // Conflict / Contradiction / Exceeded
  if (
    norm.includes("CONFLICT") ||
    norm.includes("CONTRADICTION") ||
    norm.includes("ERROR") ||
    norm.includes("EXCEEDED")
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-md font-sans border ${sizeClasses}`}
        style={{
          color: "#C94B5B",
          backgroundColor: "rgba(201, 75, 91, 0.08)",
          borderColor: "rgba(201, 75, 91, 0.25)",
        }}
      >
        {showDot && (
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: "#C94B5B" }}
          />
        )}
        <span>{text}</span>
      </span>
    );
  }

  // Indexed / Processing
  if (norm.includes("INDEXED") || norm.includes("READY")) {
    return (
      <span
        className={`inline-flex items-center rounded-md font-sans border ${sizeClasses}`}
        style={{
          color: "#0E7490",
          backgroundColor: "#ECFEFF",
          borderColor: "#A5F3FC",
        }}
      >
        {showDot && (
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shrink-0" />
        )}
        <span>{text}</span>
      </span>
    );
  }

  // Fallback: SUPERSEDED / ARCHIVED / DEFAULT
  return (
    <span
      className={`inline-flex items-center rounded-md font-sans border ${sizeClasses} bg-slate-100 text-slate-600 border-slate-200`}
    >
      {showDot && <span className="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />}
      <span>{text}</span>
    </span>
  );
}
