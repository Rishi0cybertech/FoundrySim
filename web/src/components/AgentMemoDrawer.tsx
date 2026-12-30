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
    <AnimatePresence>
      {agent && (
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="foundry-card p-5 flex flex-col gap-4 h-full"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#475569]">
                {agent.domain}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h3 className="text-base font-semibold text-[#0F172A]">
                  {agent.role}
                </h3>
                <VerdictBadge verdict={agent.verdict} />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close agent memo"
              className="p-1 rounded-[6px] text-[#475569] hover:bg-[#F6F7F9] hover:text-[#0F172A]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] text-xs">
            <span className="text-[#475569]">Audit Confidence</span>
            <span className="font-mono font-bold tabular-nums text-[#0F2942]">
              {(agent.confidence * 100).toFixed(0)}%
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Executive Memo
            </div>
            <p className="text-xs text-[#0F172A] leading-relaxed">{agent.memo}</p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
              Blind Spots Caught ({agent.blind_spots.length})
            </div>
            <ul className="space-y-1.5">
              {agent.blind_spots.map((b, i) => (
                <li
                  key={i}
                  className="text-xs text-[#0F172A] p-2.5 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0]"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#991B1B] flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Kill-Switch Condition
            </div>
            <p className="text-xs text-[#991B1B]">{agent.kill_switch_condition}</p>
          </div>

          <div className="p-3 rounded-[6px] bg-[#ECFDF5] border border-[#A7F3D0] space-y-1">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1E4D3B] flex items-center gap-1">
              {agent.verdict === "PASS" ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Wrench className="w-3.5 h-3.5" />
              )}
              Recommended Fix
            </div>
            <p className="text-xs text-[#1E4D3B]">{agent.recommended_fix}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
