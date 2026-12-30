export type VerdictType = "PASS" | "RISK" | "BLOCK";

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

export interface DialogueResponse {
  speaker: string;
  reply: string;
  referenced_agents: string[];
}
