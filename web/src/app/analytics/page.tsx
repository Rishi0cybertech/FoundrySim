"use client";

import React from "react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";

export default function MarketAnalyticsPage() {
  const { journey } = useSimulation();

  if (!journey) {
    return (
      <div className="theme-card p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
        Loading 20-Year Market Analytics...
      </div>
    );
  }

  const series = journey.market_series_20y;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div
            className="text-[11px] font-mono uppercase tracking-widest flex items-center gap-1.5"
            style={{ color: "var(--accent-primary)" }}
          >
            <LineChartIcon className="w-3.5 h-3.5" />
            20-Year Historical Basis
          </div>
          <h1 className="font-serif-display text-3xl font-semibold mt-1">
            Future Market Analytics
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="theme-card px-3.5 py-2">
            <span style={{ color: "var(--text-muted)" }}>Risk-Adj TAM: </span>
            <strong style={{ color: "var(--accent-primary)" }}>
              ${journey.risk_adjusted_tam_b.toFixed(2)}B
            </strong>
          </div>
          <div className="theme-card px-3.5 py-2">
            <span style={{ color: "var(--text-muted)" }}>CAGR: </span>
            <strong>{journey.cagr_pct.toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      {/* Historical (2006-2025) vs Projected (2026+) Chart */}
      <section className="theme-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold">
            Indexed Demand vs. Infra/CAC Cost (2006–{2025 + journey.horizon_years})
          </span>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>── Historical (2006–2025)</span>
            <span style={{ color: "var(--accent-primary)" }}>
              ┊ Projected (2026+)
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "var(--text-ink)",
                }}
                labelFormatter={(yr) => {
                  const pt = series.find((s) => s.year === yr);
                  return `${yr} · ${pt?.series_type || ""} (${pt?.regime || ""})`;
                }}
              />
              <ReferenceLine
                x={2025}
                stroke="var(--accent-primary)"
                strokeDasharray="4 4"
                label={{ value: "2025 Split", position: "top", fontSize: 10, fill: "var(--accent-primary)" }}
              />
              <Line
                type="monotone"
                dataKey="demand_index"
                name="Demand Index"
                stroke="var(--accent-primary)"
                strokeWidth={2.2}
                dot={{ r: 2 }}
              />
              <Line
                type="monotone"
                dataKey="cost_index"
                name="Infra / CAC Cost Index"
                stroke="var(--text-muted)"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Macro Regime Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="theme-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
            Historical Basis
          </div>
          <div className="text-sm font-semibold">2006–2025 Empirical Regimes</div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Calibrated against 2008 GFC contraction, 2020 digitization shock, and 2022 rate-hike reset.
          </p>
        </div>
        <div className="theme-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
            Simulated Horizon
          </div>
          <div className="text-sm font-semibold">2026–{2025 + journey.horizon_years} Projection</div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Models {journey.cagr_pct}% compounding demand against declining compute/infra unit costs.
          </p>
        </div>
        <div className="theme-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase" style={{ color: "var(--text-muted)" }}>
            Target Geography
          </div>
          <div className="text-sm font-semibold">{journey.target_region}</div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Risk-adjusted addressable market reaches ${journey.risk_adjusted_tam_b.toFixed(2)}B by Year {journey.horizon_years}.
          </p>
        </div>
      </section>
    </div>
  );
}
