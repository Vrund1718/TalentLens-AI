# TalentLens AI

> **Current Status (Phase 0 — Foundation):** Repository structure, documentation, team Git rules, FastAPI `/health` endpoint, minimal React + TypeScript + Vite shell, Docker Compose (`backend` + `postgres`), and CI checks are set up. **No product features are implemented yet.**

TalentLens AI is an AI-powered, multi-tenant recruitment and talent intelligence SaaS platform designed around modular backend engineering, strict tenant isolation (`organization_id`), explainable AI matching, and event-driven architecture.

---

## Documentation Index

- **Product Specification (Source of Truth):** [`docs/PROJECT_SPEC.md`](docs/PROJECT_SPEC.md)
- **Live Progress Log:** [`docs/PROGRESS.md`](docs/PROGRESS.md)
- **Team Git Rules, Merge Workflow & Safe Rollback:** [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md)
- **AI Engineering Rules:** [`AGENTS.md`](AGENTS.md)
- **Requirements:**
  - [`docs/requirements/requirements-analysis.md`](docs/requirements/requirements-analysis.md)
  - [`docs/requirements/user-stories.md`](docs/requirements/user-stories.md)
  - [`docs/requirements/mvp-scope.md`](docs/requirements/mvp-scope.md)
- **Architecture & Decisions:**
  - [`docs/architecture/overview.md`](docs/architecture/overview.md)
  - [`docs/architecture/database.md`](docs/architecture/database.md)
  - [`docs/architecture/events.md`](docs/architecture/events.md)
  - [`docs/architecture/security.md`](docs/architecture/security.md)
  - [`docs/decisions/ADR-001-modular-monolith.md`](docs/decisions/ADR-001-modular-monolith.md)

---

## Planned Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router
- **Backend:** Python 3.13, FastAPI, Pydantic, SQLAlchemy, Alembic, Pytest
- **Data & Events (added in Phases 1–4):** PostgreSQL, `pgvector`, Redis, Celery, Apache Kafka, S3-compatible object storage
- **AI & Observability (added in Phases 2–5):** Provider-independent LLM adapter (Gemini/compatible), RAG, Prometheus, Grafana, OpenTelemetry

---

## Quick Start (Phase 0)

### 1. Environment Variables
```bash
cp .env.example .env
```

### 2. Backend (Local Python)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
# Health check: http://localhost:8000/health
```

Run backend tests and lint:
```bash
cd backend
pytest
ruff check .
```

### 3. Frontend (Local Vite)
```bash
cd frontend
npm install
npm run dev
```

### 4. Docker Compose (Backend + PostgreSQL)
```bash
docker compose up --build
```
- Backend API: `http://localhost:8000/health`
- Swagger UI: `http://localhost:8000/docs`

---

## Contributing (2-Teammate Workflow)

1. Enable shared Git safety & sync hooks once after cloning:
   ```bash
   git config core.hooksPath .githooks
   ```
2. Never push directly to `main`. Create a feature branch, sync `origin/main` before pushing, run tests, update `docs/PROGRESS.md`, and open a Pull Request for peer review. See [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) for branching, Squash & Merge, and `git revert` rollback instructions.
