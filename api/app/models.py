from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_title: Mapped[str] = mapped_column(String(160), nullable=False)
    pitch_text: Mapped[str] = mapped_column(Text, nullable=False)
    monthly_budget_usd: Mapped[float] = mapped_column(Float, nullable=False)
    target_users: Mapped[str] = mapped_column(String(160), nullable=False)
    overall_readiness_score: Mapped[float] = mapped_column(Float, nullable=False)
    payload_json: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
