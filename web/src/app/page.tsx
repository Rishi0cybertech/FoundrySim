"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Compass,
  Download,
  Send,
  Sparkles,
} from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import { SAMPLE_IDEAS } from "@/lib/api";

export default function FounderWelcomeChatPage() {
  const { simulation, runSimulation, loading, targetRegion, setTargetRegion } =
    useSimulation();

  const [pitch, setPitch] = useState(SAMPLE_IDEAS[0].payload.pitch);
  const [budget, setBudget] = useState(
    SAMPLE_IDEAS[0].payload.monthly_budget_usd
  );
  const [region, setRegion] = useState(targetRegion);

  const handleChip = async (idx: number) => {
    const sample = SAMPLE_IDEAS[idx];
    setPitch(sample.payload.pitch);
    setBudget(sample.payload.monthly_budget_usd);
    setRegion(sample.region);
    setTargetRegion(sample.region);
    await runSimulation(sample.payload, sample.region);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pitch.trim()) return;
    await runSimulation(
      {
        pitch: pitch.trim(),
        monthly_budget_usd: Number(budget),
        target_users: `${region} early adopters`,
        venture_type: pitch.toLowerCase().includes("hardware")
          ? "Hardware/IoT"
          : pitch.toLowerCase().includes("marketplace")
          ? "Marketplace"
          : "SaaS",
      },
      region
    );
  };

  const handleExportAudit = () => {
    if (!simulation) return;
    const lines = [
      `# FoundrySim Executive Audit — ${simulation.project_title}`,
      `Readiness Score: ${simulation.overall_readiness_score}/100`,
      `Summary: ${simulation.executive_summary}`,
      "",
      ...simulation.active_agents.map(
        (a) =>
          `## ${a.role} [${a.verdict}] (${Math.round(a.confidence * 100)}%)\n- Memo: ${a.memo}\n- Kill-Switch: ${a.kill_switch_condition}\n- Fix: ${a.recommended_fix}\n`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundrysim_audit.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const cfo = simulation?.active_agents.find((a) => a.id === "budget_cfo");
  const gtm = simulation?.active_agents.find((a) => a.id === "revenue_gtm");
  const sec = simulation?.active_agents.find((a) => a.id === "secops_ai");
  const edge = simulation?.active_agents.find((a) => a.id === "user_edge");

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Executive Welcome Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div
            className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-2"
            style={{ color: "var(--accent-primary)" }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            CEO Main Brain · Reality-Check Console
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold">
            Welcome, Founder
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
            Submit your venture thesis, monthly burn ceiling, and target region for an instant 7-specialist synthesis.
          </p>
        </div>

        {/* Instant Sample-Idea Chips */}
        <div className="flex flex-wrap gap-2">
          {SAMPLE_IDEAS.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => handleChip(idx)}
              className="px-3 py-1.5 text-xs font-medium rounded-[6px] border transition-colors"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-hairline)",
                color: "var(--text-ink)",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </motion.section>

      {/* Centerpiece Chat Input Window */}
      <section className="theme-card p-5 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={2}
            required
            minLength={10}
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            placeholder="Describe your startup idea, product wedge, and core user..."
            className="w-full text-sm rounded-[6px] border p-3 focus:outline-none"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-ink)",
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-4">
              <label
                className="block text-[10px] font-mono uppercase tracking-wider mb-1"
                style={{ color: "var(--text-muted)" }}
              >
                Monthly Budget ($)
              </label>
              <input
                type="number"
                min={0}
                required
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full text-xs font-mono tabular-nums rounded-[6px] border px-3 py-2"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              />
            </div>
            <div className="sm:col-span-5">
              <label
                className="block text-[10px] font-mono uppercase tracking-wider mb-1"
                style={{ color: "var(--text-muted)" }}
              >
                Target Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full text-xs rounded-[6px] border px-3 py-2"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <option value="North America">North America</option>
                <option value="India / APAC">India / APAC</option>
                <option value="Europe / UK">Europe / UK</option>
                <option value="Global Remote">Global Remote</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-[6px] disabled:opacity-60 transition-opacity"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-contrast)",
                }}
              >
                <Send className="w-3.5 h-3.5" />
                {loading ? "Simulating..." : "Run CEO"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Structured 4-Card Visual Response */}
      {simulation && (
        <motion.section
          key={simulation.project_title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1) Real Scope & Wedge */}
            <div className="theme-card theme-card-hover p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-mono uppercase tracking-wider"
                  style={{ color: "var(--accent-primary)" }}
                >
                  01 · Real Scope &amp; Wedge
                </span>
                <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-[4px] border" style={{ borderColor: "var(--border-hairline)" }}>
                  Score {simulation.overall_readiness_score.toFixed(1)}
                </span>
              </div>
              <p className="text-xs leading-relaxed line-clamp-2">
                {simulation.project_title} — lock single-tenant MVP wedge and cut 40% secondary scope on Day 1.
              </p>
            </div>

            {/* 2) Real Target Market */}
            <div className="theme-card theme-card-hover p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-mono uppercase tracking-wider"
                  style={{ color: "var(--accent-primary)" }}
                >
                  02 · Real Target Market (ICP)
                </span>
                <VerdictBadge verdict={gtm?.verdict || "PASS"} />
              </div>
              <p className="text-xs leading-relaxed line-clamp-2">
                {gtm?.memo || "Beachhead ICP in " + region + " with $99–$299/mo concierge pilot willingness to pay."}
              </p>
            </div>

            {/* 3) Existing Flaws & Blind Spots */}
            <div className="theme-card theme-card-hover p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-mono uppercase tracking-wider"
                  style={{ color: "var(--accent-primary)" }}
                >
                  03 · Existing Flaws &amp; Blind Spots
                </span>
                <div className="flex gap-1">
                  <VerdictBadge verdict={sec?.verdict || "RISK"} />
                  <VerdictBadge verdict={cfo?.verdict || "RISK"} />
                </div>
              </div>
              <p className="text-xs leading-relaxed line-clamp-2">
                {sec?.blind_spots[0] || cfo?.blind_spots[0]}
              </p>
            </div>

            {/* 4) Strengths & Untapped Build Areas */}
            <div className="theme-card theme-card-hover p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-mono uppercase tracking-wider"
                  style={{ color: "var(--accent-primary)" }}
                >
                  04 · Strengths &amp; Untapped Areas
                </span>
                <VerdictBadge verdict={edge?.verdict || "PASS"} />
              </div>
              <p className="text-xs leading-relaxed line-clamp-2">
                {edge?.recommended_fix || "Ship one-click sample presets and idempotency keys for rapid Day-1 activation."}
              </p>
            </div>
          </div>

          {/* Inline Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/journey"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[6px]"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-contrast)",
              }}
            >
              <Compass className="w-3.5 h-3.5" />
              Simulate 2–10Y Journey
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[6px] border"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <Bot className="w-3.5 h-3.5" />
              Open Agent Council
            </Link>
            <button
              type="button"
              onClick={handleExportAudit}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[6px] border"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Export Audit
            </button>
          </div>
        </motion.section>
      )}
    </div>
  );
}
