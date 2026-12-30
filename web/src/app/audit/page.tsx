"use client";

import React, { useState } from "react";
import { ClipboardCheck, Download, Printer } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { VerdictType } from "@/lib/types";

const FILTERS: Array<"ALL" | VerdictType> = ["ALL", "BLOCK", "RISK", "PASS"];

export default function AuditPage() {
  const { simulation, resolvedIds, toggleResolved, dynamicReadiness } =
    useSimulation();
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

  const handleExportJson = () => {
    const payload = {
      ...simulation,
      dynamic_readiness_score: dynamicReadiness,
      resolved_domains: resolvedIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundrysim_audit.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div
            className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
            style={{ color: "var(--accent-primary)" }}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            7-Domain Reality-Check Matrix
          </div>
          <h1 className="font-serif-display text-3xl font-semibold mt-1">
            7-Point Audit · Readiness{" "}
            <span className="font-mono tabular-nums" style={{ color: "var(--accent-primary)" }}>
              {dynamicReadiness.toFixed(1)}/100
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className="px-3.5 py-1.5 text-xs font-mono font-semibold rounded-full border transition-colors"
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
                <th className="py-3 px-4 font-medium">Resolved</th>
                <th className="py-3 px-4 font-medium">Domain / Advisor</th>
                <th className="py-3 px-3 font-medium">Verdict</th>
                <th className="py-3 px-4 font-medium">Why It Matters</th>
                <th className="py-3 px-4 font-medium">Recommended Fix</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
              {agents.map((agent) => {
                const isResolved = resolvedIds.includes(agent.id);
                return (
                  <tr
                    key={agent.id}
                    className={isResolved ? "opacity-60" : undefined}
                  >
                    <td className="py-4 px-4 align-top">
                      <input
                        type="checkbox"
                        checked={isResolved}
                        onChange={() => toggleResolved(agent.id)}
                        aria-label={`Mark ${agent.role} resolved`}
                        className="w-4 h-4 cursor-pointer"
                        style={{ accentColor: "var(--accent-primary)" }}
                      />
                    </td>
                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold">{agent.role}</div>
                      <div className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                        {agent.domain} · {(agent.confidence * 100).toFixed(0)}%
                      </div>
                    </td>
                    <td className="py-4 px-3 align-top">
                      <VerdictBadge verdict={isResolved ? "PASS" : agent.verdict} />
                    </td>
                    <td className="py-4 px-4 align-top max-w-xs leading-relaxed">
                      {agent.memo}
                    </td>
                    <td className="py-4 px-4 align-top max-w-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {agent.recommended_fix}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
