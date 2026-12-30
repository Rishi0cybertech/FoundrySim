"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ShieldAlert, Wrench, X } from "lucide-react";
import { VerdictBadge } from "@/components/VerdictBadge";
import type { SpecialistVerdict } from "@/lib/types";

export function AgentMemoDrawer({
  agent,
  onClose,
}: {
  agent: SpecialistVerdict | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence mode="wait">
      {agent && (
        <motion.div
          key={agent.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="luxury-panel p-6 flex flex-col gap-5 h-full"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6E0D4]">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
                {agent.domain}
              </div>
              <div className="flex items-center gap-2.5 mt-1">
                <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                  {agent.role}
                </h3>
                <VerdictBadge verdict={agent.verdict} />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close audit drawer"
              className="p-1.5 rounded-[4px] text-[#524E48] hover:bg-[#F5F2EB] hover:text-[#141414] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[4px] bg-[#F5F2EB] border border-[#E6E0D4] text-xs">
            <span className="text-[#524E48]">Audit Confidence</span>
            <span className="font-mono font-bold tabular-nums text-[#141414]">
              {(agent.confidence * 100).toFixed(0)}%
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#524E48]">
              Advisory Memorandum
            </div>
            <p className="text-sm text-[#141414] leading-relaxed">{agent.memo}</p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#524E48] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#C99A2E]" />
              Blind Spots Identified ({agent.blind_spots.length})
            </div>
            <ul className="space-y-2">
              {agent.blind_spots.map((b, i) => (
                <li
                  key={i}
                  className="text-xs text-[#141414] p-3 rounded-[4px] bg-[#F5F2EB] border border-[#E6E0D4] leading-relaxed"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-[4px] bg-[#FFFFFF] border-l-2 border-l-[#8F1D24] border border-[#E6E0D4] space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8F1D24] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              Kill-Switch Condition
            </div>
            <p className="text-xs text-[#141414] leading-relaxed">
              {agent.kill_switch_condition}
            </p>
          </div>

          <div className="p-3.5 rounded-[4px] bg-[#F5F2EB] border-l-2 border-l-[#C99A2E] border border-[#E6E0D4] space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#141414] flex items-center gap-1.5">
              {agent.verdict === "PASS" ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C99A2E]" />
              ) : (
                <Wrench className="w-3.5 h-3.5 text-[#C99A2E]" />
              )}
              Recommended Fix
            </div>
            <p className="text-xs text-[#141414] leading-relaxed">
              {agent.recommended_fix}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
