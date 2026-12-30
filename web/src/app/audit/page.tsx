"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardCheck, ShieldAlert } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { VerdictType } from "@/lib/types";

const FILTERS: Array<"ALL" | VerdictType> = ["ALL", "BLOCK", "RISK", "PASS"];

export default function AuditPage() {
  const { simulation } = useSimulation();
  const [filter, setFilter] = useState<"ALL" | VerdictType>("ALL");

  if (!simulation) {
    return (
      <div className="foundry-card p-8 text-center text-sm text-[#475569]">
        Loading 7-Domain Audit...
      </div>
    );
  }

  const agents =
    filter === "ALL"
      ? simulation.active_agents
      : simulation.active_agents.filter((a) => a.verdict === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#0F172A] flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#0F2942]" />
            7-Domain Solo-Founder Reality Check
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            {simulation.project_title} · Filterable institutional audit across all 7 operational domains.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-mono font-medium rounded-[6px] border transition-colors ${
                filter === f
                  ? "bg-[#0F2942] text-white border-[#0F2942]"
                  : "bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Staggered Crisp Reveal Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {agents.map((agent, index) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.05 }}
            className="foundry-card p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#475569]">
                    {agent.domain}
                  </div>
                  <h2 className="text-sm font-semibold text-[#0F172A] mt-0.5">
                    {agent.role}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#475569]">
                    {(agent.confidence * 100).toFixed(0)}%
                  </span>
                  <VerdictBadge verdict={agent.verdict} />
                </div>
              </div>

              <p className="text-xs text-[#0F172A] leading-relaxed">{agent.memo}</p>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#475569]">
                  Blind Spots
                </div>
                <ul className="space-y-1 text-xs text-[#475569]">
                  {agent.blind_spots.map((b, idx) => (
                    <li key={idx} className="flex gap-1.5">
                      <span className="text-[#0F2942]">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs">
              <div className="flex items-start gap-1.5 text-[#991B1B]">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  <strong>Kill-Switch:</strong> {agent.kill_switch_condition}
                </span>
              </div>
              <div className="text-[#1E4D3B] bg-[#ECFDF5] border border-[#A7F3D0] rounded-[6px] p-2">
                <strong>Fix:</strong> {agent.recommended_fix}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
