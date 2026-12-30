export type VerdictType = "PASS" | "RISK" | "BLOCK";
export type ThemeName = "sky-night" | "desert";
export type HorizonYears = 2 | 3 | 5 | 7 | 10;

export interface SimulateRequest {
  pitch: string;
  monthly_budget_usd: number;
  target_users: string;
  venture_type: string;
}

export interface SpecialistVerdict {
  id: string;
  role: string;
  domain: string;
  verdict: VerdictType;
  confidence: number;
  memo: string;
  blind_spots: string[];
  kill_switch_condition: string;
  recommended_fix: string;
}

export interface DebateLink {
  source_id: string;
  target_id: string;
  topic: string;
  severity: "amber" | "navy";
}

export interface TimelineMilestone {
  day: number;
  phase: string;
  title: string;
  event_type: "MVP_CUT" | "BURN_SHOCK" | "TRAFFIC_SPIKE" | "LAUNCH_GATE";
  risk_score: number;
  projected_runway_months: number;
  projected_burn_usd: number;
  description: string;
  mitigation: string;
}

export interface SimulateResponse {
  simulation_id?: number | null;
  project_title: string;
  overall_readiness_score: number;
  executive_summary: string;
  active_agents: SpecialistVerdict[];
  timeline_milestones: TimelineMilestone[];
  debates: DebateLink[];
}

export interface JourneySimRequest {
  pitch: string;
  horizon_years: HorizonYears;
  monthly_budget_usd: number;
  target_region: string;
}

export interface JourneyStageGate {
  year: number;
  stage: string;
  monthly_burn_usd: number;
  monthly_revenue_usd: number;
  active_users: number;
  user_reaction: string;
  hiring_infra_bottleneck: string;
  kill_switch_trigger: string;
  risk_score: number;
}

export interface MarketHistoryPoint {
  year: number;
  series_type: "Historical" | "Projected";
  regime: string;
  demand_index: number;
  cost_index: number;
  risk_adjusted_tam_b: number;
}

export interface JourneySimResponse {
  project_title: string;
  horizon_years: HorizonYears;
  target_region: string;
  risk_adjusted_tam_b: float_num;
  cagr_pct: number;
  stage_gates: JourneyStageGate[];
  market_series_20y: MarketHistoryPoint[];
}

type float_num = number;

export interface DialogueResponse {
  speaker: string;
  reply: string;
  referenced_agents: string[];
}
