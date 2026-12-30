"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { MessageSquare, Send, Swords } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";
import { AgentMemoDrawer } from "@/components/AgentMemoDrawer";
import { VerdictBadge } from "@/components/VerdictBadge";
import { api } from "@/lib/api";

const ExecutiveBoardroom3D = dynamic(
  () =>
    import("@/components/ExecutiveBoardroom3D").then(
      (m) => m.ExecutiveBoardroom3D
    ),
  { ssr: false }
);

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
      speaker: "CEO · Chief of Staff",
      text: "Council is in session. Click any 3D specialist node to inspect its audit memo, or ask me about budget, security blocks, or launch scaling.",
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
      <div className="foundry-card p-8 text-center text-sm text-[#475569]">
        Loading War Room simulation...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left Pane: Head Agent (CEO) Dialogue + Active Debates */}
      <section className="lg:col-span-3 foundry-card p-4 flex flex-col justify-between gap-4 min-h-[520px]">
        <div className="space-y-3 flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <MessageSquare className="w-4 h-4 text-[#0F2942]" />
              CEO Console
            </div>
            <span className="text-[10px] font-mono text-[#475569]">LIVE</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[300px]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-[6px] text-xs leading-relaxed ${
                  m.speaker === "Founder"
                    ? "bg-[#0F2942] text-white ml-4"
                    : "bg-[#F6F7F9] border border-[#E2E8F0] text-[#0F172A]"
                }`}
              >
                <div className="text-[10px] font-mono opacity-75 mb-0.5">
                  {m.speaker}
                </div>
                {m.text}
              </div>
            ))}
          </div>

          {/* Active Adversarial Debates */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#475569] flex items-center gap-1">
              <Swords className="w-3 h-3 text-[#B45309]" />
              Active Council Debates
            </div>
            {simulation.debates.map((d, idx) => (
              <div
                key={idx}
                className="text-[11px] px-2.5 py-1.5 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] text-[#0F172A]"
              >
                {d.topic}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleAsk} className="flex gap-1.5 pt-2 border-t border-[#E2E8F0]">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask CEO about burn, blocks..."
            className="flex-1 text-xs bg-[#F6F7F9] border border-[#E2E8F0] rounded-[6px] px-2.5 py-2 focus:outline-none focus:border-[#0F2942]"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-2.5 py-2 rounded-[6px] bg-[#0F2942] text-white hover:bg-[#163a5c] disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </section>

      {/* Center Pane: Interactive 3D Council Table */}
      <section className="lg:col-span-5 flex flex-col gap-3">
        <ExecutiveBoardroom3D
          agents={simulation.active_agents}
          debates={simulation.debates}
          selectedAgentId={selectedAgent?.id ?? null}
          onSelectAgent={(id) => setSelectedAgentId(id || null)}
          className="h-[440px] lg:h-[520px]"
        />
        <div className="flex flex-wrap gap-1.5">
          {simulation.active_agents.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelectedAgentId(a.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11px] font-medium transition-colors ${
                selectedAgent?.id === a.id
                  ? "bg-[#0F2942] text-white border-[#0F2942]"
                  : "bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#0F2942]"
              }`}
            >
              <span>{a.role}</span>
              <VerdictBadge verdict={a.verdict} />
            </button>
          ))}
        </div>
      </section>

      {/* Right Drawer: Selected Specialist Audit Memo */}
      <section className="lg:col-span-4">
        <AgentMemoDrawer
          agent={selectedAgent}
          onClose={() => setSelectedAgentId(null)}
        />
      </section>
    </div>
  );
}
