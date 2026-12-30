"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig, useScroll } from "framer-motion";
import {
  Bot,
  ClipboardCheck,
  Compass,
  LineChart,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
} from "lucide-react";
import { useSimulation } from "@/components/SimulationContext";

const WORKSPACE_NAV = [
  { href: "/war-room", label: "War Room", icon: MessageSquare },
  { href: "/audit", label: "7-Point Audit", icon: ClipboardCheck },
  { href: "/journey", label: "2–10Y Journey", icon: Compass },
  { href: "/analytics", label: "20Y Analytics", icon: LineChart },
  { href: "/agents", label: "Specialists", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme, dynamicReadiness, simulation } = useSimulation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { scrollYProgress } = useScroll();

  const isLanding = pathname === "/";

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Top Viewport Scroll Progress Hairline Bar */}
      <motion.div
        style={{
          scaleX: scrollYProgress,
          backgroundColor: "var(--accent-primary)",
          transformOrigin: "0% 50%",
        }}
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none"
      />

      {isLanding ? (
        /* Flagship Branding Landing Shell */
        <div
          className="min-h-screen flex flex-col"
          style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-ink)" }}
        >
          <header
            className="sticky top-0 z-30 h-16 border-b backdrop-blur-xs"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
              <Link href="/" className="flex items-baseline gap-2">
                <span
                  className="font-serif-display text-2xl font-semibold"
                  style={{ color: "var(--accent-primary)" }}
                >
                  FoundrySim
                </span>
                <span
                  className="hidden sm:inline text-[10px] font-mono uppercase tracking-widest"
                  style={{ color: "var(--text-muted)" }}
                >
                  by Team Paradox
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
                <a
                  href="#how-it-works"
                  className="transition-opacity hover:opacity-75"
                  style={{ color: "var(--text-muted)" }}
                >
                  How It Works
                </a>
                <Link
                  href="/audit"
                  className="transition-opacity hover:opacity-75"
                  style={{ color: "var(--text-muted)" }}
                >
                  Audit
                </Link>
                <Link
                  href="/journey"
                  className="transition-opacity hover:opacity-75"
                  style={{ color: "var(--text-muted)" }}
                >
                  Journey
                </Link>
                <a
                  href="#pricing"
                  className="transition-opacity hover:opacity-75"
                  style={{ color: "var(--text-muted)" }}
                >
                  Pricing
                </a>
              </nav>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle Desert / Sky Night theme"
                  className="p-2 rounded-full border transition-colors"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  {theme === "desert" ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </button>
                <Link
                  href="/war-room"
                  className="px-4 py-2 text-xs font-semibold rounded-full transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-contrast)",
                  }}
                >
                  Launch War Room
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1 w-full">{children}</main>

          <footer
            className="border-t py-8 px-4 sm:px-6"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
              <div className="flex items-center gap-2">
                <span
                  className="font-serif-display text-lg font-semibold"
                  style={{ color: "var(--accent-primary)" }}
                >
                  FoundrySim
                </span>
                <span>by Team Paradox</span>
              </div>
              <div className="font-mono text-[11px]">
                Deterministic 7-Agent Startup Reality-Check Platform
              </div>
            </div>
          </footer>
        </div>
      ) : (
        /* App Workspace Shell with Collapsible Side Navbar + Mobile Bottom Dock */
        <div
          className="min-h-screen flex"
          style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-ink)" }}
        >
          <motion.aside
            initial={false}
            animate={{
              width: sidebarOpen ? 240 : 0,
              opacity: sidebarOpen ? 1 : 0,
            }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex flex-col shrink-0 overflow-hidden border-r"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="w-[240px] flex flex-col h-screen sticky top-0">
              <div
                className="h-14 px-5 flex items-center justify-between border-b"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <Link href="/" className="flex items-baseline gap-1.5">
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
                  className="p-1.5 rounded-lg opacity-70 hover:opacity-100"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 p-3 space-y-1">
                {WORKSPACE_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="relative flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-xl transition-colors"
                      style={{
                        color: active
                          ? "var(--accent-contrast)"
                          : "var(--text-muted)",
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="workspace-active-pill"
                          transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute inset-0 rounded-xl -z-0"
                          style={{ backgroundColor: "var(--accent-primary)" }}
                        />
                      )}
                      <Icon className="w-4 h-4 shrink-0 relative z-10" />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div
                className="p-4 border-t text-[11px] font-mono space-y-1"
                style={{
                  borderColor: "var(--border-hairline)",
                  color: "var(--text-muted)",
                }}
              >
                <div>by Team Paradox</div>
                <div className="flex justify-between tabular-nums">
                  <span>Readiness</span>
                  <strong style={{ color: "var(--accent-primary)" }}>
                    {dynamicReadiness.toFixed(1)}/100
                  </strong>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Main Workspace Column */}
          <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
            <header
              className="sticky top-0 z-20 h-14 px-4 md:px-6 border-b flex items-center justify-between gap-3"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                {!sidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Open sidebar"
                    className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border"
                    style={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    <PanelLeftOpen className="w-3.5 h-3.5" />
                    <span>Menu</span>
                  </button>
                )}
                <Link
                  href="/"
                  className="md:hidden font-serif-display text-xl font-semibold"
                  style={{ color: "var(--accent-primary)" }}
                >
                  FoundrySim
                </Link>
                <span
                  className="hidden sm:inline text-xs font-mono truncate"
                  style={{ color: "var(--text-muted)" }}
                >
                  {simulation?.project_title || "Executive War Room"}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className="px-2.5 py-1 rounded-full border text-xs font-mono tabular-nums"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  Readiness:{" "}
                  <strong style={{ color: "var(--accent-primary)" }}>
                    {dynamicReadiness.toFixed(1)}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="p-2 rounded-full border"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  {theme === "desert" ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </header>

            <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
              {children}
            </main>
          </div>

          {/* Mobile Bottom Dock */}
          <nav
            className="md:hidden fixed bottom-0 inset-x-0 h-14 border-t z-30 flex items-center justify-around px-1"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {WORKSPACE_NAV.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium"
                  style={{
                    color: active
                      ? "var(--accent-primary)"
                      : "var(--text-muted)",
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-[58px]">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </MotionConfig>
  );
}
