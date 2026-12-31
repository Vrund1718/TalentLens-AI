# ADR-001: Start as a Modular Monolith Before Microservices

- **Status:** Accepted
- **Date:** 2026-12-31
- **Authors:** TalentLens AI Team

---

## Context

`docs/PROJECT_SPEC.md` targets an 11-service microservices architecture with an API Gateway, PostgreSQL, `pgvector`, Redis, Celery, S3/MinIO, Apache Kafka, and observability tooling. Building and debugging 11 separate deployable services on Day 1 slows down feature delivery, complicates local setup for a 2-person team, and creates distributed-systems overhead before the core hiring domain is even proven.

## Decision

Start Phases 0–3 as a **Modular Monolith** (a single FastAPI application plus a background worker added in Phase 2), organized into strict domain modules under `backend/app/modules/`:

`auth`, `organizations`, `jobs`, `candidates`, `resumes`, `matching`, `assistant`, `interviews`, `notifications`, `analytics`.

Every module must obey strict boundaries:
1. No module may import another module's internal ORM models, repositories, or private functions.
2. No module may execute SQL queries against another module's tables.
3. Cross-module calls go through explicit public service interfaces (and later Kafka events in Phase 4).

## Consequences

### Positive
- Simple local development (`docker compose up` starts backend + PostgreSQL in Phase 0).
- Fast end-to-end feature iteration and straightforward debugging.
- Preserves clean domain boundaries so any module (e.g., `resumes` or `matching`) can later be extracted into an independent microservice without rewriting business logic.

### Trade-offs
- Requires discipline in code reviews (PRs) to prevent modules from leaking internals or bypassing boundaries.
- Independent scaling of individual modules waits until microservice extraction in later phases.
