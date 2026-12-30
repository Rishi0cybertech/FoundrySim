"use client";

import React from "react";
import { Check, Moon, RotateCcw, Settings, Shield, Sun } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import type { StrictnessMode } from "@/lib/simulator";
import type { ThemeName } from "@/lib/types";

const THEMES: Array<{
  id: ThemeName;
  name: string;
  desc: string;
  icon: typeof Moon;
  swatches: string[];
}> = [
  {
    id: "desert",
    name: "Desert (Default)",
    desc: "Warm Alabaster canvas (#F4EFE6), crisp warm-white cards (#FCF9F3), Espresso ink (#231F1A), Terracotta-Ochre (#B4532A) & Muted Brass (#C59B37).",
    icon: Sun,
    swatches: ["#F4EFE6", "#FCF9F3", "#B4532A", "#C59B37"],
  },
  {
    id: "sky-night",
    name: "Sky Night",
    desc: "Deep Twilight Navy (#0B1324), elevated slate cards (#131F38), crisp ivory text (#EEF2F7), Muted Starlight Gold (#D6B25E).",
    icon: Moon,
    swatches: ["#0B1324", "#131F38", "#D6B25E", "#EEF2F7"],
  },
];

const STRICTNESS_MODES: Array<{
  id: StrictnessMode;
  title: string;
  desc: string;
}> = [
  {
    id: "balanced",
    title: "Balanced Advisor",
    desc: "Standard pre-seed guardrails for solo founders shipping an MVP.",
  },
  {
    id: "brutal",
    title: "Brutal Investor",
    desc: "Tighter burn thresholds, strict AI/PII blocks, and institutional diligence scoring.",
  },
];

export default function SettingsPage() {
  const {
    theme,
    setTheme,
    strictness,
    setStrictness,
    resetSampleData,
    runSimulation,
    activePitch,
    activeBudget,
    targetRegion,
  } = useSimulation();

  const handleStrictness = async (mode: StrictnessMode) => {
    setStrictness(mode);
    await runSimulation(
      {
        pitch: activePitch,
        monthly_budget_usd: activeBudget,
        target_users: `${targetRegion} early adopters`,
        venture_type: "SaaS",
      },
      targetRegion
    );
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div
          className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
          style={{ color: "var(--accent-primary)" }}
        >
          <Settings className="w-3.5 h-3.5" />
          Workspace Preferences
        </div>
        <h1 className="font-serif-display text-3xl font-semibold mt-1">
          Settings
        </h1>
      </div>

      {/* Theme Switcher */}
      <section className="space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Dual Theme Engine
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {THEMES.map((t) => {
            const Icon = t.icon;
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className="theme-card p-5 text-left space-y-3"
                style={
                  active
                    ? { borderColor: "var(--accent-primary)", borderWidth: "2px" }
                    : undefined
                }
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: "var(--accent-primary)" }} />
                    <span className="font-serif-display text-xl font-semibold">
                      {t.name}
                    </span>
                  </div>
                  {active && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full"
                      style={{
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-contrast)",
                      }}
                    >
                      <Check className="w-3 h-3" />
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {t.desc}
                </p>
                <div className="flex items-center gap-2">
                  {t.swatches.map((hex) => (
                    <div
                      key={hex}
                      className="w-6 h-6 rounded-md border"
                      style={{
                        backgroundColor: hex,
                        borderColor: "var(--border-hairline)",
                      }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Simulation Strictness Toggle */}
      <section className="space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
          <Shield className="w-3.5 h-3.5" />
          Simulation Strictness
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STRICTNESS_MODES.map((m) => {
            const active = strictness === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleStrictness(m.id)}
                className="theme-card p-4 text-left space-y-1.5"
                style={
                  active
                    ? { borderColor: "var(--accent-primary)", borderWidth: "2px" }
                    : undefined
                }
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{m.title}</span>
                  {active && (
                    <span className="text-[10px] font-mono" style={{ color: "var(--accent-primary)" }}>
                      SELECTED
                    </span>
                  )}
                </div>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sample Data Reset */}
      <section className="theme-card p-5 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">Reset Sample Data</div>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Restore default SaaS preset and clear resolved audit checkboxes.
          </p>
        </div>
        <button
          type="button"
          onClick={resetSampleData}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border shrink-0"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Data
        </button>
      </section>
    </div>
  );
}
