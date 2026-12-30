from app.engine import run_simulation_engine
from app.schemas import SimulateRequest


def test_simulate_returns_7_agents_and_valid_contract():
    res = run_simulation_engine(
        SimulateRequest(
            pitch="AI medical triage assistant with HIPAA PII patient intake and Stripe subscriptions",
            monthly_budget_usd=1200,
            target_users="Independent clinics",
            venture_type="SaaS",
        )
    )
    assert res.project_title
    assert 0 <= res.overall_readiness_score <= 100
    assert len(res.active_agents) == 7
    assert len(res.timeline_milestones) == 6
    secops = next(a for a in res.active_agents if a.id == "secops_ai")
    assert secops.verdict == "BLOCK"


def test_hardware_low_budget_triggers_cfo_block():
    res = run_simulation_engine(
        SimulateRequest(
            pitch="Smart IoT agricultural soil sensor hardware device with cellular telemetry",
            monthly_budget_usd=800,
            target_users="Commercial farms",
            venture_type="Hardware/IoT",
        )
    )
    cfo = next(a for a in res.active_agents if a.id == "budget_cfo")
    assert cfo.verdict == "BLOCK"
