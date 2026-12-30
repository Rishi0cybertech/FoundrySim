import re
from app.schemas import (
    DebateLink,
    DialogueRequest,
    DialogueResponse,
    JourneySimRequest,
    JourneySimResponse,
    JourneyStageGate,
    MarketHistoryPoint,
    SimulateRequest,
    SimulateResponse,
    SpecialistVerdict,
    TimelineMilestone,
)


def _derive_title(pitch: str, venture_type: str) -> str:
    cleaned = re.sub(r"\s+", " ", pitch.strip())
    words = cleaned.split(" ")[:6]
    snippet = " ".join(words).rstrip(".,;:")
    if len(snippet) < 8:
        return f"{venture_type} Venture Simulation"
    return f"{snippet} ({venture_type})"


def run_simulation_engine(req: SimulateRequest) -> SimulateResponse:
    p = req.pitch.lower()
    budget = req.monthly_budget_usd
    vtype = req.venture_type.lower()

    has_ai = any(k in p for k in ["ai", "llm", "gpt", "agent", "ml", "model", "copilot"])
    has_payments = any(k in p for k in ["pay", "stripe", "escrow", "marketplace", "fintech", "billing", "subscription"])
    has_hardware = any(k in p for k in ["hardware", "iot", "sensor", "device", "firmware", "drone", "pcb"]) or "hardware" in vtype
    has_marketplace = any(k in p for k in ["marketplace", "two-sided", "buyers and sellers", "vendors"]) or "marketplace" in vtype
    has_health_or_pii = any(k in p for k in ["health", "hipaa", "medical", "kyc", "pii", "student", "children"])

    low_budget = budget < 600
    tight_budget = budget < 1800

    # 1. Brand & Legal
    legal_verdict = "RISK" if (has_health_or_pii or has_marketplace or has_hardware) else "PASS"
    legal_conf = 0.86 if legal_verdict == "PASS" else 0.91
    legal_spots = [
        "No trademark clearance or .com/.ai domain defensive check logged.",
        "Missing Terms of Service limitation-of-liability cap for B2B pilot users.",
    ]
    if has_health_or_pii:
        legal_spots.append("Unresolved DPA / PII data-residency consent flow before onboarding.")
    if has_hardware:
        legal_spots.append("FCC/CE certification timeline not factored into pre-order terms.")

    a_legal = SpecialistVerdict(
        id="brand_legal",
        role="Brand & Legal",
        domain="Brand / Domain / Legal",
        verdict=legal_verdict,
        confidence=legal_conf,
        memo=(
            "Entity formation, IP assignment, and pilot MSA templates must precede paid acquisition."
            if legal_verdict == "RISK"
            else "Low regulatory friction for initial B2B beta; standardize clickwrap ToS before launch."
        ),
        blind_spots=legal_spots,
        kill_switch_condition="Cease-and-desist on primary brand name or uncertified hardware shipment.",
        recommended_fix="Lock Delaware/local LLC, run USPTO/MCA trademark screen, and ship Stripe Atlas + Termly ToS.",
    )

    # 2. Database & Infra
    infra_verdict = "RISK" if (has_hardware or has_marketplace or low_budget) else "PASS"
    infra_spots = [
        "Single-region primary DB without automated point-in-time recovery (PITR) tested.",
        "No connection pooling or rate-limiter in front of bursty webhook endpoints.",
    ]
    if has_hardware:
        infra_spots.append("Telemetry ingestion spike from offline IoT devices reconnecting simultaneously.")
    a_infra = SpecialistVerdict(
        id="database_infra",
        role="Database & Infra",
        domain="Database / Infra",
        verdict=infra_verdict,
        confidence=0.89,
        memo=(
            "Architecture is feasible for 1,000 MAU if stateless API + managed Postgres/SQLite WAL is enforced."
        ),
        blind_spots=infra_spots,
        kill_switch_condition="p95 API latency > 2.5s under 200 concurrent users or unbacked schema migration.",
        recommended_fix="Enable daily automated DB snapshots, PgBouncer/WAL mode, and Cloudflare rate-limiting.",
    )

    # 3. SecOps & AI Guard
    sec_verdict = "BLOCK" if (has_ai and has_health_or_pii) else ("RISK" if (has_ai or has_payments) else "PASS")
    sec_spots = [
        "Prompt-injection / untrusted user input sanitization not isolated from tool execution.",
    ] if has_ai else ["Missing RBAC tenant-isolation integration tests on API routes."]
    if has_payments:
        sec_spots.append("Webhook signature verification & idempotency keys missing on billing callbacks.")
    if has_health_or_pii:
        sec_spots.append("PII fields sent to third-party LLM endpoints without redaction proxy.")

    a_secops = SpecialistVerdict(
        id="secops_ai",
        role="SecOps & AI Guard",
        domain="Security / AI Guardrails",
        verdict=sec_verdict,
        confidence=0.94 if sec_verdict == "BLOCK" else 0.88,
        memo=(
            "BLOCKED: Sensitive PII/health context cannot traverse unredacted LLM pipelines."
            if sec_verdict == "BLOCK"
            else "Enforce strict Zod/Pydantic output validation and secret rotation before public beta."
        ),
        blind_spots=sec_spots,
        kill_switch_condition="Cross-tenant data leak, leaked API key, or unguarded LLM token-drain loop.",
        recommended_fix="Add PII redaction middleware, strict per-user token/rate quotas, and OWASP API checks.",
    )

    # 4. Budget & Burn CFO
    cfo_verdict = "BLOCK" if (has_hardware and budget < 3000) else ("RISK" if (tight_budget or has_ai) else "PASS")
    cfo_spots = [
        f"Monthly budget (${budget:,.0f}/mo) leaves <15% buffer for unbudgeted LLM/cloud egress spikes.",
        "Solo-founder opportunity cost and CAC payback period (>6 months) omitted from unit economics.",
    ]
    if has_hardware and budget < 3000:
        cfo_spots.append("BOM tooling, enclosure prototyping, and 30% defect buffer exceed stated monthly budget.")

    a_cfo = SpecialistVerdict(
        id="budget_cfo",
        role="Budget & Burn CFO",
        domain="Monthly Budget & Burn",
        verdict=cfo_verdict,
        confidence=0.93,
        memo=(
            f"Hard stop: ${budget:,.0f}/mo cannot fund hardware BOM + inventory cycles without pre-orders."
            if cfo_verdict == "BLOCK"
            else f"At ${budget:,.0f}/mo, cap fixed SaaS tooling under $250/mo and gate paid ads until 5 paying logos."
        ),
        blind_spots=cfo_spots,
        kill_switch_condition="Monthly net burn exceeds 1.35x budget for 2 consecutive cycles without MRR growth.",
        recommended_fix="Enforce hard cloud spend alerts at 50%/80%, cut non-core SaaS, and require 50% pilot deposits.",
    )

    # 5. Yearly Ops
    ops_verdict = "RISK" if (has_hardware or has_marketplace) else "PASS"
    a_ops = SpecialistVerdict(
        id="yearly_ops",
        role="Yearly Ops",
        domain="Yearly Maintenance / Renewals",
        verdict=ops_verdict,
        confidence=0.84,
        memo="Annualized SSL, domain, SOC2-lite, tax filing, and dependency-upgrade cadences mapped.",
        blind_spots=[
            "Annual SaaS/API renewals cluster in Q4 without a dedicated sinking fund.",
            "No scheduled dependency-patching window; risk of breaking runtime deprecations.",
        ],
        kill_switch_condition="Expired production TLS/API cert or missed annual franchise tax filing.",
        recommended_fix="Automate renewal calendar alerts 30 days out and allocate 8% of revenue to infra maintenance.",
    )

    # 6. Revenue & GTM
    gtm_verdict = "RISK" if (has_marketplace or "free" in p) else "PASS"
    gtm_spots = [
        "Cold-start chicken-and-egg liquidity risk on supply vs. demand onboarding.",
    ] if has_marketplace else [
        "Value proposition lacks a quantifiable 10x ROI anchor for the first 10 design partners.",
    ]
    a_gtm = SpecialistVerdict(
        id="revenue_gtm",
        role="Revenue & GTM",
        domain="Revenue / GTM",
        verdict=gtm_verdict,
        confidence=0.87,
        memo=(
            "Narrow ICP to a single beachhead vertical; avoid freemium until unit retention > 40% at Day 30."
        ),
        blind_spots=gtm_spots,
        kill_switch_condition="Zero paid conversions after 25 qualified discovery calls.",
        recommended_fix="Launch concierge onboarding for 5 paid design partners at $99–$299/mo before self-serve.",
    )

    # 7. User & Edge-Case
    edge_verdict = "RISK" if (has_hardware or has_ai or has_marketplace) else "PASS"
    a_edge = SpecialistVerdict(
        id="user_edge",
        role="User & Edge-Case",
        domain="Real-Time User Edge-Cases",
        verdict=edge_verdict,
        confidence=0.88,
        memo="First-60-second onboarding drop-off and flaky mobile network states need deterministic fallbacks.",
        blind_spots=[
            "Empty-state & cold-start screens fail to demonstrate value before user uploads data.",
            "Duplicate form submissions on slow 3G/4G connections create orphan records.",
        ],
        kill_switch_condition="Day-1 activation rate < 20% or > 5% unhandled client exceptions.",
        recommended_fix="Ship one-click sample presets, optimistic UI with idempotency keys, and offline retry queue.",
    )

    agents = [a_legal, a_infra, a_secops, a_cfo, a_ops, a_gtm, a_edge]

    # Compute overall readiness score (0-100)
    score = 86.0
    for ag in agents:
        if ag.verdict == "BLOCK":
            score -= 18.0
        elif ag.verdict == "RISK":
            score -= 6.5
    if low_budget:
        score -= 5.0
    score = max(18.0, min(96.0, round(score, 1)))

    # Adversarial debate links for 3D War Room
    debates = [
        DebateLink(
            source_id="revenue_gtm",
            target_id="budget_cfo",
            topic="GTM Paid Acquisition vs. Burn Cap",
            severity="amber" if cfo_verdict != "PASS" else "navy",
        ),
        DebateLink(
            source_id="secops_ai",
            target_id="revenue_gtm",
            topic="Launch Speed vs. Security Guardrails",
            severity="amber" if sec_verdict in ("BLOCK", "RISK") else "navy",
        ),
        DebateLink(
            source_id="database_infra",
            target_id="user_edge",
            topic="Burst Concurrency vs. Offline UX",
            severity="navy",
        ),
    ]

    # Day-1 to Day-90 War-Room Timeline
    base_burn = max(250.0, round(budget * 0.78, 0))
    runway_base = 12.0 if budget >= 1500 else 7.5
    milestones = [
        TimelineMilestone(
            day=1,
            phase="Day 1 · Architecture Lock",
            title="Scope Cut & Core Wedge Freeze",
            event_type="MVP_CUT",
            risk_score=max(15, int(100 - score)),
            projected_runway_months=runway_base,
            projected_burn_usd=base_burn,
            description="Cut 40% of non-essential secondary features; lock single-tenant MVP wedge and clickwrap legal.",
            mitigation="Ship with 1-click sample preset and automated SQLite/Postgres backup.",
        ),
        TimelineMilestone(
            day=15,
            phase="Day 15 · Alpha Stress Test",
            title="First 5 Design Partners Onboarded",
            event_type="LAUNCH_GATE",
            risk_score=max(18, int(100 - score + 4)),
            projected_runway_months=round(runway_base - 0.5, 1),
            projected_burn_usd=round(base_burn * 1.05, 0),
            description="Real users expose edge-case empty states and latency spikes on cold starts.",
            mitigation="Add idempotency keys and pre-warmed cache on primary dashboard.",
        ),
        TimelineMilestone(
            day=30,
            phase="Day 30 · Burn-Rate Shock",
            title="API / Infra Usage Spike (+38% Burn)",
            event_type="BURN_SHOCK",
            risk_score=min(92, int(100 - score + 16)),
            projected_runway_months=round(max(2.5, runway_base - 2.1), 1),
            projected_burn_usd=round(base_burn * 1.38, 0),
            description="Unthrottled background jobs or LLM retries push monthly spend past CFO threshold.",
            mitigation="Trigger CFO hard quota cap at 80% budget and enforce per-tenant rate limits.",
        ),
        TimelineMilestone(
            day=45,
            phase="Day 45 · Monetization Gate",
            title="Paid Pilot Conversion Check",
            event_type="MVP_CUT",
            risk_score=max(20, int(100 - score + 6)),
            projected_runway_months=round(max(3.0, runway_base - 1.4), 1),
            projected_burn_usd=round(base_burn * 1.12, 0),
            description="Kill free-tier abuse; convert 3–5 active design partners to paid monthly contracts.",
            mitigation="Require upfront annual/quarterly pilot commitment with clear SLA.",
        ),
        TimelineMilestone(
            day=60,
            phase="Day 60 · Launch-Day Traffic Spike",
            title="10x Concurrent Launch Surge",
            event_type="TRAFFIC_SPIKE",
            risk_score=min(88, int(100 - score + 12)),
            projected_runway_months=round(max(3.5, runway_base - 1.0), 1),
            projected_burn_usd=round(base_burn * 1.24, 0),
            description="Product Hunt / social launch drives 10x concurrent requests and webhook bursts.",
            mitigation="Edge caching + connection pooling + graceful fallback queue.",
        ),
        TimelineMilestone(
            day=90,
            phase="Day 90 · Institutional Readiness",
            title="Unit Economics & Renewal Audit",
            event_type="LAUNCH_GATE",
            risk_score=max(12, int(100 - score - 8)),
            projected_runway_months=round(runway_base + 2.5, 1),
            projected_burn_usd=round(base_burn * 0.95, 0),
            description="Gross margin stabilized >72%; annual compliance and infra renewals budgeted.",
            mitigation="Lock Q2 growth budget strictly to net-new MRR expansion.",
        ),
    ]

    blocks = [a.role for a in agents if a.verdict == "BLOCK"]
    risks = [a.role for a in agents if a.verdict == "RISK"]
    summary = (
        f"Chief of Staff Synthesis: Overall readiness {score}/100. "
        + (f"BLOCKED by {', '.join(blocks)}. " if blocks else "No hard BLOCKs detected. ")
        + (f"Active RISK flags in {', '.join(risks)}." if risks else "All 7 domains cleared.")
    )

    return SimulateResponse(
        project_title=_derive_title(req.pitch, req.venture_type),
        overall_readiness_score=score,
        executive_summary=summary,
        active_agents=agents,
        timeline_milestones=milestones,
        debates=debates,
    )


def generate_ceo_dialogue(req: DialogueRequest) -> DialogueResponse:
    q = req.question.lower()
    if any(k in q for k in ["budget", "burn", "cost", "money", "runway", "cfo"]):
        return DialogueResponse(
            speaker="Head Agent (CEO / Chief of Staff)",
            reply=(
                f"For {req.project_title}, the Budget & Burn CFO recommends capping fixed infra under 25% of monthly budget "
                "and gating paid acquisition until 5 design partners convert. Cutting non-core features on Day 1 extends runway by ~2.5 months."
            ),
            referenced_agents=["Budget & Burn CFO", "Revenue & GTM"],
        )
    if any(k in q for k in ["security", "ai", "pii", "block", "legal", "gdpr"]):
        return DialogueResponse(
            speaker="Head Agent (CEO / Chief of Staff)",
            reply=(
                "SecOps & AI Guard and Brand & Legal are aligned: isolate untrusted inputs, add PII redaction before model calls, "
                "and ship a capped-liability ToS before opening self-serve signups."
            ),
            referenced_agents=["SecOps & AI Guard", "Brand & Legal"],
        )
    if any(k in q for k in ["scale", "traffic", "database", "infra", "launch", "day 60"]):
        return DialogueResponse(
            speaker="Head Agent (CEO / Chief of Staff)",
            reply=(
                "Database & Infra and User & Edge-Case flagged burst concurrency at Day 60. Enable connection pooling, "
                "idempotency keys on forms/webhooks, and automated daily snapshots before launch day."
            ),
            referenced_agents=["Database & Infra", "User & Edge-Case"],
        )
    return DialogueResponse(
        speaker="Head Agent (CEO / Chief of Staff)",
        reply=(
            f"At {req.overall_readiness_score}/100 readiness for {req.project_title}, my priority order is: "
            "(1) resolve any BLOCK verdicts in SecOps/CFO, (2) lock 5 paid design partners via Revenue & GTM, "
            "and (3) stress-test Day-30 burn and Day-60 traffic spikes on the Timeline."
        ),
        referenced_agents=["Budget & Burn CFO", "SecOps & AI Guard", "Revenue & GTM"],
    )


def run_journey_simulation(req: JourneySimRequest) -> JourneySimResponse:
    p = req.pitch.lower()
    is_ai = any(k in p for k in ["ai", "llm", "copilot", "agent"])
    is_hw = any(k in p for k in ["hardware", "iot", "sensor", "device"])
    base_burn = max(400.0, req.monthly_budget_usd * 0.85)

    gates: list[JourneyStageGate] = []
    for yr in range(1, req.horizon_years + 1):
        rev = round(base_burn * (0.25 if yr == 1 else (1.15 ** yr) * 0.85), 0)
        burn = round(base_burn * (1.0 + (yr - 1) * (0.45 if is_hw else 0.28)), 0)
        users = int(120 * (2.6 ** (yr - 1)))
        if yr == 1:
            stage = "Wedge Validation & Design Partners"
            reaction = "High curiosity; early churn if onboarding > 90 seconds."
            bottleneck = "Solo-founder context switching between support and shipping."
            kill_switch = "Zero paid renewals by Month 4."
            risk = 58 if is_hw else 42
        elif yr == 2:
            stage = "Repeatable GTM & Unit Economics"
            reaction = "Power users demand RBAC, audit logs, and SLA guarantees."
            bottleneck = "First full-time Full-Stack / Infra hire + DB read replicas."
            kill_switch = "Net Dollar Retention < 90% or CAC payback > 14 months."
            risk = 46
        elif yr <= 4:
            stage = "Multi-Region Scale & Compliance"
            reaction = "Procurement teams block deals without SOC2 & PII redaction."
            bottleneck = "SecOps compliance overhead + customer success staffing."
            kill_switch = "Gross margin drops below 62% due to unthrottled compute."
            risk = 38
        else:
            stage = "Category Expansion & M&A Optionality"
            reaction = "Enterprise accounts expect multi-product workflows."
            bottleneck = "Middle-management coordination & multi-year infra contracts."
            kill_switch = "Annualized growth slows below 25% YoY."
            risk = 28

        gates.append(
            JourneyStageGate(
                year=yr,
                stage=stage,
                monthly_burn_usd=burn,
                monthly_revenue_usd=rev,
                active_users=users,
                user_reaction=reaction,
                hiring_infra_bottleneck=bottleneck,
                kill_switch_trigger=kill_switch,
                risk_score=risk,
            )
        )

    # 20-Year Historical Basis (2006-2025) + Projected Horizon (2026+)
    market_series: list[MarketHistoryPoint] = []
    hist_regimes = {
        2008: "GFC Credit Contraction",
        2009: "GFC Credit Contraction",
        2012: "Cloud & Mobile Expansion",
        2015: "SaaS Compression",
        2020: "Remote Digitization Shock",
        2021: "Zero-Rate Liquidity Peak",
        2022: "Rate-Hike Efficiency Reset",
        2023: "Rate-Hike Efficiency Reset",
        2024: "AI Infrastructure Cycle",
        2025: "AI Infrastructure Cycle",
    }
    for idx, yr in enumerate(range(2006, 2026)):
        regime = hist_regimes.get(yr, "Steady Compounding")
        shock = -14.0 if yr in (2008, 2009, 2022) else (18.0 if yr in (2021, 2024, 2025) else 0.0)
        demand = round(52.0 + idx * 3.1 + shock, 1)
        cost = round(100.0 - idx * 1.4 + (10.0 if yr in (2022, 2023) else 0.0), 1)
        tam = round(1.8 + idx * 0.42 + (0.9 if is_ai and yr >= 2023 else 0.0), 2)
        market_series.append(
            MarketHistoryPoint(
                year=yr,
                series_type="Historical",
                regime=regime,
                demand_index=demand,
                cost_index=cost,
                risk_adjusted_tam_b=tam,
            )
        )

    last_demand = market_series[-1].demand_index
    last_cost = market_series[-1].cost_index
    last_tam = market_series[-1].risk_adjusted_tam_b
    for offset in range(1, req.horizon_years + 1):
        yr = 2025 + offset
        demand = round(last_demand * (1.09 ** offset), 1)
        cost = round(max(45.0, last_cost * (0.97 ** offset)), 1)
        tam = round(last_tam * (1.14 ** offset), 2)
        market_series.append(
            MarketHistoryPoint(
                year=yr,
                series_type="Projected",
                regime="Simulated Horizon",
                demand_index=demand,
                cost_index=cost,
                risk_adjusted_tam_b=tam,
            )
        )

    return JourneySimResponse(
        project_title=_derive_title(req.pitch, "Venture"),
        horizon_years=req.horizon_years,
        target_region=req.target_region,
        risk_adjusted_tam_b=market_series[-1].risk_adjusted_tam_b,
        cagr_pct=14.2 if is_ai else 11.4,
        stage_gates=gates,
        market_series_20y=market_series,
    )
