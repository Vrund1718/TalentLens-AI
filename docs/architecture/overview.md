# Architecture Overview — TalentLens AI

## 1. Architectural Strategy: Modular Monolith → Microservices

Per [ADR-001](../decisions/ADR-001-modular-monolith.md), TalentLens AI begins in Phases 0–3 as a **Modular Monolith** (one FastAPI application + background worker + PostgreSQL) with strict module boundaries. In Phases 4–5, asynchronous events (Apache Kafka) decouple modules so high-load or independent services (e.g., Resume Processing, AI Matching, RAG Assistant, Notifications) can be deployed as independent microservices behind an API Gateway.

### Module Boundary Rules
- Modules live in `backend/app/modules/<module>/`.
- **Forbidden:** Direct imports of another module's SQLAlchemy models, repositories, or private helpers.
- **Forbidden:** Cross-module SQL JOINs on another module's owned tables.
- **Allowed:** Calling another module's explicit public service interface (in-process now; REST/Kafka event later).

---

## 2. Phase 0–3 Architecture (Modular Monolith)

```mermaid
flowchart LR
    User["Browser (Candidate / Recruiter / Admin)"] --> FE["React + TypeScript + Vite SPA"]
    FE -->|REST JSON + JWT| API["FastAPI Modular Monolith"]

    subgraph API ["FastAPI Application (Modular Monolith)"]
        Core["core/ (Config, Auth, Tenant Context, DB)"]
        Auth["modules/auth"]
        Org["modules/organizations"]
        Jobs["modules/jobs"]
        Cand["modules/candidates"]
        Res["modules/resumes"]
        Match["modules/matching"]
    end

    API --> PG[("PostgreSQL + pgvector")]
    Res -->|Phase 2+| S3[("S3 / MinIO Object Storage")]
    Res -->|Phase 2+| Worker["Celery Worker (Redis Broker)"]
    Worker -->|Phase 2+| LLM["LLM & Embeddings Adapter (Gemini / Provider-Independent)"]
```

---

## 3. Target Microservices Architecture (Phase 4–5)

```mermaid
flowchart TB
    Client["React SaaS Frontend"] --> GW["API Gateway (Routing, JWT, Rate Limit)"]

    GW --> AuthSvc["Auth & User Service"]
    GW --> OrgSvc["Organization Service"]
    GW --> JobSvc["Job Management Service"]
    GW --> CandSvc["Candidate Service"]
    GW --> ResSvc["Resume Processing Service"]
    GW --> MatchSvc["AI Matching Service"]
    GW --> RagSvc["AI RAG Assistant Service"]
    GW --> IntSvc["Interview Service"]
    GW --> AnlySvc["Analytics Service"]

    ResSvc <--> Kafka[["Apache Kafka Event Bus + DLT"]]
    MatchSvc <--> Kafka
    CandSvc <--> Kafka
    IntSvc <--> Kafka
    NotifSvc["Notification Service"] <--> Kafka
    AnlySvc <--> Kafka

    ResSvc --> S3[("S3 / MinIO")]
    MatchSvc --> VecDB[("PostgreSQL + pgvector")]
    RagSvc --> VecDB
```
