import type { Metadata } from "next";
import "./globals.css";
import { SimulationProvider } from "@/components/SimulationContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "FoundrySim — 3D Startup Simulation & Multi-Agent Reality Check",
  description:
    "Architectural War Room & Executive Product Studio for solo founders and venture teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F6F7F9] text-[#0F172A]">
        <SimulationProvider>
          <AppShell>{children}</AppShell>
        </SimulationProvider>
      </body>
    </html>
  );
}
