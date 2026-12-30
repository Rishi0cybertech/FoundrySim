"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { ArchitecturalPedestal } from "@/components/ArchitecturalPedestal";
import { VerdictBadge } from "@/components/VerdictBadge";
import { VENTURE_PRESETS } from "@/lib/api";

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Submit Venture Brief",
    body: "Enter your product thesis, monthly burn ceiling, and target customer segment in plain English.",
  },
  {
    num: "02",
    title: "7 Specialists Audit",
    body: "Legal, Infra, SecOps, CFO, Yearly Ops, GTM, and Edge-Case agents run deterministic blind-spot checks.",
  },
  {
    num: "03",
    title: "Adversarial Synthesis",
    body: "The Head Agent resolves conflicts between growth velocity, burn limits, and security guardrails.",
  },
  {
    num: "04",
    title: "90-Day Execution Gate",
    body: "Inspect kill-switch thresholds and stress-test Day-30 burn shocks and Day-60 launch surges.",
  },
];

const TIERS = [
  {
    name: "Solo Founder",
    price: "$0",
    cadence: "Local / Offline",
    features: [
      "7-Domain Deterministic Audit",
      "Instant SaaS, Hardware & Marketplace Presets",
      "Day-1 to Day-90 Burn & Runway Scrubber",
    ],
    cta: "Start Free Audit",
    featured: false,
  },
  {
    name: "Advisory Studio",
    price: "$49",
    cadence: "per month",
    features: [
      "Unlimited War Room Simulations",
      "CEO Conversational Stress-Testing",
      "Exportable Boardroom Audit Memorandums",
    ],
    cta: "Launch War Room",
    featured: true,
  },
  {
    name: "Institutional",
    price: "$199",
    cadence: "per cohort",
    features: [
      "Accelerator & Venture Studio Workspaces",
      "Custom CFO & Compliance Kill-Switch Rules",
      "Dedicated SQLite / Postgres Persistence",
    ],
    cta: "Open Console",
    featured: false,
  },
];

export default function FlagshipLandingPage() {
  const router = useRouter();
  const { simulation, runSimulation, loading } = useSimulation();

  const [pitch, setPitch] = useState(VENTURE_PRESETS[0].payload.pitch);
  const [budget, setBudget] = useState(
    VENTURE_PRESETS[0].payload.monthly_budget_usd
  );
  const [targetUsers, setTargetUsers] = useState(
    VENTURE_PRESETS[0].payload.target_users
  );
  const [ventureType, setVentureType] = useState(
    VENTURE_PRESETS[0].payload.venture_type
  );
  const [activeDomainIdx, setActiveDomainIdx] = useState(0);

  const applyPreset = (idx: number) => {
    const p = VENTURE_PRESETS[idx].payload;
    setPitch(p.pitch);
    setBudget(p.monthly_budget_usd);
    setTargetUsers(p.target_users);
    setVentureType(p.venture_type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await runSimulation({
      pitch,
      monthly_budget_usd: Number(budget),
      target_users: targetUsers,
      venture_type: ventureType,
    });
    if (res) {
      router.push("/war-room");
    }
  };

  const agents = simulation?.active_agents || [];
  const previewAgent = agents[activeDomainIdx] ?? agents[0];

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. Editorial Split Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Headline + Inline Pitch Intake */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#524E48]">
              <span className="w-2 h-2 rounded-full bg-[#C99A2E]" />
              Executive Venture Reality Check
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#141414] leading-[1.08]">
              Audit your startup like an institutional advisory board.
            </h1>

            <p className="text-sm sm:text-base text-[#524E48] leading-relaxed max-w-xl">
              Simulate 7 specialist advisors in real time to surface legal,
              infrastructure, security, and burn-rate blind spots before you ship.
            </p>

            {/* Sample Venture Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#524E48] mr-1">
                Presets:
              </span>
              {VENTURE_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className={`px-3 py-1 text-xs font-medium rounded-[4px] border transition-colors ${
                    ventureType === preset.payload.venture_type
                      ? "bg-[#141414] text-white border-[#C99A2E]"
                      : "bg-[#F5F2EB] text-[#141414] border-[#E6E0D4] hover:border-[#C99A2E]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Inline Pitch Intake */}
            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Describe your startup idea, budget, and target users..."
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                className="w-full text-sm bg-[#FFFFFF] border border-[#E6E0D4] rounded-[6px] p-3.5 text-[#141414] placeholder:text-[#524E48]/70 focus:outline-none focus:border-[#8F1D24]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#524E48] mb-1">
                    Budget ($/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full text-xs font-mono tabular-nums bg-[#F5F2EB] border border-[#E6E0D4] rounded-[4px] px-3 py-2 text-[#141414]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#524E48] mb-1">
                    Target Users
                  </label>
                  <input
                    type="text"
                    required
                    value={targetUsers}
                    onChange={(e) => setTargetUsers(e.target.value)}
                    className="w-full text-xs bg-[#F5F2EB] border border-[#E6E0D4] rounded-[4px] px-3 py-2 text-[#141414]"
                  />
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium uppercase tracking-wider rounded-[4px] bg-[#8F1D24] text-white hover:bg-[#73161C] disabled:opacity-60 transition-colors"
                >
                  {loading ? "Simulating Council..." : "Launch War Room"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/audit"
                  className="px-4 py-3 text-xs font-medium text-[#141414] border border-[#E6E0D4] rounded-[4px] hover:border-[#C99A2E] transition-colors"
                >
                  View 7-Point Audit
                </Link>
              </div>
            </form>
          </motion.div>

          {/* Right Column: Museum-Grade Matte Architectural Pedestal */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <ArchitecturalPedestal
              agents={agents}
              readinessScore={simulation?.overall_readiness_score ?? 76.5}
              projectTitle={simulation?.project_title ?? "Venture Simulation"}
              onSelectAgent={() => router.push("/war-room")}
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Band 1: How the Head Agent + 7 Specialists Work */}
      <section className="border-t border-[#E6E0D4] bg-[#F5F2EB] py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
              Methodology
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#141414]">
              How the Head Agent &amp; 7 Specialists operate.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="luxury-card p-6 flex flex-col gap-3 border-t-2 border-t-[#C99A2E]"
              >
                <span className="font-mono text-xs font-semibold text-[#C99A2E] tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-serif-display text-xl font-semibold text-[#141414]">
                  {step.title}
                </h3>
                <p className="text-xs text-[#524E48] leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Band 2: Interactive 7-Domain Blind-Spot Preview */}
      <section className="border-t border-[#E6E0D4] bg-[#FFFFFF] py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
                7-Domain Reality Check
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#141414]">
                Inspect every solo-founder blind spot.
              </h2>
            </div>
            <Link
              href="/audit"
              className="text-xs font-medium text-[#8F1D24] hover:underline"
            >
              Open Full Audit Matrix →
            </Link>
          </div>

          {/* 7 Domain Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#E6E0D4] pb-4">
            {agents.map((ag, idx) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setActiveDomainIdx(idx)}
                className={`px-3.5 py-2 text-xs font-medium rounded-[4px] border transition-colors ${
                  activeDomainIdx === idx
                    ? "bg-[#8F1D24] text-white border-[#8F1D24]"
                    : "bg-[#F5F2EB] text-[#141414] border-[#E6E0D4] hover:border-[#C99A2E]"
                }`}
              >
                {ag.role}
              </button>
            ))}
          </div>

          {previewAgent && (
            <div className="luxury-panel p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
                  {previewAgent.domain}
                </div>
                <div className="flex items-center gap-3">
                  <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                    {previewAgent.role}
                  </h3>
                  <VerdictBadge verdict={previewAgent.verdict} />
                </div>
                <p className="text-sm text-[#524E48] leading-relaxed">
                  {previewAgent.memo}
                </p>
                <div className="pt-2 font-mono text-xs text-[#141414] tabular-nums">
                  Confidence: {(previewAgent.confidence * 100).toFixed(0)}%
                </div>
              </div>

              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-[4px] bg-[#F5F2EB] border border-[#E6E0D4] space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#524E48]">
                    Blind Spots Caught
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#141414]">
                    {previewAgent.blind_spots.map((b, i) => (
                      <li key={i}>• {b}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-[4px] bg-[#FFFFFF] border border-[#E6E0D4] border-l-2 border-l-[#8F1D24] space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#8F1D24]">
                    Kill-Switch &amp; Fix
                  </div>
                  <p className="text-xs text-[#141414]">
                    <strong>Trigger:</strong> {previewAgent.kill_switch_condition}
                  </p>
                  <p className="text-xs text-[#524E48]">
                    <strong>Fix:</strong> {previewAgent.recommended_fix}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Band 3: Transparent Tier Comparison & Final Callout */}
      <section
        id="pricing"
        className="border-t border-[#E6E0D4] bg-[#F5F2EB] py-16 md:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
              Advisory Tiers
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#141414]">
              Transparent institutional pricing.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`luxury-card p-6 flex flex-col justify-between gap-6 ${
                  tier.featured ? "border-[#C99A2E] border-t-2" : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#F5F2EB] border border-[#C99A2E] text-[#7A5910]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tabular-nums text-[#141414]">
                      {tier.price}
                    </span>
                    <span className="text-xs text-[#524E48]">
                      {tier.cadence}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#524E48] pt-2 border-t border-[#E6E0D4]">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#C99A2E] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/war-room"
                  className={`w-full text-center py-2.5 px-4 text-xs font-medium uppercase tracking-wider rounded-[4px] transition-colors ${
                    tier.featured
                      ? "bg-[#8F1D24] text-white hover:bg-[#73161C]"
                      : "bg-[#FFFFFF] text-[#141414] border border-[#E6E0D4] hover:border-[#C99A2E]"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Final Callout */}
          <div className="luxury-panel p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-[#8F1D24]">
            <div className="space-y-1.5">
              <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#141414]">
                Ready to convene your 7-specialist council?
              </h3>
              <p className="text-sm text-[#524E48]">
                Run a deterministic reality check in under 3 seconds with zero external API keys required.
              </p>
            </div>
            <Link
              href="/war-room"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-medium uppercase tracking-wider rounded-[4px] bg-[#8F1D24] text-white hover:bg-[#73161C] shrink-0 transition-colors"
            >
              Launch War Room
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
