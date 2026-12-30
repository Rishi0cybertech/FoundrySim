import type {
  DialogueResponse,
  SimulateRequest,
  SimulateResponse,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const VENTURE_PRESETS: Array<{
  label: string;
  payload: SimulateRequest;
}> = [
  {
    label: "SaaS · AI Legal Copilot",
    payload: {
      pitch:
        "B2B AI contract-review copilot for solo attorneys with Stripe billing, PDF upload, and automated clause risk alerts.",
      monthly_budget_usd: 1800,
      target_users: "Solo attorneys & 2–5 person law firms",
      venture_type: "SaaS",
    },
  },
  {
    label: "Hardware/IoT · Soil Telemetry",
    payload: {
      pitch:
        "Solar-powered LoRaWAN soil moisture & NPK hardware sensor node for commercial orchards with cellular cloud dashboard.",
      monthly_budget_usd: 1400,
      target_users: "Commercial orchard operators",
      venture_type: "Hardware/IoT",
    },
  },
  {
    label: "Marketplace · Fractional CFOs",
    payload: {
      pitch:
        "Two-sided B2B marketplace connecting seed-stage startups with vetted fractional CFOs, escrow payouts, and automated KYC.",
      monthly_budget_usd: 2200,
      target_users: "Seed-stage founders & fractional CFOs",
      venture_type: "Marketplace",
    },
  },
];

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  simulate: (payload: SimulateRequest) =>
    apiFetch<SimulateResponse>("/api/simulate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getLatest: () => apiFetch<SimulateResponse>("/api/simulations/latest"),
  dialogue: (payload: {
    simulation_id?: number | null;
    question: string;
    project_title: string;
    overall_readiness_score: number;
  }) =>
    apiFetch<DialogueResponse>("/api/dialogue", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
