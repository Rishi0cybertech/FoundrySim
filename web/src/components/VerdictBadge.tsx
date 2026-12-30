import React from "react";
import type { VerdictType } from "@/lib/types";

const STYLES: Record<VerdictType, string> = {
  PASS: "bg-[#ECFDF5] text-[#1E4D3B] border-[#A7F3D0]",
  RISK: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  BLOCK: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
};

export function VerdictBadge({ verdict }: { verdict: VerdictType }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider border rounded-[6px] tabular-nums ${STYLES[verdict]}`}
    >
      {verdict}
    </span>
  );
}
