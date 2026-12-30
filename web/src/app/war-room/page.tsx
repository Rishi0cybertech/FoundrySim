"use client";

import React, { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { AgentMemoDrawer } from "@/components/AgentMemoDrawer";
import { VerdictBadge } from "@/components/VerdictBadge";
import { api } from "@/lib/api";

interface ChatTurn {
  speaker: string;
  text: string;
}

export default function WarRoomPage() {
  const { simulation, selectedAgentId, setSelectedAgentId } = useSimulation();
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      speaker: "Head Agent · Chief of Staff",
      text: "The council has completed its initial pass. Select any specialist on the verdict rail to review its memorandum, or question me on burn, security blocks, or launch scaling.",
    },
  ]);

  const selectedAgent =
    simulation?.active_agents.find((a) => a.id === selectedAgentId) ??
    simulation?.active_agents[0] ??
    null;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !simulation) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { speaker: "Founder", text: q }]);
    setQuestion("");
    setSending(true);
    try {
      const res = await api.dialogue({
        simulation_id: simulation.simulation_id,
        question: q,
        project_title: simulation.project_title,
        overall_readiness_score: simulation.overall_readiness_score,
      });
      setMessages((prev) => [
        ...prev,
        { speaker: res.speaker, text: res.reply },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (!simulation) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="luxury-panel p-8 text-center text-sm text-[#524E48]">
          Loading War Room simulation...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D4]">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#8F1D24]">
            Executive War Room
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#141414] mt-1">
            {simulation.project_title}
          </h1>
          <p className="text-xs text-[#524E48] mt-1">
            {simulation.executive_summary}
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-[4px] bg-[#F5F2EB] border border-[#E6E0D4] shrink-0 text-right">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
            Readiness Index
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[#8F1D24]">
            {simulation.overall_readiness_score.toFixed(1)} / 100
          </div>
        </div>
      </div>

      {/* Clean 2-Pane Workspace: Dialogue + Verdict Rail (Left) & Audit Drawer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Head Agent Dialogue + Live Agent Verdict Rail */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Agent Verdict Rail */}
          <section className="luxury-panel overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E6E0D4] bg-[#F5F2EB] flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#141414] font-semibold">
                7-Specialist Verdict Rail
              </span>
              <span className="text-[11px] font-mono text-[#524E48]">
                Click any advisor to inspect
              </span>
            </div>
            <div className="divide-y divide-[#E6E0D4]">
              {simulation.active_agents.map((agent, idx) => {
                const isSelected = selectedAgent?.id === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left transition-colors ${
                      isSelected
                        ? "bg-[#F5F2EB] border-l-2 border-l-[#8F1D24]"
                        : "bg-[#FFFFFF] hover:bg-[#F5F2EB]/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#524E48] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-semibold text-[#141414]">
                          {agent.role}
                        </span>
                        <span className="hidden sm:inline text-xs text-[#524E48]">
                          · {agent.domain}
                        </span>
                      </div>
                      <p className="text-xs text-[#524E48] truncate mt-0.5">
                        {agent.memo}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-[#524E48] tabular-nums">
                        {(agent.confidence * 100).toFixed(0)}%
                      </span>
                      <VerdictBadge verdict={agent.verdict} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Head Agent (CEO) Dialogue */}
          <section className="luxury-panel p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D4]">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold text-[#141414]">
                <MessageSquare className="w-4 h-4 text-[#8F1D24]" />
                Head Agent Dialogue
              </div>
              <span className="text-[10px] font-mono text-[#C99A2E]">
                ● IN SESSION
              </span>
            </div>

            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-[4px] text-xs leading-relaxed ${
                    m.speaker === "Founder"
                      ? "bg-[#141414] text-white ml-8"
                      : "bg-[#F5F2EB] border border-[#E6E0D4] text-[#141414] mr-4"
                  }`}
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider opacity-75 mb-1">
                    {m.speaker}
                  </div>
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleAsk} className="flex gap-2 pt-2 border-t border-[#E6E0D4]">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask the Head Agent about burn, security blocks, or launch readiness..."
                className="flex-1 text-xs bg-[#FFFFFF] border border-[#E6E0D4] rounded-[4px] px-3 py-2.5 text-[#141414] focus:outline-none focus:border-[#8F1D24]"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-[4px] bg-[#8F1D24] text-white hover:bg-[#73161C] disabled:opacity-50 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Ask
              </button>
            </form>
          </section>
        </div>

        {/* Right Pane: Slide-Over Audit Drawer */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <AgentMemoDrawer
            agent={selectedAgent}
            onClose={() => setSelectedAgentId(null)}
          />
        </div>
      </div>
    </div>
  );
}
