import type {
  DialogueResponse,
  JourneySimRequest,
  JourneySimResponse,
  JourneyStageGate,
  MarketHistoryPoint,
  SimulateRequest,
  SimulateResponse,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const SAMPLE_IDEAS: Array<{
  label: string;
  region: string;
  payload: SimulateRequest;
}> = [
  {
    label: "AI Legal Copilot (SaaS)",
    region: "North America",
    payload: {
      pitch:
        "B2B AI contract-review copilot for solo attorneys with Stripe billing, PDF upload, and automated clause risk alerts.",
      monthly_budget_usd: 1800,
      target_users: "Solo attorneys & 2–5 person law firms",
      venture_type: "SaaS",
    },
  },
  {
    label: "Orchard Soil Sensor (Hardware)",
    region: "India / APAC",
    payload: {
      pitch:
        "Solar-powered LoRaWAN soil moisture & NPK hardware sensor node for commercial orchards with cellular cloud telemetry.",
      monthly_budget_usd: 1400,
      target_users: "Commercial orchard operators",
      venture_type: "Hardware/IoT",
    },
  },
  {
    label: "Fractional CFO Network (Marketplace)",
    region: "Europe / UK",
    payload: {
      pitch:
        "Two-sided B2B marketplace connecting seed-stage startups with vetted fractional CFOs, escrow payouts, and automated KYC.",
      monthly_budget_usd: 2200,
      target_users: "Seed-stage founders & fractional CFOs",
      venture_type: "Marketplace",
    },
  },
];

export function buildLocalFallbackSimulation(
  req: SimulateRequest
): SimulateResponse {
  const p = req.pitch.toLowerCase();
  const hasAi = p.includes("ai") || p.includes("llm") || p.includes("copilot");
  const hasHardware =
    req.venture_type.toLowerCase().includes("hardware") ||
    p.includes("hardware") ||
    p.includes("sensor");
  const hasHealthOrPii =
    p.includes("hipaa") || p.includes("pii") || p.includes("kyc");

  const cfoVerdict =
    hasHardware && req.monthly_budget_usd < 3000
      ? "BLOCK"
      : req.monthly_budget_usd < 1800
      ? "RISK"
      : "PASS";
  const secVerdict =
    hasAi && hasHealthOrPii ? "BLOCK" : hasAi ? "RISK" : "PASS";

  const active_agents: SimulateResponse["active_agents"] = [
    {
      id: "brand_legal",
      role: "Legal",
      domain: "Brand / Domain / Legal",
      verdict: hasHardware || hasHealthOrPii ? "RISK" : "PASS",
      confidence: 0.88,
      memo: "Standardize clickwrap Terms of Service and verify trademark clearance prior to paid acquisition.",
      blind_spots: [
        "No trademark or defensive domain check logged.",
        "Missing B2B pilot limitation-of-liability cap.",
      ],
      kill_switch_condition: "Cease-and-desist on primary brand mark.",
      recommended_fix: "Clear trademark class and ship capped-liability MSA.",
    },
    {
      id: "database_infra",
      role: "Web / Full-Stack Dev",
      domain: "Database / Infra",
      verdict: hasHardware ? "RISK" : "PASS",
      confidence: 0.9,
      memo: "Stateless API + managed Postgres/SQLite WAL handles first 1,000 MAU cleanly.",
      blind_spots: [
        "Single-region primary DB without tested PITR restore.",
        "Missing rate-limiter on bursty webhook endpoints.",
      ],
      kill_switch_condition: "p95 API latency > 2.5s under 200 concurrent users.",
      recommended_fix: "Enable daily snapshots, connection pooling, and edge rate limits.",
    },
    {
      id: "secops_ai",
      role: "SecOps",
      domain: "Security / AI Guardrails",
      verdict: secVerdict,
      confidence: 0.93,
      memo:
        secVerdict === "BLOCK"
          ? "BLOCKED: Sensitive PII cannot traverse unredacted model pipelines."
          : "Enforce strict schema validation and per-tenant token quotas before public beta.",
      blind_spots: [
        "Prompt-injection sanitization not isolated from tool calls.",
        "Webhook signature verification missing on billing callbacks.",
      ],
      kill_switch_condition: "Cross-tenant data leak or unguarded LLM token-drain loop.",
      recommended_fix: "Add PII redaction middleware and strict per-user rate quotas.",
    },
    {
      id: "budget_cfo",
      role: "CFO",
      domain: "Monthly Budget & Burn",
      verdict: cfoVerdict,
      confidence: 0.92,
      memo: `At $${req.monthly_budget_usd.toLocaleString("en-US")}/mo, cap fixed SaaS under $250/mo and require 50% pilot deposits.`,
      blind_spots: [
        "Less than 15% buffer for unbudgeted API/egress spikes.",
        "CAC payback period omitted from unit economics.",
      ],
      kill_switch_condition: "Monthly net burn exceeds 1.35x budget for 2 cycles.",
      recommended_fix: "Enforce cloud spend alerts at 50%/80% and cut non-core tooling.",
    },
    {
      id: "yearly_ops",
      role: "Yearly Ops",
      domain: "Yearly Maintenance / Renewals",
      verdict: hasHardware ? "RISK" : "PASS",
      confidence: 0.85,
      memo: "Annualized TLS, domain, tax filing, and dependency-patching cadences mapped.",
      blind_spots: [
        "Annual SaaS renewals cluster in Q4 without sinking fund.",
        "No scheduled dependency-patching window.",
      ],
      kill_switch_condition: "Expired production TLS cert or missed franchise filing.",
      recommended_fix: "Automate renewal alerts 30 days out and reserve 8% for maintenance.",
    },
    {
      id: "revenue_gtm",
      role: "GTM",
      domain: "Revenue / GTM",
      verdict: p.includes("marketplace") ? "RISK" : "PASS",
      confidence: 0.87,
      memo: "Narrow ICP to a single beachhead vertical; avoid freemium until Day-30 retention exceeds 40%.",
      blind_spots: [
        "Value proposition lacks a 10x ROI anchor for first 10 design partners.",
      ],
      kill_switch_condition: "Zero paid conversions after 25 qualified discovery calls.",
      recommended_fix: "Launch concierge onboarding for 5 paid design partners.",
    },
    {
      id: "user_edge",
      role: "Edge-Case",
      domain: "Real-Time User Edge-Cases",
      verdict: "RISK",
      confidence: 0.89,
      memo: "First-60-second onboarding drop-off and flaky mobile network states require deterministic fallbacks.",
      blind_spots: [
        "Empty-state screens fail to show value before user uploads data.",
        "Duplicate submissions on slow 3G/4G create orphan records.",
      ],
      kill_switch_condition: "Day-1 activation rate < 20% or > 5% unhandled exceptions.",
      recommended_fix: "Ship one-click sample presets and idempotency keys.",
    },
  ];

  const baseBurn = Math.max(250, Math.round(req.monthly_budget_usd * 0.78));
  return {
    simulation_id: 0,
    project_title: `${req.pitch.split(" ").slice(0, 5).join(" ")} (${req.venture_type})`,
    overall_readiness_score:
      cfoVerdict === "BLOCK" || secVerdict === "BLOCK" ? 59.5 : 76.5,
    executive_summary:
      "CEO Synthesis: 7-domain audit complete with deterministic guardrails.",
    active_agents,
    debates: [
      {
        source_id: "revenue_gtm",
        target_id: "budget_cfo",
        topic: "GTM Paid Acquisition vs. Burn Cap",
        severity: "amber",
      },
    ],
    timeline_milestones: [
      {
        day: 1,
        phase: "Day 1 · Scope Lock",
        title: "Core Wedge Freeze",
        event_type: "MVP_CUT",
        risk_score: 26,
        projected_runway_months: 12,
        projected_burn_usd: baseBurn,
        description: "Cut 40% of secondary features; lock single-tenant MVP.",
        mitigation: "Ship with 1-click sample preset and automated backup.",
      },
    ],
  };
}

export function buildLocalFallbackJourney(
  req: JourneySimRequest
): JourneySimResponse {
  const p = req.pitch.toLowerCase();
  const isAi = p.includes("ai") || p.includes("llm") || p.includes("copilot");
  const isHw = p.includes("hardware") || p.includes("iot") || p.includes("sensor");
  const baseBurn = Math.max(400, req.monthly_budget_usd * 0.85);

  const stage_gates: JourneyStageGate[] = [];
  for (let yr = 1; yr <= req.horizon_years; yr++) {
    const rev = Math.round(baseBurn * (yr === 1 ? 0.25 : Math.pow(1.15, yr) * 0.85));
    const burn = Math.round(baseBurn * (1 + (yr - 1) * (isHw ? 0.45 : 0.28)));
    const users = Math.round(120 * Math.pow(2.6, yr - 1));
    stage_gates.push({
      year: yr,
      stage:
        yr === 1
          ? "Wedge Validation & Design Partners"
          : yr === 2
          ? "Repeatable GTM & Unit Economics"
          : yr <= 4
          ? "Multi-Region Scale & Compliance"
          : "Category Expansion & M&A Optionality",
      monthly_burn_usd: burn,
      monthly_revenue_usd: rev,
      active_users: users,
      user_reaction:
        yr === 1
          ? "High curiosity; early churn if onboarding > 90 seconds."
          : yr === 2
          ? "Power users demand RBAC, audit logs, and SLA guarantees."
          : "Procurement teams block deals without SOC2 & PII redaction.",
      hiring_infra_bottleneck:
        yr === 1
          ? "Solo-founder context switching between support and shipping."
          : yr === 2
          ? "First Full-Stack / Infra hire + DB read replicas."
          : "SecOps compliance overhead + customer success staffing.",
      kill_switch_trigger:
        yr === 1
          ? "Zero paid renewals by Month 4."
          : yr === 2
          ? "Net Dollar Retention < 90% or CAC payback > 14 mo."
          : "Gross margin drops below 62% from unthrottled compute.",
      risk_score: yr === 1 ? (isHw ? 58 : 42) : yr === 2 ? 46 : 34,
    });
  }

  const market_series_20y: MarketHistoryPoint[] = [];
  const regimes: Record<number, string> = {
    2008: "GFC Credit Contraction",
    2009: "GFC Credit Contraction",
    2015: "SaaS Compression",
    2020: "Remote Digitization Shock",
    2021: "Zero-Rate Liquidity Peak",
    2022: "Rate-Hike Efficiency Reset",
    2024: "AI Infrastructure Cycle",
    2025: "AI Infrastructure Cycle",
  };
  for (let i = 0; i < 20; i++) {
    const yr = 2006 + i;
    const shock =
      yr === 2008 || yr === 2009 || yr === 2022
        ? -14
        : yr === 2021 || yr === 2024 || yr === 2025
        ? 18
        : 0;
    market_series_20y.push({
      year: yr,
      series_type: "Historical",
      regime: regimes[yr] || "Steady Compounding",
      demand_index: Number((52 + i * 3.1 + shock).toFixed(1)),
      cost_index: Number((100 - i * 1.4 + (yr === 2022 || yr === 2023 ? 10 : 0)).toFixed(1)),
      risk_adjusted_tam_b: Number((1.8 + i * 0.42 + (isAi && yr >= 2023 ? 0.9 : 0)).toFixed(2)),
    });
  }
  const last = market_series_20y[market_series_20y.length - 1];
  for (let off = 1; off <= req.horizon_years; off++) {
    market_series_20y.push({
      year: 2025 + off,
      series_type: "Projected",
      regime: "Simulated Horizon",
      demand_index: Number((last.demand_index * Math.pow(1.09, off)).toFixed(1)),
      cost_index: Number(Math.max(45, last.cost_index * Math.pow(0.97, off)).toFixed(1)),
      risk_adjusted_tam_b: Number((last.risk_adjusted_tam_b * Math.pow(1.14, off)).toFixed(2)),
    });
  }

  return {
    project_title: `${req.pitch.split(" ").slice(0, 5).join(" ")} (Venture)`,
    horizon_years: req.horizon_years,
    target_region: req.target_region,
    risk_adjusted_tam_b: market_series_20y[market_series_20y.length - 1].risk_adjusted_tam_b,
    cagr_pct: isAi ? 14.2 : 11.4,
    stage_gates,
    market_series_20y,
  };
}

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
  simulate: async (payload: SimulateRequest): Promise<SimulateResponse> => {
    try {
      return await apiFetch<SimulateResponse>("/api/simulate", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      return buildLocalFallbackSimulation(payload);
    }
  },
  getLatest: async (): Promise<SimulateResponse> => {
    try {
      return await apiFetch<SimulateResponse>("/api/simulations/latest");
    } catch {
      return buildLocalFallbackSimulation(SAMPLE_IDEAS[0].payload);
    }
  },
  journeySim: async (
    payload: JourneySimRequest
  ): Promise<JourneySimResponse> => {
    try {
      return await apiFetch<JourneySimResponse>("/api/journey-sim", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      return buildLocalFallbackJourney(payload);
    }
  },
  dialogue: async (payload: {
    simulation_id?: number | null;
    question: string;
    project_title: string;
    overall_readiness_score: number;
  }): Promise<DialogueResponse> => {
    try {
      return await apiFetch<DialogueResponse>("/api/dialogue", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch {
      return {
        speaker: "CEO Main Brain",
        reply: `For ${payload.project_title} (${payload.overall_readiness_score}/100 readiness), resolve any BLOCK verdicts in SecOps/CFO before scaling paid acquisition.`,
        referenced_agents: ["CFO", "SecOps"],
      };
    }
  },
};
