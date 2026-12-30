"use client";

import React, { useState } from "react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { VerdictType } from "@/lib/types";

const FILTERS: Array<"ALL" | VerdictType> = ["ALL", "BLOCK", "RISK", "PASS"];

export default function AuditPage() {
  const { simulation } = useSimulation();
  const [filter, setFilter] = useState<"ALL" | VerdictType>("ALL");

  if (!simulation) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="luxury-panel p-8 text-center text-sm text-[#524E48]">
          Loading 7-Domain Audit Matrix...
        </div>
      </div>
    );
  }

  const agents =
    filter === "ALL"
      ? simulation.active_agents
      : simulation.active_agents.filter((a) => a.verdict === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D4]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
            7-Domain Reality Check
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#141414] mt-1">
            Institutional Audit Matrix
          </h1>
          <p className="text-xs text-[#524E48] mt-1">
            {simulation.project_title}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 text-xs font-mono font-medium rounded-[4px] border transition-colors ${
                filter === f
                  ? "bg-[#8F1D24] text-white border-[#8F1D24]"
                  : "bg-[#FFFFFF] text-[#524E48] border-[#E6E0D4] hover:border-[#C99A2E] hover:text-[#141414]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Filterable PASS / RISK / BLOCK Table */}
      <div className="luxury-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F2EB] border-b border-[#E6E0D4] text-[11px] font-mono uppercase tracking-wider text-[#524E48]">
                <th className="py-3 px-5 font-medium">Domain / Advisor</th>
                <th className="py-3 px-4 font-medium">Verdict</th>
                <th className="py-3 px-4 font-medium text-right">Confidence</th>
                <th className="py-3 px-4 font-medium">Primary Blind Spot</th>
                <th className="py-3 px-5 font-medium">Recommended Fix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D4] text-xs">
              {agents.map((agent) => (
                <tr key={agent.id} className="hover:bg-[#F5F2EB]/40 transition-colors">
                  <td className="py-4 px-5 align-top">
                    <div className="font-semibold text-[#141414] text-sm">
                      {agent.role}
                    </div>
                    <div className="text-[11px] font-mono text-[#524E48] mt-0.5">
                      {agent.domain}
                    </div>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <VerdictBadge verdict={agent.verdict} />
                  </td>
                  <td className="py-4 px-4 align-top text-right font-mono font-semibold tabular-nums text-[#141414]">
                    {(agent.confidence * 100).toFixed(0)}%
                  </td>
                  <td className="py-4 px-4 align-top text-[#141414] max-w-xs leading-relaxed">
                    {agent.blind_spots[0]}
                    <div className="text-[11px] text-[#8F1D24] mt-1 font-mono">
                      Kill-Switch: {agent.kill_switch_condition}
                    </div>
                  </td>
                  <td className="py-4 px-5 align-top text-[#524E48] max-w-xs leading-relaxed">
                    {agent.recommended_fix}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
