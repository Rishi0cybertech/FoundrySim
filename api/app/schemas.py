from typing import Literal
from pydantic import BaseModel, Field

VerdictType = Literal["PASS", "RISK", "BLOCK"]


class SimulateRequest(BaseModel):
    pitch: str = Field(min_length=10, description="Startup idea, product, and constraints")
    monthly_budget_usd: float = Field(default=1500.0, ge=0)
    target_users: str = Field(default="Early-stage B2B teams", min_length=2)
    venture_type: str = Field(default="SaaS")


class SpecialistVerdict(BaseModel):
    id: str
    role: str
    domain: str
    verdict: VerdictType
    confidence: float = Field(ge=0.0, le=1.0)
    memo: str
    blind_spots: list[str]
    kill_switch_condition: str
    recommended_fix: str


class DebateLink(BaseModel):
    source_id: str
    target_id: str
    topic: str
    severity: Literal["amber", "navy"]


class TimelineMilestone(BaseModel):
    day: int
    phase: str
    title: str
    event_type: Literal["MVP_CUT", "BURN_SHOCK", "TRAFFIC_SPIKE", "LAUNCH_GATE"]
    risk_score: int = Field(ge=0, le=100)
    projected_runway_months: float
    projected_burn_usd: float
    description: str
    mitigation: str


class SimulateResponse(BaseModel):
    simulation_id: int | None = None
    project_title: str
    overall_readiness_score: float = Field(ge=0.0, le=100.0)
    executive_summary: str
    active_agents: list[SpecialistVerdict]
    timeline_milestones: list[TimelineMilestone]
    debates: list[DebateLink]


class DialogueRequest(BaseModel):
    simulation_id: int | None = None
    question: str = Field(min_length=2)
    project_title: str = "Venture"
    overall_readiness_score: float = 70.0


class DialogueResponse(BaseModel):
    speaker: str
    reply: str
    referenced_agents: list[str]


class JourneySimRequest(BaseModel):
    pitch: str = Field(min_length=5)
    horizon_years: Literal[2, 3, 5, 7, 10] = 5
    monthly_budget_usd: float = Field(default=1800.0, ge=0)
    target_region: str = "North America"


class JourneyStageGate(BaseModel):
    year: int
    stage: str
    monthly_burn_usd: float
    monthly_revenue_usd: float
    active_users: int
    user_reaction: str
    hiring_infra_bottleneck: str
    kill_switch_trigger: str
    risk_score: int = Field(ge=0, le=100)


class MarketHistoryPoint(BaseModel):
    year: int
    series_type: Literal["Historical", "Projected"]
    regime: str
    demand_index: float
    cost_index: float
    risk_adjusted_tam_b: float


class JourneySimResponse(BaseModel):
    project_title: str
    horizon_years: int
    target_region: str
    risk_adjusted_tam_b: float
    cagr_pct: float
    stage_gates: list[JourneyStageGate]
    market_series_20y: list[MarketHistoryPoint]
