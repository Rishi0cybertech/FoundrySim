import React from "react";
import type { VerdictType } from "@/lib/types";

export function VerdictBadge({ verdict }: { verdict: VerdictType }) {
  if (verdict === "BLOCK") {
    return (
      <span
        style={{
          backgroundColor: "var(--status-block-bg)",
          color: "var(--status-block-text)",
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-[4px] tabular-nums"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        BLOCK
      </span>
    );
  }
  if (verdict === "RISK") {
    return (
      <span
        style={{
          backgroundColor: "var(--status-risk-bg)",
          color: "var(--status-risk-text)",
          borderColor: "var(--accent-secondary)",
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-[4px] border tabular-nums"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        RISK
      </span>
    );
  }
  return (
    <span
      style={{
        backgroundColor: "var(--status-pass-bg)",
        color: "var(--status-pass-text)",
        borderColor: "var(--accent-secondary)",
      }}
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-[4px] border tabular-nums"
    >
      <span
        style={{ backgroundColor: "var(--accent-secondary)" }}
        className="w-1.5 h-1.5 rounded-full"
      />
      PASS
    </span>
  );
}
