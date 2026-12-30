import json
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine, get_db
from app.engine import (
    generate_ceo_dialogue,
    run_journey_simulation,
    run_simulation_engine,
)
from app.models import SimulationRun
from app.schemas import (
    DialogueRequest,
    DialogueResponse,
    JourneySimRequest,
    JourneySimResponse,
    SimulateRequest,
    SimulateResponse,
)


DEFAULT_PRESET = SimulateRequest(
    pitch="B2B AI contract-review copilot for solo attorneys with Stripe billing, PDF upload, and automated clause risk alerts.",
    monthly_budget_usd=1800,
    target_users="Solo attorneys & 2-5 person law firms",
    venture_type="SaaS",
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(SimulationRun).count() == 0:
            res = run_simulation_engine(DEFAULT_PRESET)
            run = SimulationRun(
                project_title=res.project_title,
                pitch_text=DEFAULT_PRESET.pitch,
                monthly_budget_usd=DEFAULT_PRESET.monthly_budget_usd,
                target_users=DEFAULT_PRESET.target_users,
                overall_readiness_score=res.overall_readiness_score,
                payload_json=res.model_dump_json(),
            )
            db.add(run)
            db.commit()
    finally:
        db.close()
    yield


app = FastAPI(
    title="FoundrySim API",
    version="1.0.0",
    description="FoundrySim: 3D Real-Time Startup Simulation & Multi-Agent Reality-Check API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "FoundrySim API"}


@app.post("/api/simulate", response_model=SimulateResponse)
def simulate_startup(req: SimulateRequest, db: Session = Depends(get_db)):
    res = run_simulation_engine(req)
    run = SimulationRun(
        project_title=res.project_title,
        pitch_text=req.pitch,
        monthly_budget_usd=req.monthly_budget_usd,
        target_users=req.target_users,
        overall_readiness_score=res.overall_readiness_score,
        payload_json=res.model_dump_json(),
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    res.simulation_id = run.id
    return res


@app.get("/api/simulations/latest", response_model=SimulateResponse)
def get_latest_simulation(db: Session = Depends(get_db)):
    latest = db.query(SimulationRun).order_by(SimulationRun.id.desc()).first()
    if not latest:
        return run_simulation_engine(DEFAULT_PRESET)
    data = json.loads(latest.payload_json)
    data["simulation_id"] = latest.id
    return SimulateResponse(**data)


@app.post("/api/dialogue", response_model=DialogueResponse)
def ceo_dialogue(req: DialogueRequest):
    return generate_ceo_dialogue(req)


@app.post("/api/journey-sim", response_model=JourneySimResponse)
def journey_simulation(req: JourneySimRequest):
    return run_journey_simulation(req)
