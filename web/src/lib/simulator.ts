import type {
  DialogueResponse,
  HorizonYears,
  JourneySimRequest,
  JourneySimResponse,
  JourneyStageGate,
  MarketHistoryPoint,
  SimulateRequest,
  SimulateResponse,
  SpecialistVerdict,
} from "./types";

export type StrictnessMode = "balanced" | "brutal";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const SAMPLE_IDEAS: Array<{
  label: string;
  chip: string;
  region: string;
  payload: SimulateRequest;
}> = [
  {
    label: "SaaS · AI Legal Copilot",
    chip: "SaaS",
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
    label: "Hardware/IoT · Soil Sensor",
    chip: "Hardware/IoT",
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
    label: "Marketplace · Fractional CFOs",
    chip: "Marketplace",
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

export function computeDynamicReadiness(
  agents: SpecialistVerdict[],
  resolvedIds: string[]
): number {
  let score = 88.0;
  for (const ag of agents) {
    if (resolvedIds.includes(ag.id)) continue;
    if (ag.verdict === "BLOCK") score -= 17.5;
    else if (ag.verdict === "RISK") score -= 6.0;
  }
  return Math.max(18.0, Math.min(98.0, Number(score.toFixed(1))));
}

export function buildLocalFallbackSimulation(
  req: SimulateRequest,
  strictness: StrictnessMode = "balanced"
): SimulateResponse {
  const p = req.pitch.toLowerCase();
  const brutal = strictness === "brutal";
  const hasAi = p.includes("ai") || p.includes("llm") || p.includes("copilot");
  const hasHardware =
    req.venture_type.toLowerCase().includes("hardware") ||
    p.includes("hardware") ||
    p.includes("sensor");
  const hasMarketplace =
    req.venture_type.toLowerCase().includes("marketplace") ||
    p.includes("marketplace");
  const hasHealthOrPii =
    p.includes("hipaa") || p.includes("pii") || p.includes("kyc");

  const cfoVerdict =
    (hasHardware && req.monthly_budget_usd < 3000) ||
    (brutal && req.monthly_budget_usd < 1500)
      ? "BLOCK"
      : req.monthly_budget_usd < 2000 || brutal
      ? "RISK"
      : "PASS";

  const secVerdict =
    (hasAi && hasHealthOrPii) || (brutal && hasAi)
      ? "BLOCK"
      : hasAi
      ? "RISK"
      : "PASS";

  const active_agents: SpecialistVerdict[] = [
    {
      id: "brand_legal",
      role: "Brand & Legal",
      domain: "Brand / Domain / Legal",
      verdict: hasHardware || hasHealthOrPii || brutal ? "RISK" : "PASS",
      confidence: 0.88,
      memo: "Without trademark clearance and a liability-capped Terms of Service, a single B2B pilot dispute can freeze your operating entity.",
      blind_spots: [
        "No trademark or defensive domain check logged before public launch.",
        "Missing B2B pilot limitation-of-liability cap in Terms of Service.",
      ],
      kill_switch_condition: "Cease-and-desist on primary brand mark.",
      recommended_fix: "Clear trademark class and ship a capped-liability MSA.",
    },
    {
      id: "database_infra",
      role: "Database & Infra",
      domain: "Database / Infra",
      verdict: hasHardware || brutal ? "RISK" : "PASS",
      confidence: 0.9,
      memo: "Unbacked single-region databases and unpooled connections fail silently during your first viral traffic spike.",
      blind_spots: [
        "Single-region primary DB without tested point-in-time recovery (PITR).",
        "Missing rate-limiter on bursty webhook and upload endpoints.",
      ],
      kill_switch_condition: "p95 API latency > 2.5s under 200 concurrent users.",
      recommended_fix: "Enable daily snapshots, connection pooling, and edge rate limits.",
    },
    {
      id: "secops_ai",
      role: "SecOps & AI Guard",
      domain: "Security / AI Guardrails",
      verdict: secVerdict,
      confidence: 0.93,
      memo:
        secVerdict === "BLOCK"
          ? "Sending unredacted customer PII into third-party LLM APIs creates immediate compliance and breach liability."
          : "Prompt-injection and unthrottled AI token loops can drain your monthly budget in hours.",
      blind_spots: [
        "Prompt-injection sanitization not isolated from tool calls.",
        "Webhook signature verification missing on billing callbacks.",
      ],
      kill_switch_condition: "Cross-tenant data leak or unguarded LLM token-drain loop.",
      recommended_fix: "Add PII redaction middleware and strict per-user token quotas.",
    },
    {
      id: "budget_cfo",
      role: "Monthly Budget",
      domain: "Monthly Budget & Burn",
      verdict: cfoVerdict,
      confidence: 0.92,
      memo: `At $${req.monthly_budget_usd.toLocaleString("en-US")}/mo, unmonitored SaaS subscriptions and API egress leave zero margin for CAC experiments.`,
      blind_spots: [
        "Less than 15% buffer for unbudgeted API/egress spikes.",
        "CAC payback period omitted from unit economics.",
      ],
      kill_switch_condition: "Monthly net burn exceeds 1.35x budget for 2 consecutive cycles.",
      recommended_fix: "Enforce cloud spend alerts at 50%/80% and require 50% pilot deposits.",
    },
    {
      id: "yearly_ops",
      role: "Yearly Ops",
      domain: "Yearly Maintenance / Renewals",
      verdict: hasHardware || brutal ? "RISK" : "PASS",
      confidence: 0.85,
      memo: "Annual domain, TLS, franchise tax, and dependency-patching obligations hit simultaneously if unbudgeted.",
      blind_spots: [
        "Annual SaaS renewals cluster in Q4 without a dedicated sinking fund.",
        "No scheduled dependency-patching window for runtime upgrades.",
      ],
      kill_switch_condition: "Expired production TLS cert or missed annual tax filing.",
      recommended_fix: "Automate renewal alerts 30 days out and reserve 8% for infra maintenance.",
    },
    {
      id: "revenue_gtm",
      role: "Revenue & GTM",
      domain: "Revenue / GTM",
      verdict: hasMarketplace || brutal ? "RISK" : "PASS",
      confidence: 0.87,
      memo: "Broad positioning stalls outbound; solo founders win by locking 5 paid design partners in one narrow vertical.",
      blind_spots: [
        "Value proposition lacks a quantifiable 10x ROI anchor for design partners.",
      ],
      kill_switch_condition: "Zero paid conversions after 25 qualified discovery calls.",
      recommended_fix: "Launch concierge onboarding for 5 paid design partners at $99–$299/mo.",
    },
    {
      id: "user_edge",
      role: "User Edge-Cases",
      domain: "Real-Time User Edge-Cases",
      verdict: "RISK",
      confidence: 0.89,
      memo: "First-60-second empty states and flaky mobile connections cause 60%+ silent activation drop-off.",
      blind_spots: [
        "Empty-state screens fail to demonstrate value before user uploads data.",
        "Duplicate submissions on slow 3G/4G create orphan database records.",
      ],
      kill_switch_condition: "Day-1 activation rate < 20% or > 5% unhandled client exceptions.",
      recommended_fix: "Ship one-click sample presets and idempotency keys on all mutations.",
    },
  ];

  const baseBurn = Math.max(250, Math.round(req.monthly_budget_usd * 0.78));
  const readiness = computeDynamicReadiness(active_agents, []);

  return {
    simulation_id: 0,
    project_title: `${req.pitch.split(" ").slice(0, 5).join(" ")} (${req.venture_type})`,
    overall_readiness_score: readiness,
    executive_summary: `CEO Synthesis (${strictness === "brutal" ? "Brutal Investor" : "Balanced"} Mode): 7-domain audit complete.`,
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
    const rev = Math.round(baseBurn * (yr === 1 ? 0.25 : Math.pow(1.18, yr) * 0.88));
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
    throw new Error(`API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const simulator = {
  simulate: async (
    payload: SimulateRequest,
    strictness: StrictnessMode = "balanced"
  ): Promise<SimulateResponse> => {
    try {
      const res = await apiFetch<SimulateResponse>("/api/simulate", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (strictness === "brutal") {
        return buildLocalFallbackSimulation(payload, "brutal");
      }
      return res;
    } catch {
      return buildLocalFallbackSimulation(payload, strictness);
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
        speaker: "CEO Companion",
        reply: `For ${payload.project_title} (${payload.overall_readiness_score}/100 readiness), resolve any BLOCK verdicts in SecOps/CFO before scaling acquisition.`,
        referenced_agents: ["Monthly Budget", "SecOps & AI Guard"],
      };
    }
  },
};
