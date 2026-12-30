import React from "react";
import type { VerdictType } from "@/lib/types";

export function VerdictBadge({ verdict }: { verdict: VerdictType }) {
  if (verdict === "BLOCK") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider rounded-[4px] bg-[#8F1D24] text-white tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
        BLOCK
      </span>
    );
  }
  if (verdict === "RISK") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider rounded-[4px] bg-[#F5F2EB] text-[#7A5910] border border-[#C99A2E] tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C99A2E]" />
        RISK
      </span>
    );
  }
  // PASS / Verified State: Deep Charcoal Ink (#141414) paired with Muted Gold (#C99A2E) border/dot
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider rounded-[4px] bg-[#141414] text-white border border-[#C99A2E] tabular-nums">
      <span className="w-1.5 h-1.5 rounded-full bg-[#C99A2E]" />
      PASS
    </span>
  );
}
