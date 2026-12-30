"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  buildLocalFallbackJourney,
  buildLocalFallbackSimulation,
  computeDynamicReadiness,
  SAMPLE_IDEAS,
  simulator,
  type StrictnessMode,
} from "@/lib/simulator";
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
  toggleTheme: () => void;
  strictness: StrictnessMode;
  setStrictness: (mode: StrictnessMode) => void;
  simulation: SimulateResponse | null;
  journey: JourneySimResponse | null;
  horizonYears: HorizonYears;
  targetRegion: string;
  setTargetRegion: (region: string) => void;
  activePitch: string;
  activeBudget: number;
  resolvedIds: string[];
  toggleResolved: (agentId: string) => void;
  dynamicReadiness: number;
  selectedAgentId: string | null;
  setSelectedAgentId: (id: string | null) => void;
  loading: boolean;
  runSimulation: (
    payload: SimulateRequest,
    region?: string
  ) => Promise<SimulateResponse | null>;
  runJourney: (years?: HorizonYears) => Promise<JourneySimResponse | null>;
  resetSampleData: () => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

const STORAGE_KEYS = {
  theme: "foundrysim_theme",
  strictness: "foundrysim_strictness",
  simulation: "foundrysim_simulation",
  journey: "foundrysim_journey",
  resolved: "foundrysim_resolved",
  pitch: "foundrysim_pitch",
  budget: "foundrysim_budget",
  region: "foundrysim_region",
};

export function SimulationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeName>("desert");
  const [strictness, setStrictnessState] = useState<StrictnessMode>("balanced");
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
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const setTheme = (next: ThemeName) => {
    setThemeState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.theme, next);
      document.documentElement.setAttribute("data-theme", next);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "desert" ? "sky-night" : "desert");
  };

  const setStrictness = (mode: StrictnessMode) => {
    setStrictnessState(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.strictness, mode);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) as ThemeName | null;
    const initTheme: ThemeName =
      savedTheme === "sky-night" || savedTheme === "desert"
        ? savedTheme
        : "desert";
    setThemeState(initTheme);
    document.documentElement.setAttribute("data-theme", initTheme);

    const savedStrict = localStorage.getItem(
      STORAGE_KEYS.strictness
    ) as StrictnessMode | null;
    if (savedStrict === "balanced" || savedStrict === "brutal") {
      setStrictnessState(savedStrict);
    }

    const savedResolved = localStorage.getItem(STORAGE_KEYS.resolved);
    if (savedResolved) {
      try {
        setResolvedIds(JSON.parse(savedResolved));
      } catch {}
    }

    const savedPitch = localStorage.getItem(STORAGE_KEYS.pitch);
    const savedBudget = localStorage.getItem(STORAGE_KEYS.budget);
    const savedRegion = localStorage.getItem(STORAGE_KEYS.region);
    if (savedPitch) setActivePitch(savedPitch);
    if (savedBudget) setActiveBudget(Number(savedBudget));
    if (savedRegion) setTargetRegion(savedRegion);

    const savedSim = localStorage.getItem(STORAGE_KEYS.simulation);
    const savedJourney = localStorage.getItem(STORAGE_KEYS.journey);
    if (savedSim && savedJourney) {
      try {
        setSimulation(JSON.parse(savedSim));
        setJourney(JSON.parse(savedJourney));
        return;
      } catch {}
    }

    const defaultSim = buildLocalFallbackSimulation(
      SAMPLE_IDEAS[0].payload,
      savedStrict === "brutal" ? "brutal" : "balanced"
    );
    const defaultJourney = buildLocalFallbackJourney({
      pitch: SAMPLE_IDEAS[0].payload.pitch,
      horizon_years: 5,
      monthly_budget_usd: SAMPLE_IDEAS[0].payload.monthly_budget_usd,
      target_region: "North America",
    });
    setSimulation(defaultSim);
    setJourney(defaultJourney);
  }, []);

  const toggleResolved = (agentId: string) => {
    setResolvedIds((prev) => {
      const next = prev.includes(agentId)
        ? prev.filter((id) => id !== agentId)
        : [...prev, agentId];
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.resolved, JSON.stringify(next));
      }
      return next;
    });
  };

  const runSimulation = async (payload: SimulateRequest, region?: string) => {
    setLoading(true);
    const useRegion = region || targetRegion;
    setActivePitch(payload.pitch);
    setActiveBudget(payload.monthly_budget_usd);
    if (region) setTargetRegion(region);

    try {
      const [simRes, journeyRes] = await Promise.all([
        simulator.simulate(payload, strictness),
        simulator.journeySim({
          pitch: payload.pitch,
          horizon_years: horizonYears,
          monthly_budget_usd: payload.monthly_budget_usd,
          target_region: useRegion,
        }),
      ]);
      setSimulation(simRes);
      setJourney(journeyRes);
      setResolvedIds([]);
      setSelectedAgentId(simRes.active_agents[0]?.id ?? null);

      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.simulation, JSON.stringify(simRes));
        localStorage.setItem(STORAGE_KEYS.journey, JSON.stringify(journeyRes));
        localStorage.setItem(STORAGE_KEYS.resolved, JSON.stringify([]));
        localStorage.setItem(STORAGE_KEYS.pitch, payload.pitch);
        localStorage.setItem(
          STORAGE_KEYS.budget,
          String(payload.monthly_budget_usd)
        );
        localStorage.setItem(STORAGE_KEYS.region, useRegion);
      }
      return simRes;
    } finally {
      setLoading(false);
    }
  };

  const runJourney = async (years?: HorizonYears) => {
    const useYears = years ?? horizonYears;
    setHorizonYears(useYears);
    const res = await simulator.journeySim({
      pitch: activePitch,
      horizon_years: useYears,
      monthly_budget_usd: activeBudget,
      target_region: targetRegion,
    });
    setJourney(res);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.journey, JSON.stringify(res));
    }
    return res;
  };

  const resetSampleData = () => {
    const sample = SAMPLE_IDEAS[0];
    const simRes = buildLocalFallbackSimulation(sample.payload, strictness);
    const jRes = buildLocalFallbackJourney({
      pitch: sample.payload.pitch,
      horizon_years: 5,
      monthly_budget_usd: sample.payload.monthly_budget_usd,
      target_region: sample.region,
    });
    setActivePitch(sample.payload.pitch);
    setActiveBudget(sample.payload.monthly_budget_usd);
    setTargetRegion(sample.region);
    setHorizonYears(5);
    setResolvedIds([]);
    setSimulation(simRes);
    setJourney(jRes);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.simulation);
      localStorage.removeItem(STORAGE_KEYS.journey);
      localStorage.removeItem(STORAGE_KEYS.resolved);
    }
  };

  const dynamicReadiness = simulation
    ? computeDynamicReadiness(simulation.active_agents, resolvedIds)
    : 76.0;

  return (
    <SimulationContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        strictness,
        setStrictness,
        simulation,
        journey,
        horizonYears,
        targetRegion,
        setTargetRegion,
        activePitch,
        activeBudget,
        resolvedIds,
        toggleResolved,
        dynamicReadiness,
        selectedAgentId,
        setSelectedAgentId,
        loading,
        runSimulation,
        runJourney,
        resetSampleData,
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
