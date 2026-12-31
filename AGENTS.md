# AGENTS.md — TalentLens AI Engineering Guide

Read this file and `docs/PROGRESS.md` at the start of every session before making any changes.

---

## 1. Product Idea

**TalentLens AI** is a multi-tenant, production-oriented **AI-powered recruitment and talent intelligence SaaS platform**.
Companies publish job openings, candidates upload resumes, and the platform parses resumes, ranks/matches candidates against job requirements with explainable evidence, supports interview workflows, provides a permission-aware RAG recruitment assistant, and tracks hiring analytics.

**Core Principle:** AI assists human recruiters — it **never** automatically rejects candidates or replaces human hiring decisions.

---

## 2. Users & Roles (RBAC)

1. **Candidate**
   - Register/login, manage profile
   - Upload PDF/DOCX resumes, upload new versions, view previous versions
   - View & correct extracted resume information
   - Browse/search/filter jobs, apply, track status & history, withdraw applications, receive notifications, view job recommendations
2. **Recruiter / HR**
   - Register/join an organization via invite
   - Create/manage jobs (descriptions, required skills, experience, education)
   - View applicants, upload resumes on behalf of candidates (where permitted), inspect extracted data, search/filter candidates
   - View explainable AI match scores (matched/missing skills, evidence, scoring breakdown)
   - Manually shortlist/reject candidates, add notes, move pipeline stages
   - Schedule interviews, generate AI interview questions, view analytics, query the RAG recruitment assistant over authorized company data
3. **Company Admin**
   - Manage company profile and settings
   - Invite recruiters, assign roles/permissions, deactivate/remove users
   - View company-level recruitment statistics and audit logs

---

## 3. Complete Feature List

- Multi-tenant authentication, JWT + refresh tokens, strict RBAC (`Candidate`, `Recruiter`, `Company Admin`)
- Organization management, invitations, and tenant isolation (`organization_id`)
- Job lifecycle management (draft, publish, close, search, filter, required skills/experience/education)
- Candidate profile, application lifecycle, stage transitions, recruiter notes, history
- Resume upload to S3-compatible storage, PDF/DOCX text extraction, structured Pydantic-validated AI parsing, multi-version comparison, failed-job recovery
- Hybrid explainable candidate-job matching (structured skill/experience rules + `pgvector` semantic similarity, stored evidence, human override & feedback)
- Permission-aware RAG recruitment assistant with citations and prompt-injection protection
- Interview scheduling, stage tracking, feedback, AI-generated interview questions
- Event-driven asynchronous workflows via Apache Kafka (outbox pattern, retries, DLT, idempotency) and Celery workers
- Email/in-app notifications with retry tracking
- Event-driven recruitment analytics (funnel, time-to-hire, job reports)
- AI evaluation suite (extraction accuracy, Precision@K, Recall@K, RAG faithfulness, latency, token cost)
- Observability (structured logs, Prometheus, Grafana, OpenTelemetry, `/health` & readiness checks)

---

## 4. Tech Stack

- **Backend:** Python 3.13, FastAPI, Pydantic, SQLAlchemy, Alembic, Pytest
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router
- **Databases:** PostgreSQL + `pgvector`, Redis (introduced in later phase)
- **Async / Events:** Apache Kafka, Celery (introduced in their dedicated phases)
- **AI:** Provider-independent LLM interface (Gemini or alternative), embeddings, RAG
- **Infra / DevOps:** Docker, Docker Compose, GitHub Actions, S3-compatible storage (MinIO/S3), Prometheus, Grafana, OpenTelemetry

---

## 5. Architecture & Key Decision (Modular Monolith First)

We are building toward the 11-service microservices architecture described in `docs/PROJECT_SPEC.md`, **starting as a Modular Monolith** (one FastAPI app + background worker) with strict internal module boundaries:

- Modules live under `backend/app/modules/`:
  `auth`, `organizations`, `jobs`, `candidates`, `resumes`, `matching`, `assistant`, `interviews`, `notifications`, `analytics`
- **Strict Boundary Rule:** Modules **must NOT** import another module's internal models, repositories, or private functions, and **must NOT** query another module's database tables directly. Cross-module communication goes through explicit public service interfaces or domain events so any module can later be extracted into an independent microservice.

---

## 6. Roadmap

1. **Phase 0 — Foundation:** Repo structure, docs, Git workflow, FastAPI `/health` + Pytest, minimal React+TS+Vite app, Docker Compose (backend + PostgreSQL), GitHub Actions CI.
2. **Phase 1 — Core Hiring Platform:** Auth & RBAC, Organizations & tenant isolation, Jobs, Candidates & Applications, basic React dashboards.
3. **Phase 2 — Resumes & Background Processing:** S3/MinIO object storage, PDF/DOCX upload & versioning, Redis + Celery worker, structured AI resume parsing + human correction.
4. **Phase 3 — Explainable Matching:** `pgvector` embeddings, hybrid structured + semantic scoring, match evidence & explanations, human override/feedback.
5. **Phase 4 — Event-Driven Architecture (Kafka):** Kafka + outbox pattern, topic contracts, consumer groups, idempotency, retries & Dead-Letter Topics, Notification & Interview event flows.
6. **Phase 5 — Advanced AI, Analytics & Observability:** Permission-aware RAG assistant, AI interview question generator, AI evaluation harness, Analytics dashboards, Prometheus/Grafana/OpenTelemetry, optional microservice extraction.

---

## 7. Mandatory Working Rules

1. **Read `AGENTS.md` and `docs/PROGRESS.md` before doing anything.**
2. **Read the relevant section of `docs/PROJECT_SPEC.md` before building any feature.**
3. **Explain the plan in simple language and wait for user approval** before coding a new feature.
4. **Build one small feature at a time, with tests** (unit, integration, and tenant-isolation tests where applicable).
5. **Every company-owned query MUST be filtered by `organization_id`.** Never trust client-supplied tenant IDs without verifying membership.
6. **AI assists recruiters and never rejects candidates on its own.**
7. **Never commit secrets** (`.env`, API keys, credentials). Only commit `.env.example`.
8. **Never claim something works unless you actually ran it** after the final edit and observed it pass.
9. **Update `docs/PROGRESS.md` after each task** so both teammates and future sessions see exact progress.

---

## 8. Team Git & Merge Rules (2-Teammate Workflow)

Read `docs/CONTRIBUTING.md` for full examples. Summary:
- **Enable shared hooks once per clone:** `git config core.hooksPath .githooks`
- **Never push directly to `main`.** All changes go through Pull Requests (`feat/...`, `fix/...`, `docs/...`, `chore/...`).
- **1 peer review + passing CI required** before merging any PR into `main`.
- **Use Squash and Merge** so every PR becomes a single clean commit on `main`.
- **Every PR must update `docs/PROGRESS.md`** (enforced by the PR template).
- **Safe Rollback:** To undo a commit already on `main`, use `git revert <sha>` (or GitHub's Revert PR button) — **never** `git reset --hard` or `git push --force` on `main`.
