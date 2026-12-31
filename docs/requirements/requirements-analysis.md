# Requirements Analysis — TalentLens AI

> Traceable baseline derived from [`docs/PROJECT_SPEC.md`](../PROJECT_SPEC.md).

---

## 1. Actors

| Actor | Description |
| :--- | :--- |
| **Candidate** | External job seeker who registers, maintains a profile, uploads/updates resumes, applies to jobs, tracks status, and views recommendations. |
| **Recruiter / HR** | Company team member who creates jobs, reviews applicants, inspects AI-parsed data and explainable match scores, shortlists/rejects manually, schedules interviews, and uses the AI assistant. |
| **Company Admin** | Organization owner/admin who configures company settings, invites/manages recruiters, assigns roles, deactivates users, and reviews audit logs and company analytics. |
| **System / AI & Workers** | Automated services (resume parser, matching engine, RAG assistant, notification dispatcher, analytics aggregator) that assist humans asynchronously. |

---

## 2. Functional Requirements

### Authentication & User Management (`FR-AUTH`)
- **FR-AUTH-01:** Users (Candidate, Recruiter, Company Admin) can register, log in, and refresh access tokens using JWT + refresh tokens.
- **FR-AUTH-02:** Passwords must be securely hashed (Argon2 or bcrypt); accounts can be activated or deactivated.
- **FR-AUTH-03:** Role-Based Access Control (RBAC) enforces permissions per endpoint and dashboard.

### Organization & Multi-Tenancy (`FR-ORG`)
- **FR-ORG-01:** Company Admins can create and manage company profiles and settings.
- **FR-ORG-02:** Company Admins can invite recruiters via email/invite token, assign roles/permissions, and deactivate or remove members.
- **FR-ORG-03:** All company-owned data is strictly scoped by `organization_id`.

### Job Management (`FR-JOB`)
- **FR-JOB-01:** Recruiters can create, update, publish, close, and archive job openings with descriptions, required skills, experience, and education criteria.
- **FR-JOB-02:** Candidates and Recruiters can search, sort, and filter jobs with pagination.

### Candidate & Application Management (`FR-CAND`)
- **FR-CAND-01:** Candidates can create/update profiles, apply to published jobs, track application status/history, and withdraw eligible applications.
- **FR-CAND-02:** Recruiters can search/filter applicants, add recruiter notes, move candidates across hiring stages, and manually shortlist or reject candidates.

### Resume Processing & Versioning (`FR-RES`)
- **FR-RES-01:** Candidates (and authorized recruiters) can upload PDF and DOCX resumes to S3-compatible object storage (not inside PostgreSQL).
- **FR-RES-02:** Each upload creates a tracked `ResumeVersion` with timestamps; prior versions and prior extracted data are preserved and comparable.
- **FR-RES-03:** Background processing extracts text and structured fields (contact info, skills, education, work experience, projects, certifications) validated by Pydantic.
- **FR-RES-04:** Candidates and HR can view and manually correct extracted resume fields; failed processing jobs can be retried/recovered.

### AI Matching & Recommendations (`FR-MATCH`)
- **FR-MATCH-01:** Generate vector embeddings (`pgvector`) for candidate resumes and job descriptions.
- **FR-MATCH-02:** Compute hybrid scores combining structured skill/experience/education rules and semantic similarity (not LLM-only).
- **FR-MATCH-03:** Store and display explainable match breakdowns (matched skills, missing skills, resume evidence snippets, scoring factors).
- **FR-MATCH-04:** Provide job recommendations for candidates and ranked candidate lists for recruiters; record human overrides/feedback.

### AI Recruitment Assistant — RAG (`FR-RAG`)
- **FR-RAG-01:** Provide a RAG-based recruitment assistant scoped strictly to the recruiter's authorized `organization_id` data.
- **FR-RAG-02:** Ground answers in retrieved candidate/job chunks with source citations and defend against prompt injection.

### Interview Management (`FR-INT`)
- **FR-INT-01:** Recruiters can schedule interviews, track stages/status, record interview feedback, and generate AI-assisted interview questions.

### Notifications & Analytics (`FR-NOTIF`, `FR-ANLY`)
- **FR-NOTIF-01:** Send and track notifications (application updates, interview reminders, recruiter alerts) with retry handling.
- **FR-ANLY-01:** Provide company-level hiring funnel, shortlisting, interview, and time-to-hire analytics.

---

## 3. Non-Functional Requirements

| ID | Category | Requirement |
| :--- | :--- | :--- |
| **NFR-SEC-01** | Tenant Isolation | Every company-owned DB query, cache key, vector search, and RAG retrieval MUST filter by `organization_id`. Zero cross-tenant leakage. |
| **NFR-SEC-02** | Security | Short-lived JWTs, hashed refresh tokens, input validation (Pydantic), secure file upload checks (MIME/size/extension), rate limiting, audit logging. |
| **NFR-AI-01** | Responsible AI | AI assists humans and **never** auto-rejects candidates. Match scores include evidence; provider-independent LLM interface. |
| **NFR-REL-01** | Reliability | Idempotency keys, retries with exponential backoff, Kafka Dead-Letter Topics (DLT), transactional outbox for critical events, `/health` & readiness endpoints. |
| **NFR-PERF-01** | Performance | Paginated list APIs, proper DB indexes on `(organization_id, ...)`, Redis caching for hot reads, async background processing for heavy AI/file tasks. |
| **NFR-OBS-01** | Observability | Structured JSON logging, Prometheus metrics, Grafana dashboards, OpenTelemetry tracing. |
| **NFR-MOD-01** | Maintainability | Modular monolith boundaries in Phases 0–2 (no cross-module DB queries or internal imports) enabling clean microservice extraction later. |

---

## 4. Assumptions, Risks & Open Questions

### Assumptions
- Local development uses Docker Compose; cloud hosting provider will be chosen after MVP.
- LLM calls use a provider-independent adapter (Gemini as default, swappable via config/env).
- Two-person team develops features in small, modular PRs on GitHub.

### Key Risks & Mitigations
1. **Cross-tenant data leak:** Mitigated by mandatory `organization_id` dependency injection, repository scoping, and automated tenant-isolation tests in CI.
2. **Scope creep / over-engineering early:** Mitigated by starting as a modular monolith and introducing Redis, `pgvector`, S3/MinIO, and Kafka in phased milestones.
3. **LLM hallucination or malformed parsing:** Mitigated by strict Pydantic schema validation, hybrid rule+vector scoring, source citations, and human-in-the-loop editing.

### Open Questions
1. Which cloud provider / S3 service will host production (AWS, GCP, Render, Railway) when deploying after MVP?
2. Will candidates use one global account across multiple organizations, or per-organization profiles? *(Default recommendation: global `User` identity with company-scoped `Application` and shared/controlled `Resume` access when applying.)*
3. Which exact embedding model dimensions will we standardize on before creating `pgvector` columns (e.g., 768 vs 1536)?
