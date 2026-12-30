"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Box, CalendarRange, ClipboardCheck, Layers, Sparkles } from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";

const NAV_ITEMS = [
  { href: "/", label: "Pitch Intake", icon: Sparkles },
  { href: "/war-room", label: "3D War Room", icon: Box },
  { href: "/audit", label: "7-Domain Audit", icon: ClipboardCheck },
  { href: "/timeline", label: "90-Day Timeline", icon: CalendarRange },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { simulation } = useSimulation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#0F172A]">
      {/* Architectural Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#FFFFFF]/95 backdrop-blur-xs border-b border-[#E2E8F0] px-4 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[6px] bg-[#0F2942] flex items-center justify-center text-white">
              <Layers className="w-4 h-4" />
            </div>
            <div className="leading-none">
              <span className="text-sm font-semibold tracking-tight text-[#0F172A]">
                FoundrySim
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono uppercase tracking-widest text-[#475569]">
                War Room v1.0
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-[6px] flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? "text-[#0F2942]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="foundry-nav-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-x-2 -bottom-[11px] h-[2px] bg-[#0F2942]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Active Simulation Readiness Pill */}
        {simulation && (
          <div className="flex items-center gap-2.5 text-xs">
            <span className="hidden lg:inline text-[#475569] max-w-[240px] truncate">
              {simulation.project_title}
            </span>
            <div className="px-2.5 py-1 rounded-[6px] bg-[#F6F7F9] border border-[#E2E8F0] font-mono tabular-nums flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#475569]">
                Readiness
              </span>
              <span
                className={`font-bold ${
                  simulation.overall_readiness_score >= 75
                    ? "text-[#1E4D3B]"
                    : simulation.overall_readiness_score >= 55
                    ? "text-[#B45309]"
                    : "text-[#991B1B]"
                }`}
              >
                {simulation.overall_readiness_score.toFixed(1)}
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Page Container */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 md:p-6 pb-20 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-14 bg-white border-t border-[#E2E8F0] z-30 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                isActive ? "text-[#0F2942] font-semibold" : "text-[#475569]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
