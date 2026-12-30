"use client";

import React, { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { VerdictType } from "@/lib/types";

const FILTERS: Array<"ALL" | VerdictType> = ["ALL", "BLOCK", "RISK", "PASS"];

export default function AuditPage() {
  const { simulation } = useSimulation();
  const [filter, setFilter] = useState<"ALL" | VerdictType>("ALL");

  if (!simulation) {
    return (
      <div className="theme-card p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
        Loading 7-Point Audit...
      </div>
    );
  }

  const agents =
    filter === "ALL"
      ? simulation.active_agents
      : simulation.active_agents.filter((a) => a.verdict === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div
            className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
            style={{ color: "var(--accent-primary)" }}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Reality-Check Matrix
          </div>
          <h1 className="font-serif-display text-3xl font-semibold mt-1">
            7-Point Audit
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 text-xs font-mono font-semibold rounded-[6px] border"
              style={
                filter === f
                  ? {
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-contrast)",
                      borderColor: "var(--accent-primary)",
                    }
                  : {
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border-hairline)",
                    }
              }
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="theme-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b text-[10px] font-mono uppercase tracking-wider"
                style={{
                  borderColor: "var(--border-hairline)",
                  color: "var(--text-muted)",
                }}
              >
                <th className="py-3 px-4 font-medium">Role / Domain</th>
                <th className="py-3 px-3 font-medium">Verdict</th>
                <th className="py-3 px-3 font-medium text-right">Conf</th>
                <th className="py-3 px-4 font-medium">Primary Blind Spot</th>
                <th className="py-3 px-4 font-medium">Recommended Fix</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
              {agents.map((agent) => (
                <tr key={agent.id}>
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-semibold">{agent.role}</div>
                    <div className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                      {agent.domain}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 align-top">
                    <VerdictBadge verdict={agent.verdict} />
                  </td>
                  <td className="py-3.5 px-3 align-top text-right font-mono tabular-nums">
                    {(agent.confidence * 100).toFixed(0)}%
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-xs">
                    {agent.blind_spots[0]}
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-xs" style={{ color: "var(--text-muted)" }}>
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
