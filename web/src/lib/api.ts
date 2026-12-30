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
    label: "SaaS",
    payload: {
      pitch:
        "B2B AI contract-review copilot for solo attorneys with Stripe billing, PDF upload, and automated clause risk alerts.",
      monthly_budget_usd: 1800,
      target_users: "Solo attorneys & 2–5 person law firms",
      venture_type: "SaaS",
    },
  },
  {
    label: "Hardware",
    payload: {
      pitch:
        "Solar-powered LoRaWAN soil moisture & NPK hardware sensor node for commercial orchards with cellular cloud telemetry.",
      monthly_budget_usd: 1400,
      target_users: "Commercial orchard operators",
      venture_type: "Hardware/IoT",
    },
  },
  {
    label: "Marketplace",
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
  const hasAi =
    p.includes("ai") || p.includes("llm") || p.includes("copilot");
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
      role: "Brand & Legal",
      domain: "Brand / Domain / Legal",
      verdict: hasHardware || hasHealthOrPii ? "RISK" : "PASS",
      confidence: 0.88,
      memo: "Standardize clickwrap Terms of Service and verify trademark clearance prior to paid acquisition.",
      blind_spots: [
        "No USPTO/domain defensive check logged.",
        "Missing B2B pilot limitation-of-liability cap.",
      ],
      kill_switch_condition: "Cease-and-desist on primary brand mark.",
      recommended_fix: "Clear trademark class and ship capped-liability MSA.",
    },
    {
      id: "database_infra",
      role: "Database & Infra",
      domain: "Database / Infra",
      verdict: hasHardware ? "RISK" : "PASS",
      confidence: 0.9,
      memo: "Architecture sustains 1,000 MAU with stateless API and automated point-in-time recovery.",
      blind_spots: [
        "Single-region primary database without tested PITR restore.",
        "Missing rate-limiter on bursty webhook endpoints.",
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
      role: "Budget & Burn CFO",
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
      role: "Revenue & GTM",
      domain: "Revenue / GTM",
      verdict: p.includes("marketplace") ? "RISK" : "PASS",
      confidence: 0.87,
      memo: "Narrow ICP to a single beachhead vertical; avoid freemium until Day-30 retention exceeds 40%.",
      blind_spots: [
        "Value proposition lacks a 10x ROI anchor for the first 10 design partners.",
      ],
      kill_switch_condition: "Zero paid conversions after 25 qualified discovery calls.",
      recommended_fix: "Launch concierge onboarding for 5 paid design partners.",
    },
    {
      id: "user_edge",
      role: "User & Edge-Case",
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
    overall_readiness_score: cfoVerdict === "BLOCK" || secVerdict === "BLOCK" ? 59.5 : 76.5,
    executive_summary:
      "Chief of Staff Synthesis (Local Fallback): 7-domain audit completed with deterministic guardrails.",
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
        phase: "Day 1 · Architecture Lock",
        title: "Scope Cut & Core Wedge Freeze",
        event_type: "MVP_CUT",
        risk_score: 26,
        projected_runway_months: 12.0,
        projected_burn_usd: baseBurn,
        description: "Cut 40% of secondary features; lock single-tenant MVP wedge.",
        mitigation: "Ship with 1-click sample preset and automated DB backup.",
      },
      {
        day: 30,
        phase: "Day 30 · Burn-Rate Shock",
        title: "API / Infra Usage Spike (+38% Burn)",
        event_type: "BURN_SHOCK",
        risk_score: 48,
        projected_runway_months: 9.4,
        projected_burn_usd: Math.round(baseBurn * 1.38),
        description: "Unthrottled retries push monthly spend past CFO threshold.",
        mitigation: "Trigger hard quota cap at 80% budget.",
      },
      {
        day: 60,
        phase: "Day 60 · Launch-Day Traffic Spike",
        title: "10x Concurrent Launch Surge",
        event_type: "TRAFFIC_SPIKE",
        risk_score: 42,
        projected_runway_months: 10.2,
        projected_burn_usd: Math.round(baseBurn * 1.2),
        description: "Launch drives 10x concurrent requests and webhook bursts.",
        mitigation: "Edge caching + connection pooling + fallback queue.",
      },
      {
        day: 90,
        phase: "Day 90 · Institutional Readiness",
        title: "Unit Economics & Renewal Audit",
        event_type: "LAUNCH_GATE",
        risk_score: 18,
        projected_runway_months: 14.5,
        projected_burn_usd: Math.round(baseBurn * 0.95),
        description: "Gross margin stabilized >72%; annual renewals budgeted.",
        mitigation: "Lock Q2 growth budget to net-new MRR.",
      },
    ],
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
      return buildLocalFallbackSimulation(VENTURE_PRESETS[0].payload);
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
        speaker: "Head Agent (CEO / Chief of Staff)",
        reply: `For ${payload.project_title} (${payload.overall_readiness_score}/100 readiness), prioritize resolving any BLOCK verdicts in SecOps/CFO before scaling acquisition.`,
        referenced_agents: ["Budget & Burn CFO", "SecOps & AI Guard"],
      };
    }
  },
};
