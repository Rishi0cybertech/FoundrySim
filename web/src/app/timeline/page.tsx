"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useSimulation } from "@/components/SimulationContext";

export default function TimelinePage() {
  const { simulation } = useSimulation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!simulation || simulation.timeline_milestones.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="luxury-panel p-8 text-center text-sm text-[#524E48]">
          Loading 90-Day Timeline...
        </div>
      </div>
    );
  }

  const milestones = simulation.timeline_milestones;
  const current = milestones[Math.min(selectedIndex, milestones.length - 1)];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="pb-5 border-b border-[#E6E0D4]">
        <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
          Horizon Stress Test
        </div>
        <h1 className="font-serif-display text-3xl font-semibold text-[#141414] mt-1">
          Day-1 to Day-90 War-Room Timeline
        </h1>
        <p className="text-xs text-[#524E48] mt-1">
          Scrub across MVP cuts, burn-rate shocks, and launch-day traffic surges.
        </p>
      </div>

      {/* Horizontal Milestone Scrubber */}
      <section className="luxury-panel p-6 space-y-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-semibold text-[#141414]">
            {current.phase}
          </span>
          <span className="font-mono text-[#8F1D24] font-semibold tabular-nums">
            DAY {current.day} / 90
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={milestones.length - 1}
          step={1}
          value={selectedIndex}
          onChange={(e) => setSelectedIndex(Number(e.target.value))}
          className="w-full accent-[#8F1D24]"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {milestones.map((m, idx) => (
            <button
              key={m.day}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`px-3 py-2.5 rounded-[4px] border text-left transition-colors ${
                idx === selectedIndex
                  ? "bg-[#8F1D24] text-white border-[#8F1D24]"
                  : "bg-[#F5F2EB] text-[#141414] border-[#E6E0D4] hover:border-[#C99A2E]"
              }`}
            >
              <div className="text-[10px] font-mono opacity-80 tabular-nums">
                Day {m.day}
              </div>
              <div className="text-[11px] font-medium truncate mt-0.5">
                {m.event_type}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tabular Financial & Risk Metrics */}
      <motion.section
        key={current.day}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        <div className="luxury-card p-6 border-t-2 border-t-[#8F1D24] space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#524E48]">
            Projected Risk Score
          </div>
          <div className="font-mono text-3xl font-bold tabular-nums text-[#8F1D24]">
            {current.risk_score} / 100
          </div>
          <div className="text-xs font-mono text-[#524E48] pt-1">
            Event: {current.event_type}
          </div>
        </div>

        <div className="luxury-card p-6 border-t-2 border-t-[#C99A2E] space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#524E48]">
            Projected Runway &amp; Burn
          </div>
          <div className="font-mono text-3xl font-bold tabular-nums text-[#141414]">
            {current.projected_runway_months.toFixed(1)} mo
          </div>
          <div className="text-xs font-mono text-[#524E48] tabular-nums pt-1">
            Est. Burn: ${current.projected_burn_usd.toLocaleString("en-US")}/mo
          </div>
        </div>

        <div className="luxury-card p-6 space-y-3">
          <div className="font-serif-display text-xl font-semibold text-[#141414]">
            {current.title}
          </div>
          <p className="text-xs text-[#524E48] leading-relaxed">
            {current.description}
          </p>
          <div className="p-3 rounded-[4px] bg-[#F5F2EB] border-l-2 border-l-[#C99A2E] text-xs text-[#141414]">
            <strong>Mitigation:</strong> {current.mitigation}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
