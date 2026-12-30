"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { SimulateRequest, SimulateResponse } from "@/lib/types";

interface SimulationContextValue {
  simulation: SimulateResponse | null;
  selectedAgentId: string | null;
  setSelectedAgentId: (id: string | null) => void;
  loading: boolean;
  error: string | null;
  runSimulation: (payload: SimulateRequest) => Promise<SimulateResponse | null>;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [simulation, setSimulation] = useState<SimulateResponse | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getLatest()
      .then((res) => {
        setSimulation(res);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load simulation");
      })
      .finally(() => setLoading(false));
  }, []);

  const runSimulation = async (payload: SimulateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.simulate(payload);
      setSimulation(res);
      setSelectedAgentId(res.active_agents[0]?.id ?? null);
      return res;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return (
    <SimulationContext.Provider
      value={{
        simulation,
        selectedAgentId,
        setSelectedAgentId,
        loading,
        error,
        runSimulation,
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
