"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Check, CheckCircle2, XCircle } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import { SAMPLE_IDEAS } from "@/lib/simulator";

const CeoCompanion3D = dynamic(
  () => import("@/components/CeoCompanion3D").then((m) => m.CeoCompanion3D),
  { ssr: false }
);

const STEPS = [
  {
    num: "01",
    title: "Pitch to CEO Companion",
    desc: "Share your product wedge, monthly burn ceiling, and target market in one sentence.",
  },
  {
    num: "02",
    title: "7 Specialists Debate",
    desc: "Legal, Infra, SecOps, CFO, Yearly Ops, GTM, and Edge-Case agents audit every blind spot.",
  },
  {
    num: "03",
    title: "Get Your 90-Day Reality Check",
    desc: "Leave with explicit kill-switch triggers, 2–10Y runway curves, and prioritized fixes.",
  },
];

const PRICING_TIERS = [
  {
    name: "Founder Pro",
    price: "$0",
    cadence: "Solo Workspace",
    features: [
      "Unlimited 7-Domain Reality Checks",
      "2–10Y Journey & 20Y Market Analytics",
      "JSON & Print Boardroom Export",
    ],
    cta: "Launch War Room",
    featured: false,
  },
  {
    name: "Incubator / E-Cell",
    price: "$79",
    cadence: "per cohort / mo",
    features: [
      "Brutal Investor Strictness Mode",
      "Cohort-Wide Readiness Benchmarks",
      "Custom CFO & Compliance Kill-Switches",
    ],
    cta: "Launch War Room",
    featured: true,
  },
  {
    name: "Investor Audit",
    price: "$249",
    cadence: "per fund / mo",
    features: [
      "Pre-Seed Technical & Burn Diligence",
      "20-Year Sector Regime Stress-Tests",
      "Dedicated FastAPI & Postgres Deployment",
    ],
    cta: "Open 7-Point Audit",
    featured: false,
  },
];

export default function FlagshipLandingPage() {
  const router = useRouter();
  const { simulation, journey, runSimulation, loading, theme } =
    useSimulation();

  const [pitch, setPitch] = useState(SAMPLE_IDEAS[0].payload.pitch);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [activeDomainIdx, setActiveDomainIdx] = useState(0);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const companionY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const applyPreset = (idx: number) => {
    setSelectedPresetIdx(idx);
    setPitch(SAMPLE_IDEAS[idx].payload.pitch);
  };

  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const preset = SAMPLE_IDEAS[selectedPresetIdx];
    const res = await runSimulation(
      {
        ...preset.payload,
        pitch: pitch.trim() || preset.payload.pitch,
      },
      preset.region
    );
    if (res) router.push("/war-room");
  };

  const agents = simulation?.active_agents || [];
  const activeAgent = agents[activeDomainIdx] ?? agents[0];
  const previewChartData = (journey?.stage_gates || []).map((g) => ({
    label: `Y${g.year}`,
    revenue: g.monthly_revenue_usd,
    burn: g.monthly_burn_usd,
  }));

  return (
    <div>
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              FoundrySim · by Team Paradox
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.06]">
              Stress-test your startup before you burn six months.
            </h1>

            <p
              className="text-sm sm:text-base max-w-xl leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Convene 7 adversarial specialist advisors to catch legal, infra,
              security, and burn-rate blind spots in seconds.
            </p>

            {/* 3 Instant Preset Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_IDEAS.map((s, idx) => (
                <button
                  key={s.chip}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors"
                  style={
                    selectedPresetIdx === idx
                      ? {
                          backgroundColor: "var(--accent-primary)",
                          color: "var(--accent-contrast)",
                          borderColor: "var(--accent-primary)",
                        }
                      : {
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border-hairline)",
                          color: "var(--text-ink)",
                        }
                  }
                >
                  {s.chip}
                </button>
              ))}
            </div>

            {/* Inline Pitch Box + Primary CTA */}
            <form onSubmit={handleHeroSubmit} className="space-y-3 max-w-xl">
              <textarea
                rows={2}
                required
                minLength={10}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Describe your startup idea..."
                className="w-full text-sm rounded-2xl border p-4 focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                  color: "var(--text-ink)",
                }}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold rounded-full transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-contrast)",
                  }}
                >
                  {loading ? "Simulating..." : "Launch War Room"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/audit"
                  className="px-5 py-3 text-xs font-medium rounded-full border"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  Explore 7-Point Audit
                </Link>
              </div>
            </form>
          </motion.div>

          {/* Matte 3D CEO Companion with Smooth Hero Parallax */}
          <motion.div
            style={{ y: companionY }}
            className="lg:col-span-5"
          >
            <div className="theme-card p-3 space-y-2.5">
              <CeoCompanion3D
                state={loading ? "thinking" : "presenting"}
                theme={theme}
              />
              <div
                className="px-2 pb-1 flex items-center justify-between text-[11px] font-mono"
                style={{ color: "var(--text-muted)" }}
              >
                <span>CEO Companion · Ready</span>
                <span style={{ color: "var(--accent-primary)" }}>
                  7 Specialists Armed
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SCROLL BAND 1 — THE ECHO CHAMBER PROBLEM */}
      <section
        className="border-t py-16 md:py-20"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              Why Founders Fail Quietly
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
              Break out of the AI echo chamber.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              className="p-6 rounded-2xl border space-y-3"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                <XCircle className="w-4 h-4" style={{ color: "#8F1D24" }} />
                Yes-Man AI Chatbot
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                &ldquo;Great idea! Here is a 10-page generic business plan with zero mention of HIPAA liability, API token loops, or your 4-month runway cliff.&rdquo;
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ delay: 0.08 }}
              className="p-6 rounded-2xl border space-y-3"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--accent-secondary)",
              }}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2
                  className="w-4 h-4"
                  style={{ color: "var(--accent-primary)" }}
                />
                FoundrySim Adversarial Boardroom
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                7 deterministic specialists issue hard PASS / RISK / BLOCK verdicts, surface exact kill-switch thresholds, and stress-test your 2–10Y trajectory.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SCROLL BAND 2 — INTERACTIVE 3-STEP STORY */}
      <section
        id="how-it-works"
        className="border-t py-16 md:py-20"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              How It Works
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
              Three steps from pitch to reality check.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((st, idx) => (
              <motion.div
                key={st.num}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ delay: idx * 0.08 }}
                className="theme-card theme-card-hover p-6 space-y-3"
              >
                <span
                  className="font-mono text-xs font-semibold tabular-nums"
                  style={{ color: "var(--accent-primary)" }}
                >
                  {st.num}
                </span>
                <h3 className="font-serif-display text-2xl font-semibold">
                  {st.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {st.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SCROLL BAND 3 — INTERACTIVE 7-DOMAIN PREVIEW */}
      <section
        className="border-t py-16 md:py-20"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div
                className="text-[11px] font-mono uppercase tracking-widest"
                style={{ color: "var(--accent-primary)" }}
              >
                7-Domain Reality Check
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
                Every solo-founder blind spot, audited.
              </h2>
            </div>
            <Link
              href="/audit"
              className="text-xs font-semibold"
              style={{ color: "var(--accent-primary)" }}
            >
              Open Full Audit Matrix →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {agents.map((ag, idx) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setActiveDomainIdx(idx)}
                className="px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors"
                style={
                  activeDomainIdx === idx
                    ? {
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-contrast)",
                        borderColor: "var(--accent-primary)",
                      }
                    : {
                        backgroundColor: "var(--bg-canvas)",
                        borderColor: "var(--border-hairline)",
                      }
                }
              >
                {ag.role}
              </button>
            ))}
          </div>

          {activeAgent && (
            <div
              className="p-6 rounded-2xl border grid grid-cols-1 md:grid-cols-12 gap-6"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="md:col-span-6 space-y-2.5">
                <div className="flex items-center gap-3">
                  <h3 className="font-serif-display text-2xl font-semibold">
                    {activeAgent.role}
                  </h3>
                  <VerdictBadge verdict={activeAgent.verdict} />
                </div>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {activeAgent.memo}
                </p>
              </div>
              <div className="md:col-span-6 space-y-2 text-xs">
                <div className="font-mono uppercase text-[10px]" style={{ color: "var(--accent-primary)" }}>
                  One-Line Fix
                </div>
                <p className="font-medium">{activeAgent.recommended_fix}</p>
                <div className="pt-1 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Kill-Switch: {activeAgent.kill_switch_condition}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SCROLL BAND 4 — 20Y MARKET & 2–10Y JOURNEY PREVIEW */}
      <section
        className="border-t py-16 md:py-20"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              Long-Horizon Modeling
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
              20-Year macro baselines meet 2–10Y burn curves.
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Scrub year-by-year stage gates, hiring bottlenecks, and risk-adjusted TAM without spreadsheet guesswork.
            </p>
            <div className="flex gap-3 pt-1">
              <Link
                href="/journey"
                className="px-4 py-2 text-xs font-semibold rounded-full"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-contrast)",
                }}
              >
                Open Journey Simulator
              </Link>
              <Link
                href="/analytics"
                className="px-4 py-2 text-xs font-medium rounded-full border"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                20Y Market Analytics
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 theme-card p-5">
            <div className="text-xs font-mono mb-3" style={{ color: "var(--text-muted)" }}>
              5-Year Projected Burn vs. Revenue ($/mo)
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={previewChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border-hairline)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#2F6F4E" fill="#2F6F4E" fillOpacity={0.18} strokeWidth={2} />
                  <Area type="monotone" dataKey="burn" name="Burn ($)" stroke="#B4532A" fill="#B4532A" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL BAND 5 — PRICING & FINAL CTA */}
      <section
        id="pricing"
        className="border-t py-16 md:py-20"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div
              className="text-[11px] font-mono uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              Plans
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
              Built for solo founders, incubators, and funds.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className="p-6 rounded-2xl border flex flex-col justify-between gap-6"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: tier.featured
                    ? "var(--accent-primary)"
                    : "var(--border-hairline)",
                }}
              >
                <div className="space-y-4">
                  <h3 className="font-serif-display text-2xl font-semibold">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {tier.cadence}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs pt-2 border-t" style={{ borderColor: "var(--border-hairline)", color: "var(--text-muted)" }}>
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--accent-primary)" }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={tier.name === "Investor Audit" ? "/audit" : "/war-room"}
                  className="w-full text-center py-2.5 px-4 text-xs font-semibold rounded-full"
                  style={
                    tier.featured
                      ? {
                          backgroundColor: "var(--accent-primary)",
                          color: "var(--accent-contrast)",
                        }
                      : {
                          backgroundColor: "var(--bg-card)",
                          border: "1px solid var(--border-hairline)",
                        }
                  }
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
