<div align="center">

# FoundrySim

### Real-Time Multi-Agent Startup Simulation & Reality-Check Platform

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-141414?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-0F2942?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.13-1E4D3B?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Recharts](https://img.shields.io/badge/Recharts-20Y_Analytics-B4532A?style=flat-square)](https://recharts.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-GPU_Transitions-C59B37?style=flat-square)](https://www.framer.com/motion/)

*Stress-test your venture thesis, monthly burn ceiling, and target geography against 7 deterministic specialist advisors—before writing line one.*

[CEO Chat (`/`)](#-core-experience) · [Journey Simulator (`/journey`)](#-210-year-journey-simulator) · [20Y Analytics (`/analytics`)](#-20-year-market-analytics) · [Theme Engine (`/settings`)](#-dual-theme-engine) · [Quick Start](#-quick-start)

</div>

---

## Architecture Overview

```mermaid
flowchart LR
  Founder["Welcome, Founder (/)<br/>Pitch · Budget · Region"] --> CEO["CEO Main Brain<br/>POST /api/simulate"]
  CEO --> A1["01 · Legal"]
  CEO --> A2["02 · Web / Full-Stack Dev"]
  CEO --> A3["03 · SecOps & AI Guard"]
  CEO --> A4["04 · Budget & Burn CFO"]
  CEO --> A5["05 · Yearly Ops"]
  CEO --> A6["06 · Revenue & GTM"]
  CEO --> A7["07 · Edge-Case"]
  CEO --> J["Journey Simulator<br/>POST /api/journey-sim"]
  J --> M["20-Year Historical Basis<br/>2006–2025 + Projected"]
```

---

## Core Experience

| Route | View | Purpose |
| :--- | :--- | :--- |
| **`/`** | **CEO Main Brain** | Executive `"Welcome, Founder"` welcome console with instant sample-idea chips, structured 4-card synthesis (`Scope & Wedge`, `Target Market`, `Blind Spots`, `Strengths`), and one-click `.md` audit export. |
| **`/journey`** | **Journey Simulator** | Horizon selector (`2Y`, `3Y`, `5Y`, `7Y`, `10Y`), Burn vs. Revenue Recharts area curve, interactive year scrubber, user reaction shifts, hiring/infra bottlenecks, and kill-switch triggers. |
| **`/analytics`** | **Market Analytics** | 20-year historical basis (`2006–2025`) vs. simulated projection (`2026+`) with macro regime split line, indexed demand/cost curves, and risk-adjusted TAM & CAGR readouts. |
| **`/agents`** | **Specialist Agents** | Dynamic specialist council spawned from your pitch with `PASS` / `RISK` / `BLOCK` verdicts, confidence scores, blind spots, and recommended fixes. |
| **`/audit`** | **7-Point Audit** | Filterable `ALL` / `BLOCK` / `RISK` / `PASS` reality-check matrix across all 7 operational domains. |
| **`/settings`** | **Theme Engine** | Instant **Sky Night** & **Desert** switcher persisted in `localStorage` via `data-theme` CSS variables. |

---

## 7-Specialist Reality-Check Matrix

| # | Specialist | Domain | Deterministic Guardrail Focus |
| :---: | :--- | :--- | :--- |
| **01** | **Legal** | Brand / Domain / Legal | Trademark clearance, clickwrap ToS, DPA/PII consent, hardware certification |
| **02** | **Web / Full-Stack Dev** | Database / Infra | Single-region PITR backups, connection pooling, webhook rate limits |
| **03** | **SecOps** | Security / AI Guardrails | `BLOCK` if PII/health data traverses unredacted LLM pipelines; token quotas |
| **04** | **CFO** | Monthly Budget & Burn | `BLOCK` if hardware BOM < `$3,000/mo`; cloud spend alerts & CAC payback |
| **05** | **Yearly Ops** | Maintenance / Renewals | Q4 SaaS renewal clustering, TLS expiry, dependency patching cadence |
| **06** | **GTM** | Revenue / GTM | Beachhead ICP focus, cold-start liquidity, 10x ROI anchor |
| **07** | **Edge-Case** | Real-Time User UX | First-60-second empty states, 3G/4G duplicate-submit idempotency |

---

## Dual Theme Engine

FoundrySim ships with two zero-glare, high-contrast palettes controlled via `html[data-theme="sky-night" | "desert"]`:

| Token | Sky Night (`data-theme="sky-night"`) | Desert (`data-theme="desert"`) |
| :--- | :--- | :--- |
| **Canvas** | `#0B1324` Twilight Indigo | `#F4EFE6` Sun-Baked Sand |
| **Elevated Card** | `#121D33` Deep Navy | `#FCF9F3` Warm Dune |
| **Primary Ink** | `#EEF2F7` Silver-Ivory | `#231F1A` Espresso-Charcoal |
| **Primary Accent** | `#D6B25E` Starlight Gold | `#B4532A` Terracotta-Ochre |
| **Secondary Accent** | `#D6B25E` Starlight Gold | `#C59B37` Warm Brass |
| **Hairline Border** | `#243454` Slate Navy | `#E3D9C6` Sand Hairline |

---

## API Endpoints (`/api`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/simulate` | Runs the 7-agent reality check and persists the run to SQLite (`foundrysim.db`). |
| `POST` | `/api/journey-sim` | Generates 2–10Y stage gates, burn/revenue curves, and 20-year historical market series. |
| `GET` | `/api/simulations/latest` | Retrieves the most recent persisted simulation run. |
| `POST` | `/api/dialogue` | Conversational follow-up with the Head Agent (CEO). |
| `GET` | `/health` | Health check endpoint. |

---

## Quick Start

### 1. Backend (FastAPI + SQLite)
```bash
cd api
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```
- **Swagger Docs**: `http://localhost:8000/docs`
- **Run Tests**: `.venv/bin/pytest -v`

### 2. Frontend (Next.js App Router)
```bash
cd web
npm install --legacy-peer-deps
npm run dev
```
- **Web App**: `http://localhost:3000` (works offline with deterministic local fallback data even if the backend is stopped).
