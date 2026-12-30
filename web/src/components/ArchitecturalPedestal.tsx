"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { SpecialistVerdict } from "@/lib/types";

export function ArchitecturalPedestal({
  agents,
  readinessScore,
  projectTitle,
  onSelectAgent,
}: {
  agents: SpecialistVerdict[];
  readinessScore: number;
  projectTitle: string;
  onSelectAgent?: (id: string) => void;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 5, y: nx * 6 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full min-h-[420px] rounded-[6px] border border-[#E6E0D4] bg-[#F5F2EB] p-6 flex items-center justify-center overflow-hidden"
      style={{ perspective: "1100px" }}
    >
      {/* Subtle Architectural Hairline Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E6E0D4 1px, transparent 1px), linear-gradient(to bottom, #E6E0D4 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Matte Architectural Pedestal */}
      <motion.div
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full max-w-md bg-[#FFFFFF] border border-[#E6E0D4] rounded-[6px] p-6 shadow-xs"
      >
        {/* Top Muted Gold Executive Rule */}
        <div className="h-[2px] w-full bg-[#C99A2E] mb-5" />

        {/* Centerpiece Head Agent Plinth */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E0D4]">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
              Head Agent · Chief of Staff
            </div>
            <h2 className="font-serif-display text-xl font-semibold text-[#141414] mt-0.5 truncate max-w-[230px]">
              {projectTitle}
            </h2>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
              Readiness
            </div>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#8F1D24]">
              {readinessScore.toFixed(1)}
            </div>
          </div>
        </div>

        {/* 7 Specialist Pedestal Nodes */}
        <div className="mt-4 space-y-2">
          {agents.map((agent, idx) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => onSelectAgent?.(agent.id)}
              className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[4px] bg-[#FFFFFF] border border-[#E6E0D4] hover:border-[#C99A2E] hover:-translate-y-[1px] transition-all text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[10px] text-[#524E48] tabular-nums">
                  0{idx + 1}
                </span>
                <span className="text-xs font-medium text-[#141414] truncate">
                  {agent.role}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="font-mono text-[11px] text-[#524E48] tabular-nums">
                  {(agent.confidence * 100).toFixed(0)}%
                </span>
                <VerdictBadge verdict={agent.verdict} />
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[#E6E0D4] flex items-center justify-between text-[10px] font-mono text-[#524E48]">
          <span>ARCHITECTURAL PEDESTAL · 7 SPECIALISTS</span>
          <span className="text-[#C99A2E]">● LIVE</span>
        </div>
      </motion.div>
    </div>
  );
}
