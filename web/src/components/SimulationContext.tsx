"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api, SAMPLE_IDEAS } from "@/lib/api";
import type {
  HorizonYears,
  JourneySimResponse,
  SimulateRequest,
  SimulateResponse,
  ThemeName,
} from "@/lib/types";

interface SimulationContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  simulation: SimulateResponse | null;
  journey: JourneySimResponse | null;
  horizonYears: HorizonYears;
  setHorizonYears: (yr: HorizonYears) => void;
  targetRegion: string;
  setTargetRegion: (region: string) => void;
  activePitch: string;
  activeBudget: number;
  selectedAgentId: string | null;
  setSelectedAgentId: (id: string | null) => void;
  loading: boolean;
  runSimulation: (
    payload: SimulateRequest,
    region?: string
  ) => Promise<SimulateResponse | null>;
  runJourney: (years?: HorizonYears) => Promise<JourneySimResponse | null>;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeName>("sky-night");
  const [simulation, setSimulation] = useState<SimulateResponse | null>(null);
  const [journey, setJourney] = useState<JourneySimResponse | null>(null);
  const [horizonYears, setHorizonYears] = useState<HorizonYears>(5);
  const [targetRegion, setTargetRegion] = useState<string>("North America");
  const [activePitch, setActivePitch] = useState<string>(
    SAMPLE_IDEAS[0].payload.pitch
  );
  const [activeBudget, setActiveBudget] = useState<number>(
    SAMPLE_IDEAS[0].payload.monthly_budget_usd
  );
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const setTheme = (next: ThemeName) => {
    setThemeState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("foundrysim_theme", next);
      document.documentElement.setAttribute("data-theme", next);
    }
  };

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? (localStorage.getItem("foundrysim_theme") as ThemeName | null)
        : null;
    const initialTheme: ThemeName =
      saved === "desert" || saved === "sky-night" ? saved : "sky-night";
    setThemeState(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);

    Promise.all([
      api.getLatest(),
      api.journeySim({
        pitch: SAMPLE_IDEAS[0].payload.pitch,
        horizon_years: 5,
        monthly_budget_usd: SAMPLE_IDEAS[0].payload.monthly_budget_usd,
        target_region: "North America",
      }),
    ])
      .then(([simRes, journeyRes]) => {
        setSimulation(simRes);
        setJourney(journeyRes);
      })
      .finally(() => setLoading(false));
  }, []);

  const runSimulation = async (payload: SimulateRequest, region?: string) => {
    setLoading(true);
    const useRegion = region || targetRegion;
    setActivePitch(payload.pitch);
    setActiveBudget(payload.monthly_budget_usd);
    if (region) setTargetRegion(region);

    try {
      const [simRes, journeyRes] = await Promise.all([
        api.simulate(payload),
        api.journeySim({
          pitch: payload.pitch,
          horizon_years: horizonYears,
          monthly_budget_usd: payload.monthly_budget_usd,
          target_region: useRegion,
        }),
      ]);
      setSimulation(simRes);
      setJourney(journeyRes);
      setSelectedAgentId(simRes.active_agents[0]?.id ?? null);
      return simRes;
    } finally {
      setLoading(false);
    }
  };

  const runJourney = async (years?: HorizonYears) => {
    const useYears = years ?? horizonYears;
    setHorizonYears(useYears);
    const res = await api.journeySim({
      pitch: activePitch,
      horizon_years: useYears,
      monthly_budget_usd: activeBudget,
      target_region: targetRegion,
    });
    setJourney(res);
    return res;
  };

  return (
    <SimulationContext.Provider
      value={{
        theme,
        setTheme,
        simulation,
        journey,
        horizonYears,
        setHorizonYears,
        targetRegion,
        setTargetRegion,
        activePitch,
        activeBudget,
        selectedAgentId,
        setSelectedAgentId,
        loading,
        runSimulation,
        runJourney,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used within SimulationProvider");
  return ctx;
}
