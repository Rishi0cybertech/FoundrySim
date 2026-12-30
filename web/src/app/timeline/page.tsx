"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CalendarRange, ShieldCheck } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";

export default function TimelinePage() {
  const { simulation } = useSimulation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!simulation || simulation.timeline_milestones.length === 0) {
    return (
      <div className="foundry-card p-8 text-center text-sm text-[#475569]">
        Loading Day-1 to Day-90 Timeline...
      </div>
    );
  }

  const milestones = simulation.timeline_milestones;
  const current = milestones[Math.min(selectedIndex, milestones.length - 1)];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-[#0F172A] flex items-center gap-2">
          <CalendarRange className="w-5 h-5 text-[#0F2942]" />
          Day-1 to Day-90 War-Room Timeline
        </h1>
        <p className="text-xs text-[#475569] mt-0.5">
          Scrub through projected MVP cuts, burn-rate shocks, and launch-day traffic spikes.
        </p>
      </div>

      {/* Interactive Timeline Scrubber */}
      <section className="foundry-card p-5 space-y-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-semibold text-[#0F2942]">
            {current.phase}
          </span>
          <span className="font-mono text-[#475569] tabular-nums">
            Day {current.day} / 90
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={milestones.length - 1}
          step={1}
          value={selectedIndex}
          onChange={(e) => setSelectedIndex(Number(e.target.value))}
          className="w-full accent-[#0F2942]"
        />

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {milestones.map((m, idx) => (
            <button
              key={m.day}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`px-2.5 py-2 rounded-[6px] border text-left transition-colors ${
                idx === selectedIndex
                  ? "bg-[#0F2942] text-white border-[#0F2942]"
                  : "bg-[#F6F7F9] text-[#0F172A] border-[#E2E8F0] hover:border-[#0F2942]"
              }`}
            >
              <div className="text-[10px] font-mono opacity-80">Day {m.day}</div>
              <div className="text-[11px] font-medium truncate">{m.event_type}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Animated Metrics + Milestone Detail */}
      <motion.section
        key={current.day}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <div className="foundry-card p-5 space-y-1">
          <div className="text-xs text-[#475569]">Projected Risk Score</div>
          <div
            className={`text-3xl font-bold font-mono tabular-nums ${
              current.risk_score >= 60
                ? "text-[#991B1B]"
                : current.risk_score >= 35
                ? "text-[#B45309]"
                : "text-[#1E4D3B]"
            }`}
          >
            {current.risk_score} / 100
          </div>
          <div className="text-[11px] font-mono text-[#475569]">
            Event: {current.event_type}
          </div>
        </div>

        <div className="foundry-card p-5 space-y-1">
          <div className="text-xs text-[#475569]">Projected Runway</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#0F2942]">
            {current.projected_runway_months.toFixed(1)} mo
          </div>
          <div className="text-[11px] font-mono text-[#475569]">
            Est. Monthly Burn: ${current.projected_burn_usd.toLocaleString("en-US")}
          </div>
        </div>

        <div className="foundry-card p-5 space-y-2 lg:col-span-1">
          <div className="text-xs font-semibold text-[#0F172A]">
            {current.title}
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            {current.description}
          </p>
          <div className="p-2.5 rounded-[6px] bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#1E4D3B] flex items-start gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Mitigation:</strong> {current.mitigation}
            </span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
