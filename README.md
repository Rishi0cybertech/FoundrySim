# FoundrySim — 3D Real-Time Startup Simulation & Multi-Agent Reality-Check Platform

FoundrySim is an Architectural War Room & Executive Product Studio that stress-tests startup pitches using 7 deterministic specialist agents around an interactive matte 3D boardroom table.

## Stack

- **Frontend (`/web`)**: Next.js (App Router, TypeScript, Tailwind CSS), React Three Fiber (`three`, `@react-three/fiber`, `@react-three/drei`), Framer Motion, Lucide Icons.
- **Backend (`/api`)**: Python FastAPI, Pydantic v2, SQLAlchemy + SQLite (`foundrysim.db` local fallback for instant offline execution).

## Quick Start

### 1. Backend (FastAPI)
```bash
cd api
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```
- Swagger Docs: `http://localhost:8000/docs`
- Unit Tests: `.venv/bin/pytest -v`

### 2. Frontend (Next.js)
```bash
cd web
npm install --legacy-peer-deps
npm run dev
```
Open `http://localhost:3000`.

## Core Routes
- `/` — Pitch Intake + Live 3D Boardroom Preview + One-Click Venture Presets (SaaS, Hardware/IoT, Marketplace)
- `/war-room` — Live Simulation Console (CEO Dialogue, 3D Council Table with Debate Arcs, Specialist Audit Drawer)
- `/audit` — 7-Domain Solo-Founder Reality Check (`PASS` | `RISK` | `BLOCK` filterable matrix)
- `/timeline` — Day-1 to Day-90 War-Room Simulation Scrubber
