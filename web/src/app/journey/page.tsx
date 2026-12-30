"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Compass, ShieldAlert } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import type { HorizonYears } from "@/lib/types";

const HORIZONS: HorizonYears[] = [2, 3, 5, 7, 10];

export default function JourneySimulatorPage() {
  const { journey, horizonYears, runJourney } = useSimulation();
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!journey) {
    return (
      <div className="theme-card p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
        Loading Journey Simulator...
      </div>
    );
  }

  const gates = journey.stage_gates;
  const activeGate = gates[Math.min(selectedIdx, gates.length - 1)];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div
            className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
            style={{ color: "var(--accent-primary)" }}
          >
            <Compass className="w-3.5 h-3.5" />
            Chosen-Year Horizon
          </div>
          <h1 className="font-serif-display text-3xl font-semibold mt-1">
            {horizonYears}-Year Journey Simulator
          </h1>
        </div>

        {/* 2, 3, 5, 7, 10 Year Selector */}
        <div className="flex items-center gap-1.5">
          {HORIZONS.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => {
                setSelectedIdx(0);
                runJourney(yr);
              }}
              className="px-3 py-1.5 text-xs font-mono font-semibold rounded-[6px] border tabular-nums transition-colors"
              style={
                horizonYears === yr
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
              {yr}Y
            </button>
          ))}
        </div>
      </div>

      {/* Burn vs. Revenue Curve */}
      <section className="theme-card p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Monthly Burn vs. Revenue Trajectory ($/mo)</span>
          <span className="font-mono tabular-nums" style={{ color: "var(--text-muted)" }}>
            Region: {journey.target_region}
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={gates} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
              <XAxis
                dataKey="year"
                tickFormatter={(v) => `Y${v}`}
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
                width={54}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "var(--text-ink)",
                }}
              />
              <Area
                type="monotone"
                dataKey="monthly_revenue_usd"
                name="Monthly Revenue ($)"
                stroke="#2F6F4E"
                fill="#2F6F4E"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="monthly_burn_usd"
                name="Monthly Burn ($)"
                stroke="#B4532A"
                fill="#B4532A"
                fillOpacity={0.14}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Interactive Year Scrubber */}
      <section className="theme-card p-5 space-y-4">
        <div className="flex items-center justify-between text-xs font-mono">
          <span>YEAR {activeGate.year} STAGE GATE</span>
          <span className="tabular-nums" style={{ color: "var(--accent-primary)" }}>
            {activeGate.active_users.toLocaleString("en-US")} Active Users
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={gates.length - 1}
          step={1}
          value={selectedIdx}
          onChange={(e) => setSelectedIdx(Number(e.target.value))}
          className="w-full"
          style={{ accentColor: "var(--accent-primary)" }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-[6px] border" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-canvas)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
              Stage Gate
            </div>
            <div className="text-xs font-semibold mt-1">{activeGate.stage}</div>
            <div className="text-[11px] font-mono tabular-nums mt-1" style={{ color: "var(--accent-primary)" }}>
              Risk: {activeGate.risk_score}/100
            </div>
          </div>

          <div className="p-3.5 rounded-[6px] border" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-canvas)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
              Real-Time User Reaction
            </div>
            <p className="text-xs mt-1 leading-relaxed">{activeGate.user_reaction}</p>
          </div>

          <div className="p-3.5 rounded-[6px] border" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-canvas)" }}>
            <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
              Hiring &amp; Infra Bottleneck
            </div>
            <p className="text-xs mt-1 leading-relaxed">{activeGate.hiring_infra_bottleneck}</p>
          </div>

          <div className="p-3.5 rounded-[6px] border" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-canvas)" }}>
            <div className="text-[10px] font-mono uppercase flex items-center gap-1" style={{ color: "#8F1D24" }}>
              <ShieldAlert className="w-3 h-3" />
              Kill-Switch Trigger
            </div>
            <p className="text-xs mt-1 leading-relaxed">{activeGate.kill_switch_trigger}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
