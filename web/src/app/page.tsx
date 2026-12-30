"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { VerdictBadge } from "@/components/VerdictBadge";
import { VENTURE_PRESETS } from "@/lib/api";

const ExecutiveBoardroom3D = dynamic(
  () =>
    import("@/components/ExecutiveBoardroom3D").then(
      (m) => m.ExecutiveBoardroom3D
    ),
  { ssr: false }
);

export default function LandingPitchPage() {
  const router = useRouter();
  const { simulation, runSimulation, loading, selectedAgentId, setSelectedAgentId } =
    useSimulation();

  const [pitch, setPitch] = useState(VENTURE_PRESETS[0].payload.pitch);
  const [budget, setBudget] = useState(
    VENTURE_PRESETS[0].payload.monthly_budget_usd
  );
  const [targetUsers, setTargetUsers] = useState(
    VENTURE_PRESETS[0].payload.target_users
  );
  const [ventureType, setVentureType] = useState(
    VENTURE_PRESETS[0].payload.venture_type
  );

  const applyPreset = (idx: number) => {
    const p = VENTURE_PRESETS[idx].payload;
    setPitch(p.pitch);
    setBudget(p.monthly_budget_usd);
    setTargetUsers(p.target_users);
    setVentureType(p.venture_type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await runSimulation({
      pitch,
      monthly_budget_usd: Number(budget),
      target_users: targetUsers,
      venture_type: ventureType,
    });
    if (res) {
      router.push("/war-room");
    }
  };

  return (
    <div className="space-y-8">
      {/* Split Hero: Pitch Intake (Left) + Live 3D Boardroom (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-5 foundry-card p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] text-[11px] font-mono uppercase tracking-wider text-[#0F2942]">
              <Sparkles className="w-3 h-3" />
              7-Agent Reality Check
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A]">
              Stress-test your startup before writing line one.
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Spawn 7 specialist agents—Legal, Infra, SecOps, CFO, Yearly Ops,
              GTM, and Edge-Case—around an interactive 3D War Room table.
            </p>
          </div>

          {/* One-Click Sample Venture Presets */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#475569]">
              One-Click Venture Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VENTURE_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] text-[#0F172A] hover:border-[#0F2942] transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pitch Intake Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Pitch &amp; Product Scope
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Describe your startup idea, budget, and target users..."
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#F6F7F9] border border-[#E2E8F0] rounded-[6px] p-3 text-[#0F172A] focus:outline-none focus:border-[#0F2942]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                  Monthly Budget ($)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full text-xs font-mono tabular-nums bg-[#F6F7F9] border border-[#E2E8F0] rounded-[6px] px-2.5 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                  Venture Type
                </label>
                <select
                  value={ventureType}
                  onChange={(e) => setVentureType(e.target.value)}
                  className="w-full text-xs bg-[#F6F7F9] border border-[#E2E8F0] rounded-[6px] px-2.5 py-2"
                >
                  <option value="SaaS">SaaS</option>
                  <option value="Hardware/IoT">Hardware/IoT</option>
                  <option value="Marketplace">Marketplace</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                  Target Users
                </label>
                <input
                  type="text"
                  required
                  value={targetUsers}
                  onChange={(e) => setTargetUsers(e.target.value)}
                  className="w-full text-xs bg-[#F6F7F9] border border-[#E2E8F0] rounded-[6px] px-2.5 py-2"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-medium rounded-[6px] bg-[#0F2942] text-white hover:bg-[#163a5c] disabled:opacity-60 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {loading ? "Running 7-Agent Simulation..." : "Run War-Room Simulation"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>

        {/* Live 3D Boardroom Preview */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-7 flex flex-col gap-3"
        >
          <ExecutiveBoardroom3D
            agents={simulation?.active_agents || []}
            debates={simulation?.debates || []}
            selectedAgentId={selectedAgentId}
            onSelectAgent={(id) => setSelectedAgentId(id || null)}
            className="h-[460px] lg:h-full min-h-[420px]"
          />
        </motion.div>
      </section>

      {/* Instant Summary Strip */}
      {simulation && (
        <section className="foundry-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#475569]">
              Active Simulation · {simulation.project_title}
            </div>
            <p className="text-xs sm:text-sm text-[#0F172A]">
              {simulation.executive_summary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {simulation.active_agents.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] text-[11px]"
              >
                <span className="text-[#475569]">{a.role}</span>
                <VerdictBadge verdict={a.verdict} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
