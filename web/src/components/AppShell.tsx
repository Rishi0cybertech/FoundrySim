"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Bot,
  ClipboardCheck,
  Compass,
  LineChart,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";

const NAV_ITEMS = [
  { href: "/", label: "CEO Chat", icon: MessageSquare },
  { href: "/journey", label: "Journey Simulator", icon: Compass },
  { href: "/analytics", label: "Market Analytics", icon: LineChart },
  { href: "/agents", label: "Specialist Agents", icon: Bot },
  { href: "/audit", label: "7-Point Audit", icon: ClipboardCheck },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { simulation, theme } = useSimulation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-ink)]"
        style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-ink)" }}
      >
        {/* Desktop Collapsible Side Navbar */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 248 : 0, opacity: sidebarOpen ? 1 : 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="hidden md:flex flex-col shrink-0 overflow-hidden border-r"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <div className="w-[248px] flex flex-col h-screen sticky top-0">
            <div
              className="h-14 px-5 flex items-center justify-between border-b"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <Link href="/" className="flex items-baseline gap-2">
                <span
                  className="font-serif-display text-2xl font-semibold"
                  style={{ color: "var(--accent-primary)" }}
                >
                  FoundrySim
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Collapse sidebar"
                className="p-1.5 rounded-[6px] opacity-70 hover:opacity-100"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-[6px] transition-colors"
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--accent-contrast)",
                          }
                        : { color: "var(--text-muted)" }
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div
              className="p-4 border-t text-[11px] space-y-1"
              style={{
                borderColor: "var(--border-hairline)",
                color: "var(--text-muted)",
              }}
            >
              <div className="font-mono uppercase tracking-wider text-[10px]">
                Theme · {theme === "sky-night" ? "Sky Night" : "Desert"}
              </div>
              {simulation && (
                <div className="font-mono tabular-nums flex items-center justify-between">
                  <span>Readiness</span>
                  <span
                    className="font-semibold"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    {simulation.overall_readiness_score.toFixed(1)}/100
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.aside>

        {/* Mobile Sheet Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="md:hidden fixed inset-0 z-50 flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-black/45"
              />
              <motion.aside
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-64 h-full border-r flex flex-col z-10"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div
                  className="h-14 px-4 flex items-center justify-between border-b"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <span
                    className="font-serif-display text-2xl font-semibold"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    FoundrySim
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation"
                    className="p-1.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="flex-1 p-3 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-[6px]"
                        style={
                          isActive
                            ? {
                                backgroundColor: "var(--accent-primary)",
                                color: "var(--accent-contrast)",
                              }
                            : { color: "var(--text-muted)" }
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header
            className="sticky top-0 z-20 h-14 px-4 md:px-6 border-b flex items-center justify-between gap-3"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="md:hidden p-1.5 rounded-[6px] border"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <Menu className="w-4 h-4" />
              </button>
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open sidebar"
                  className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-[6px] border"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-card)",
                  }}
                >
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                  <span>Menu</span>
                </button>
              )}
              <span
                className="text-xs font-mono truncate"
                style={{ color: "var(--text-muted)" }}
              >
                {simulation ? simulation.project_title : "FoundrySim Executive Studio"}
              </span>
            </div>

            {simulation && (
              <div
                className="px-2.5 py-1 rounded-[6px] border text-xs font-mono tabular-nums shrink-0"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                Readiness:{" "}
                <strong style={{ color: "var(--accent-primary)" }}>
                  {simulation.overall_readiness_score.toFixed(1)}
                </strong>
              </div>
            )}
          </header>

          <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 pb-24">
            {children}
          </main>

          {/* Minimal Floating Action Pill */}
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
            <div
              className="flex items-center gap-1 px-2 py-1.5 rounded-full border shadow-sm"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-hairline)",
              }}
            >
              {[
                { href: "/", label: "CEO Chat" },
                { href: "/journey", label: "2–10Y Journey" },
                { href: "/analytics", label: "20Y Analytics" },
                { href: "/audit", label: "7-Point Audit" },
              ].map((pill) => {
                const active = pathname === pill.href;
                return (
                  <Link
                    key={pill.href}
                    href={pill.href}
                    className="px-3 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--accent-contrast)",
                          }
                        : { color: "var(--text-muted)" }
                    }
                  >
                    {pill.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
