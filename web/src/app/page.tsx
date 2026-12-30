"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  ClipboardCheck,
  Compass,
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import { SAMPLE_IDEAS } from "@/lib/simulator";

const CeoCompanion3D = dynamic(
  () => import("@/components/CeoCompanion3D").then((m) => m.CeoCompanion3D),
  { ssr: false }
);

const FAQS = [
  {
    q: "How does FoundrySim avoid generic 'Yes-Man' AI advice?",
    a: "Every pitch is evaluated by 7 deterministic specialist agents—Legal, Infra, SecOps, CFO, Yearly Ops, GTM, and Edge-Case—each enforcing hard PASS, RISK, and BLOCK guardrails with explicit kill-switch conditions.",
  },
  {
    q: "Does it work offline or without external LLM API keys?",
    a: "Yes. Both the FastAPI backend and the built-in client simulator ship with deterministic rule engines and a 20-year historical macro dataset so every simulation, chart, and audit works instantaneously offline.",
  },
  {
    q: "How is the 0–100 Readiness Score calculated?",
    a: "It starts at 88 and deducts weighted penalties for active BLOCK and RISK verdicts. In /audit, checking 'Mark Resolved' on any domain dynamically recalculates your readiness in real time.",
  },
  {
    q: "Can I switch between Desert and Sky Night themes?",
    a: "Yes—use the Sun/Moon toggle in the top bar or visit /settings. Your preference persists automatically in localStorage.",
  },
];

export default function SaasFlagshipLandingPage() {
  const router = useRouter();
  const {
    simulation,
    journey,
    runSimulation,
    loading,
    theme,
    dynamicReadiness,
  } = useSimulation();

  const [pitch, setPitch] = useState(SAMPLE_IDEAS[0].payload.pitch);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [previewTab, setPreviewTab] = useState<
    "companion" | "audit" | "journey"
  >("companion");
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
  const chartData = (journey?.stage_gates || []).map((g) => ({
    label: `Y${g.year}`,
    revenue: g.monthly_revenue_usd,
    burn: g.monthly_burn_usd,
  }));

  const tiers = [
    {
      name: "Founder Pro",
      price: "$0",
      cadence: "forever",
      desc: "Everything a solo founder needs to validate a wedge before building.",
      features: [
        "Unlimited 7-Domain Reality Checks",
        "2–10Y Journey & 20Y Market Analytics",
        "JSON & Print Boardroom Export",
      ],
      cta: "Launch War Room",
      href: "/war-room",
      featured: false,
    },
    {
      name: "Incubator / E-Cell",
      price: annualBilling ? "$63" : "$79",
      cadence: "/ month",
      desc: "For university E-Cells, accelerators, and venture studios.",
      features: [
        "Brutal Investor Strictness Mode",
        "Cohort-Wide Readiness Benchmarks",
        "Custom CFO & Compliance Kill-Switches",
      ],
      cta: "Launch War Room",
      href: "/war-room",
      featured: true,
    },
    {
      name: "Investor Audit",
      price: annualBilling ? "$199" : "$249",
      cadence: "/ month",
      desc: "Pre-seed technical, security, and unit-economics diligence.",
      features: [
        "20-Year Sector Regime Stress-Tests",
        "Dedicated FastAPI & Postgres Deployment",
        "Unlimited Portfolio Exports",
      ],
      cta: "Open 7-Point Audit",
      href: "/audit",
      featured: false,
    },
  ];

  return (
    <div>
      {/* 1. CENTERED SAAS HERO */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-10 text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-mono uppercase tracking-wider"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--border-hairline)",
            color: "var(--accent-primary)",
          }}
        >
          <Sparkles className="w-3 h-3" />
          FoundrySim v2 · by Team Paradox
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif-display text-4xl sm:text-6xl font-semibold leading-[1.05] max-w-3xl mx-auto"
        >
          Validate Faster. Scale Smarter.
        </motion.h1>

        <p
          className="text-sm sm:text-base max-w-2xl mx-auto leading-relaxed"
          style={{ color: "var(--text-muted)" }}
        >
          Stress-test your startup idea with 7 adversarial specialist agents,
          2–10 year burn simulations, and 20-year market baselines—before you
          burn six months.
        </p>

        {/* Inline Pitch Intake Bar + Preset Chips */}
        <form
          onSubmit={handleHeroSubmit}
          className="max-w-2xl mx-auto space-y-3 pt-2"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SAMPLE_IDEAS.map((s, idx) => (
              <button
                key={s.chip}
                type="button"
                onClick={() => applyPreset(idx)}
                className="px-3.5 py-1 text-xs font-medium rounded-full border transition-colors"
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
                      }
                }
              >
                {s.chip}
              </button>
            ))}
          </div>

          <div
            className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl border"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <input
              type="text"
              required
              minLength={10}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Describe your startup idea, budget, and target users..."
              className="flex-1 text-xs sm:text-sm bg-transparent px-3 py-2 focus:outline-none"
              style={{ color: "var(--text-ink)" }}
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl shrink-0 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-contrast)",
              }}
            >
              {loading ? "Simulating..." : "Launch War Room"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </section>

      {/* 2. FRAMED INTERACTIVE PRODUCT PREVIEW WINDOW */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="theme-card overflow-hidden"
        >
          {/* Browser / Studio Window Chrome */}
          <div
            className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ backgroundColor: "var(--text-muted)" }} />
              <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ backgroundColor: "var(--text-muted)" }} />
              <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ backgroundColor: "var(--text-muted)" }} />
              <span className="ml-2 text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                foundrysim.app/war-room
              </span>
            </div>

            {/* Interactive Preview Tabs */}
            <div className="flex items-center gap-1">
              {[
                { id: "companion", label: "3D CEO Companion" },
                { id: "audit", label: "7-Point Audit" },
                { id: "journey", label: "2–10Y Journey" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setPreviewTab(tab.id as "companion" | "audit" | "journey")
                  }
                  className="px-3 py-1 rounded-full text-[11px] font-medium transition-colors"
                  style={
                    previewTab === tab.id
                      ? {
                          backgroundColor: "var(--accent-primary)",
                          color: "var(--accent-contrast)",
                        }
                      : { color: "var(--text-muted)" }
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-[11px] font-mono tabular-nums" style={{ color: "var(--accent-primary)" }}>
              Readiness: {dynamicReadiness.toFixed(1)}/100
            </div>
          </div>

          {/* Interactive Tab Body */}
          <div className="p-5 sm:p-6">
            {previewTab === "companion" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5">
                  <CeoCompanion3D
                    state={loading ? "thinking" : "presenting"}
                    theme={theme}
                  />
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {agents.slice(0, 4).map((ag) => (
                    <div
                      key={ag.id}
                      className="p-4 rounded-xl border space-y-1.5"
                      style={{
                        backgroundColor: "var(--bg-canvas)",
                        borderColor: "var(--border-hairline)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{ag.role}</span>
                        <VerdictBadge verdict={ag.verdict} />
                      </div>
                      <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                        {ag.memo}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previewTab === "audit" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {agents.map((ag) => (
                  <div
                    key={ag.id}
                    className="p-4 rounded-xl border space-y-1.5"
                    style={{
                      backgroundColor: "var(--bg-canvas)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{ag.role}</span>
                      <VerdictBadge verdict={ag.verdict} />
                    </div>
                    <p className="text-[11px] line-clamp-2" style={{ color: "var(--text-muted)" }}>
                      {ag.recommended_fix}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {previewTab === "journey" && (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-hairline)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="revenue" name="Revenue ($/mo)" stroke="#2F6F4E" fill="#2F6F4E" fillOpacity={0.18} strokeWidth={2} />
                    <Area type="monotone" dataKey="burn" name="Burn ($/mo)" stroke="#B4532A" fill="#B4532A" fillOpacity={0.14} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* 3. SOCIAL PROOF / BUILT FOR STRIP */}
      <section
        className="border-y py-8"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Designed for Founders &amp; Cohorts
          </span>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-mono uppercase tracking-wider opacity-75">
            <span>Pre-Seed Studios</span>
            <span>University E-Cells</span>
            <span>Solo Builders</span>
            <span>Angel Syndicates</span>
          </div>
        </div>
      </section>

      {/* 4. BENTO FEATURE GRID */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
            Platform Architecture
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            Everything you need to kill blind spots early.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            className="theme-card theme-card-hover p-6 md:col-span-2 space-y-3"
          >
            <Bot className="w-5 h-5" style={{ color: "var(--accent-primary)" }} />
            <h3 className="font-serif-display text-2xl font-semibold">
              7-Specialist Adversarial Council
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Instead of a single yes-man prompt, Legal, Infra, SecOps, CFO, Yearly Ops, GTM, and Edge-Case agents issue independent verdicts with kill-switch triggers.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ delay: 0.06 }}
            className="theme-card theme-card-hover p-6 space-y-3"
          >
            <ShieldCheck className="w-5 h-5" style={{ color: "var(--accent-primary)" }} />
            <h3 className="font-serif-display text-2xl font-semibold">
              Dynamic Readiness
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Check off resolved risks in the 7-Point Audit to watch your 0–100 Readiness Score update live.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            className="theme-card theme-card-hover p-6 space-y-3"
          >
            <Compass className="w-5 h-5" style={{ color: "var(--accent-primary)" }} />
            <h3 className="font-serif-display text-2xl font-semibold">
              2–10Y Journey Scrubber
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Model hiring bottlenecks, user reaction shifts, and burn vs. revenue curves across your chosen horizon.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ delay: 0.06 }}
            className="theme-card theme-card-hover p-6 md:col-span-2 space-y-3"
          >
            <LineChart className="w-5 h-5" style={{ color: "var(--accent-primary)" }} />
            <h3 className="font-serif-display text-2xl font-semibold">
              20-Year Historical Macro Analytics
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Ground forward projections against 20 years (2006–2025) of empirical market regimes, separating historical data from simulated forecasts.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 5. PRICING WITH MONTHLY / ANNUAL TOGGLE */}
      <section
        id="pricing"
        className="border-t py-16 md:py-20"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
                Pricing
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold">
                Simple, transparent plans.
              </h2>
            </div>

            <div
              className="inline-flex items-center p-1 rounded-full border text-xs font-medium"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className="px-3.5 py-1 rounded-full transition-colors"
                style={
                  !annualBilling
                    ? {
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-contrast)",
                      }
                    : { color: "var(--text-muted)" }
                }
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className="px-3.5 py-1 rounded-full transition-colors"
                style={
                  annualBilling
                    ? {
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-contrast)",
                      }
                    : { color: "var(--text-muted)" }
                }
              >
                Annual (-20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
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
                <div className="space-y-3">
                  <h3 className="font-serif-display text-2xl font-semibold">
                    {tier.name}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {tier.desc}
                  </p>
                  <div className="flex items-baseline gap-1.5 pt-2">
                    <span className="font-mono text-3xl font-bold tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {tier.cadence}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs pt-3 border-t" style={{ borderColor: "var(--border-hairline)", color: "var(--text-muted)" }}>
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--accent-primary)" }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={tier.href}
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

      {/* 6. FAQ ACCORDION & FINAL CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 md:py-20 space-y-10">
        <div className="text-center space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
            FAQ
          </div>
          <h2 className="font-serif-display text-3xl font-semibold">
            Common questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="theme-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-xs sm:text-sm font-semibold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    className="px-5 pb-4 text-xs leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="theme-card p-8 text-center space-y-4">
          <h3 className="font-serif-display text-3xl font-semibold">
            Ready to stress-test your venture?
          </h3>
          <p className="text-xs sm:text-sm max-w-lg mx-auto" style={{ color: "var(--text-muted)" }}>
            Open the War Room to run a live 7-specialist simulation and 2–10Y trajectory check.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/war-room"
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold rounded-full"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-contrast)",
              }}
            >
              Launch War Room
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/audit"
              className="inline-flex items-center gap-1.5 px-5 py-3 text-xs font-medium rounded-full border"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              7-Point Audit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
