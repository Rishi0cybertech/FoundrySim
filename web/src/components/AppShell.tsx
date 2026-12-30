"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

const NAV_LINKS = [
  { href: "/war-room", label: "Simulation" },
  { href: "/audit", label: "7-Point Audit" },
  { href: "/#pricing", label: "Pricing" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#141414]">
        {/* Sticky Minimal Luxury Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/95 backdrop-blur-xs border-b border-[#E6E0D4]">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="font-serif-display text-2xl font-semibold text-[#8F1D24] tracking-tight">
                FoundrySim
              </span>
              <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-widest text-[#524E48]">
                Advisory House
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative text-xs font-medium tracking-wide transition-colors ${
                      isActive
                        ? "text-[#8F1D24]"
                        : "text-[#524E48] hover:text-[#141414]"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute -bottom-[21px] inset-x-0 h-[2px] bg-[#8F1D24]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href="/timeline"
                className={`hidden sm:inline-block text-xs font-medium transition-colors ${
                  pathname === "/timeline"
                    ? "text-[#8F1D24]"
                    : "text-[#524E48] hover:text-[#141414]"
                }`}
              >
                90-Day Timeline
              </Link>
              <Link
                href="/war-room"
                className="px-4 py-2 text-xs font-medium rounded-[4px] bg-[#8F1D24] text-white hover:bg-[#73161C] transition-colors"
              >
                Launch War Room
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full">{children}</main>

        {/* Minimal Institutional Footer */}
        <footer className="border-t border-[#E6E0D4] bg-[#F5F2EB] py-8 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#524E48]">
            <div className="flex items-center gap-2">
              <span className="font-serif-display text-base font-semibold text-[#8F1D24]">
                FoundrySim
              </span>
              <span>· Institutional Startup Reality-Check Platform</span>
            </div>
            <div className="font-mono text-[11px]">
              Deterministic 7-Agent Council · Zero-Fluff Advisory
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
