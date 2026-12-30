"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Compass,
  Lightbulb,
  Send,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { CompanionState } from "@/components/CeoCompanion3D";
import { SAMPLE_IDEAS, simulator } from "@/lib/simulator";

const CeoCompanion3D = dynamic(
  () => import("@/components/CeoCompanion3D").then((m) => m.CeoCompanion3D),
  { ssr: false }
);

export default function WarRoomPage() {
  const {
    simulation,
    runSimulation,
    loading,
    activePitch,
    activeBudget,
    targetRegion,
    theme,
    dynamicReadiness,
  } = useSimulation();

  const [pitchInput, setPitchInput] = useState(activePitch);
  const [budgetInput, setBudgetInput] = useState(activeBudget);
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatReply, setChatReply] = useState<string | null>(null);

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pitchInput.trim()) return;
    await runSimulation(
      {
        pitch: pitchInput.trim(),
        monthly_budget_usd: Number(budgetInput),
        target_users: `${targetRegion} early adopters`,
        venture_type: pitchInput.toLowerCase().includes("hardware")
          ? "Hardware/IoT"
          : pitchInput.toLowerCase().includes("marketplace")
          ? "Marketplace"
          : "SaaS",
      },
      targetRegion
    );
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim() || !simulation) return;
    const res = await simulator.dialogue({
      simulation_id: simulation.simulation_id,
      question: chatQuestion.trim(),
      project_title: simulation.project_title,
      overall_readiness_score: dynamicReadiness,
    });
    setChatReply(res.reply);
    setChatQuestion("");
  };

  const hasAlert = simulation?.active_agents.some(
    (a) => a.verdict === "BLOCK" || a.verdict === "RISK"
  );
  const companionState: CompanionState = loading
    ? "thinking"
    : hasAlert
    ? "alert"
    : "presenting";

  const gtm = simulation?.active_agents.find((a) => a.id === "revenue_gtm");
  const sec = simulation?.active_agents.find((a) => a.id === "secops_ai");
  const cfo = simulation?.active_agents.find((a) => a.id === "budget_cfo");
  const infra = simulation?.active_agents.find((a) => a.id === "database_infra");
  const edge = simulation?.active_agents.find((a) => a.id === "user_edge");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div
            className="text-[11px] font-mono uppercase tracking-widest"
            style={{ color: "var(--accent-primary)" }}
          >
            Interactive War Room
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            {simulation?.project_title || "CEO Companion Console"}
          </h1>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_IDEAS.map((s) => (
              <button
                key={s.chip}
                type="button"
                onClick={() => {
                  setPitchInput(s.payload.pitch);
                  setBudgetInput(s.payload.monthly_budget_usd);
                  runSimulation(s.payload, s.region);
                }}
                className="px-3 py-1 text-xs rounded-full border"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                {s.chip}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5">
          <CeoCompanion3D state={companionState} theme={theme} />
        </div>
      </div>

      {/* Idea Persistence Form */}
      <form onSubmit={handleSimulate} className="theme-card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-7">
            <label className="block text-[10px] font-mono uppercase mb-1" style={{ color: "var(--text-muted)" }}>
              Startup Pitch (Persists Across All Routes)
            </label>
            <input
              type="text"
              required
              minLength={10}
              value={pitchInput}
              onChange={(e) => setPitchInput(e.target.value)}
              className="w-full text-xs sm:text-sm rounded-xl border px-3 py-2.5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-mono uppercase mb-1" style={{ color: "var(--text-muted)" }}>
              Budget ($/mo)
            </label>
            <input
              type="number"
              min={0}
              value={budgetInput}
              onChange={(e) => setBudgetInput(Number(e.target.value))}
              className="w-full text-xs font-mono tabular-nums rounded-xl border px-3 py-2.5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-contrast)",
              }}
            >
              {loading ? "Simulating..." : "Update Simulation"}
            </button>
          </div>
        </div>
      </form>

      {/* 5 Compact Visual Cards */}
      {simulation && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="theme-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                Real Scope
              </span>
              <span className="font-mono text-[11px] tabular-nums">
                {dynamicReadiness.toFixed(1)}/100
              </span>
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
              {simulation.project_title} — focus on single-tenant MVP wedge first.
            </p>
          </div>

          <div className="theme-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                Target Market (ICP)
              </span>
              <VerdictBadge verdict={gtm?.verdict || "PASS"} />
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
              {gtm?.memo}
            </p>
          </div>

          <div className="theme-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" style={{ color: "#8F1D24" }} />
                Flaws &amp; Blind Spots
              </span>
              <VerdictBadge verdict={sec?.verdict === "BLOCK" || cfo?.verdict === "BLOCK" ? "BLOCK" : "RISK"} />
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
              {sec?.blind_spots[0] || cfo?.blind_spots[0]}
            </p>
          </div>

          <div className="theme-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                Strengths
              </span>
              <VerdictBadge verdict={infra?.verdict || "PASS"} />
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
              {infra?.memo}
            </p>
          </div>

          <div className="theme-card p-4 space-y-1.5 md:col-span-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                Next Build Areas
              </span>
              <VerdictBadge verdict={edge?.verdict || "RISK"} />
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
              {edge?.recommended_fix}
            </p>
          </div>
        </div>
      )}

      {/* Conversational Follow-up with CEO */}
      <div className="theme-card p-4 space-y-3">
        {chatReply && (
          <div className="p-3 rounded-xl border text-xs leading-relaxed" style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-hairline)" }}>
            <strong style={{ color: "var(--accent-primary)" }}>CEO Companion: </strong>
            {chatReply}
          </div>
        )}
        <form onSubmit={handleFollowUp} className="flex gap-2">
          <input
            type="text"
            value={chatQuestion}
            onChange={(e) => setChatQuestion(e.target.value)}
            placeholder="Ask the CEO Companion about burn, security blocks, or launch readiness..."
            className="flex-1 text-xs rounded-xl border px-3 py-2.5"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-contrast)",
            }}
          >
            <Send className="w-3.5 h-3.5" />
            Ask
          </button>
          <Link
            href="/journey"
            className="hidden sm:inline-flex items-center gap-1 px-4 py-2.5 text-xs font-medium rounded-xl border"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <Compass className="w-3.5 h-3.5" />
            2–10Y
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </form>
      </div>
    </div>
  );
}
