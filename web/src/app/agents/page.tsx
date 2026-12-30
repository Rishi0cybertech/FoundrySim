"use client";

import React from "react";
import { Bot, ShieldAlert, Wrench } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";

export default function SpecialistAgentsPage() {
  const { simulation, selectedAgentId, setSelectedAgentId } = useSimulation();

  if (!simulation) {
    return (
      <div className="theme-card p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
        Loading Specialist Agents...
      </div>
    );
  }

  const activeAgent =
    simulation.active_agents.find((a) => a.id === selectedAgentId) ??
    simulation.active_agents[0];

  return (
    <div className="space-y-6">
      <div>
        <div
          className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
          style={{ color: "var(--accent-primary)" }}
        >
          <Bot className="w-3.5 h-3.5" />
          Dynamic Specialist Council
        </div>
        <h1 className="font-serif-display text-3xl font-semibold mt-1">
          Specialist Agents
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-2.5">
          {simulation.active_agents.map((agent) => {
            const isSelected = activeAgent?.id === agent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgentId(agent.id)}
                className="w-full theme-card p-4 text-left flex items-center justify-between gap-4"
                style={
                  isSelected
                    ? { borderColor: "var(--accent-primary)" }
                    : undefined
                }
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{agent.role}</div>
                  <div className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {agent.memo}
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {(agent.confidence * 100).toFixed(0)}%
                  </span>
                  <VerdictBadge verdict={agent.verdict} />
                </div>
              </button>
            );
          })}
        </div>

        {activeAgent && (
          <div className="lg:col-span-5 theme-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <div>
                <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
                  {activeAgent.domain}
                </div>
                <h2 className="font-serif-display text-2xl font-semibold">
                  {activeAgent.role}
                </h2>
              </div>
              <VerdictBadge verdict={activeAgent.verdict} />
            </div>

            <p className="text-xs leading-relaxed">{activeAgent.memo}</p>

            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
                Blind Spots
              </div>
              <ul className="space-y-1.5 text-xs">
                {activeAgent.blind_spots.map((b, i) => (
                  <li
                    key={i}
                    className="p-2.5 rounded-[6px] border"
                    style={{
                      backgroundColor: "var(--bg-canvas)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded-[6px] border text-xs space-y-1" style={{ borderColor: "#8F1D24" }}>
              <div className="text-[10px] font-mono uppercase flex items-center gap-1" style={{ color: "#8F1D24" }}>
                <ShieldAlert className="w-3.5 h-3.5" />
                Kill-Switch Condition
              </div>
              <p>{activeAgent.kill_switch_condition}</p>
            </div>

            <div className="p-3 rounded-[6px] border text-xs space-y-1" style={{ borderColor: "var(--accent-secondary)" }}>
              <div className="text-[10px] font-mono uppercase flex items-center gap-1" style={{ color: "var(--accent-primary)" }}>
                <Wrench className="w-3.5 h-3.5" />
                Recommended Fix
              </div>
              <p>{activeAgent.recommended_fix}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
