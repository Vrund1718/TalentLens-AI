# TalentLens AI — Project Specification (Source of Truth)

> **Status:** Authoritative product and architecture specification for TalentLens AI.
> **Note for Phase 0–2:** Per [ADR-001](decisions/ADR-001-modular-monolith.md), early phases implement these service domains as isolated modules inside a modular monolith (`backend/app/modules/<service>/`) before splitting into independently deployed microservices in later phases.

---

## 1. PRODUCT OVERVIEW

TalentLens AI is an AI-powered recruitment and talent intelligence SaaS platform that helps companies manage their complete hiring process using backend automation and practical AI.

Companies can create job openings, candidates can register and upload resumes, and AI analyses resumes, extracts candidate information, matches candidates with job requirements, and assists recruiters in making informed hiring decisions.

- **Multi-tenancy:** Supports multiple companies with strict separation of their data.
- **Human-in-the-loop AI:** AI assists human recruiters and never replaces their final decisions or automatically rejects candidates.

Core capabilities:
- Complete recruitment and application management
- AI-powered resume parsing
- Intelligent candidate-job matching
- Explainable AI recommendations
- AI-powered recruitment assistant using RAG
- Interview management
- Recruitment analytics
- Event-driven communication using Apache Kafka
- Reliable, secure, and scalable microservices

---

## 2. USERS AND ROLES

Implement three major roles with strict Role-Based Access Control (RBAC):

### A. Candidate
Candidates can:
- Register and log in
- Create and manage their profiles
- Upload PDF and DOCX resumes
- Upload updated resume versions and view previous resume versions
- View extracted resume information and correct incorrect extracted information
- Browse available job openings, search and filter jobs
- Apply for jobs, track application status, and view application history
- Receive application notifications
- View relevant job recommendations
- Withdraw applications where allowed

### B. Recruiter / HR
Recruiters can:
- Register under a company or join an existing organization through an invitation
- Create and manage job openings (descriptions, required skills, experience, education, requirements)
- View candidates who applied
- Upload resumes on behalf of candidates where permitted
- View automatically extracted resume information
- Search and filter candidates
- View AI-generated candidate-job match scores and understand why a candidate received a particular score
- Shortlist or reject candidates manually and add recruiter notes
- Move candidates through recruitment stages
- Schedule interviews and generate interview questions using AI
- View recruitment analytics
- Use the AI recruitment assistant to ask questions about authorized company recruitment data

### C. Company Admin
Company administrators can:
- Create and manage company profiles
- Invite recruiters, manage recruiter permissions, assign roles, and remove or deactivate users
- View company-level recruitment statistics
- View audit logs
- Manage company settings

---

## 3. TECHNOLOGY STACK

### Frontend
- React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router
- Reusable component architecture; modern, responsive, professional SaaS dashboard

### Backend
- Python, FastAPI, Pydantic, SQLAlchemy, Alembic
- REST APIs, JWT-based authentication (with refresh tokens)
- Clean, modular, maintainable, well-structured code

### Databases
- PostgreSQL (primary relational database)
- `pgvector` (storing and searching vector embeddings)
- Redis (caching, rate limiting, temporary data, Celery broker)

### Message Streaming and Background Processing
- Apache Kafka (meaningful asynchronous event-driven communication between services)
- Celery (background task execution, with Redis as broker where appropriate)

### AI and Machine Learning
- Provider-independent LLM interface (supporting Gemini or other providers)
- Embeddings for semantic search
- Retrieval-Augmented Generation (RAG)
- Resume information extraction, candidate-job matching, AI-generated interview questions, explainable AI recommendations

### Infrastructure and DevOps
- Docker & Docker Compose
- GitHub Actions
- Pytest
- OpenAPI / Swagger
- Structured logging, Prometheus, Grafana, OpenTelemetry
- S3-compatible object storage for resume files

---

## 4. MICROSERVICES ARCHITECTURE

Target independently deployable microservices behind an API Gateway:

1. **API Gateway:** Routing, token validation, rate limiting, request validation, centralized entry point, API versioning.
2. **Auth and User Service:** Registration, login, JWT + refresh tokens, password hashing, user profiles, RBAC, activation/deactivation.
3. **Organization Service:** Company registration, organization management, recruiter invitations, membership, tenant isolation, organization-level permissions.
4. **Job Management Service:** Job CRUD, descriptions, required skills/experience/education, publishing/closing, job search and filtering.
5. **Candidate Management Service:** Candidate profiles, job applications, status/history, recruiter notes, candidate search, application tracking.
6. **Resume Processing Service:** Secure upload, PDF/DOCX processing, text & structured extraction (skills, education, experience, projects), version management, status, failed-processing recovery, S3-compatible storage.
7. **AI Matching and Recommendation Service:** Embeddings, semantic similarity, skill/experience matching, hybrid structured + vector scoring (not LLM-only), candidate ranking, job recommendations, explainable match results with evidence.
8. **AI Recruitment Assistant Service:** Permission-aware RAG chatbot over authorized company data with grounded answers, source references, and prompt-injection protection.
9. **Interview Management Service:** Scheduling, stages, interview feedback, AI-assisted interview questions, status/history, notifications.
10. **Notification Service:** Email notifications, status updates, interview reminders, recruiter notifications, history, delivery retries.
11. **Analytics and Reporting Service:** Application stats, pipeline analytics, shortlisting & interview metrics, hiring funnel, time-to-hire, job-wise reports, company dashboards (event-based analytics as the system develops).

---

## 5. APACHE KAFKA AND EVENT-DRIVEN ARCHITECTURE

Use Kafka for asynchronous workflows and REST APIs for synchronous request/response operations.

Initial events:
- `UserRegistered`
- `OrganizationCreated`
- `JobCreated`
- `JobUpdated`
- `CandidateApplied`
- `ResumeUploaded`
- `ResumeProcessingStarted`
- `ResumeProcessed`
- `ResumeProcessingFailed`
- `CandidateMatched`
- `InterviewScheduled`
- `ApplicationStatusUpdated`
- `NotificationRequested`

Requirements:
- Clear event schemas, topic naming conventions, consumer groups, event versioning, partition keys
- Retry mechanisms, dead-letter topics (DLT), idempotent event processing, duplicate handling, consumer failure handling
- Transactional outbox pattern where DB updates and Kafka publishing must stay consistent
- Document event ownership (producer) and consumers

---

## 6. IMPORTANT ADVANCED FUNCTIONALITIES

- **Resume Version Management:** Multiple versions, upload timestamps, reprocess updated resumes, preserve prior extracted data, compare versions.
- **Explainable AI:** Matched/missing skills, resume evidence, scoring factor breakdown; never present AI scores as guaranteed hiring outcomes.
- **Human Review and Feedback:** HR can correct extracted data, override AI recommendations, store human decisions/feedback; never auto-reject candidates solely on AI output.
- **Production Backend Features:** Pagination, sorting, advanced filtering, DB indexing, query optimization, Redis caching, rate limiting, idempotency keys, retries with exponential backoff, audit logging, global error handling, input validation, secure file upload, API versioning, health/readiness checks, graceful shutdown.
- **Reliability:** Graceful handling of unavailable services and Kafka consumer failures, duplicate prevention, timeouts, recoverable background tasks, documented consistency guarantees.

---

## 7. DATABASE AND MULTI-TENANCY DESIGN

- Strict tenant isolation (`organization_id`) across every company-owned query and service boundary.
- Service-owned databases or schemas with clear ownership boundaries (no uncontrolled cross-service table queries).
- Key entities: `User`, `Organization`, `OrganizationMember`, `Role`, `Permission`, `Candidate`, `Recruiter`, `Job`, `JobSkill`, `Application`, `Resume`, `ResumeVersion`, `ExtractedResumeData`, `Skill`, `Education`, `Experience`, `Project`, `MatchResult`, `MatchEvidence`, `Interview`, `InterviewFeedback`, `Notification`, `AuditLog`.
- `pgvector` for vector embeddings where appropriate.

---

## 8. AI IMPLEMENTATION AND EVALUATION

- **Resume Parsing:** Extract contact info, skills, education, work experience, projects, certifications, technical keywords; validate with Pydantic across varied resume layouts.
- **Candidate Matching:** Hybrid structured rules + experience/education + semantic similarity; store results and supporting evidence.
- **RAG Assistant:** Document ingestion, chunking, embeddings, vector storage, permission-aware retrieval, context construction, grounded generation with citations, prompt-injection defense.
- **AI Evaluation:** Measure extraction accuracy, matching Precision@K / Recall@K, retrieval relevance, RAG faithfulness, latency, token usage/cost, failure rates using a labelled evaluation dataset (with documented limitations and human review).

---

## 9. FRONTEND AND USER EXPERIENCE

Separate, functional SaaS dashboards (no dummy buttons or fake data):
- **Candidate Dashboard:** Profile, resume uploads/versions, available jobs, recommendations, applications, status, notifications.
- **Recruiter Dashboard:** Overview, jobs, candidates, resume viewer, AI match results, candidate comparison, shortlisting, interviews, AI assistant, analytics.
- **Admin Dashboard:** Company management, recruiter management, permissions, audit logs, company analytics.

---

## 10. TESTING AND CODE QUALITY

- Pytest for backend: unit, integration, API, database, Kafka producer/consumer, background jobs, AI service, tenant isolation (cross-org leakage checks), auth/RBAC, failure/retry, and end-to-end tests.
- Frontend testing tools for UI components and flows.

---

## 11. DOCKER, CI/CD AND MONITORING

- Docker & Docker Compose for local development (API Gateway, services, PostgreSQL, Redis, Kafka, object storage, workers — introduced progressively by phase).
- GitHub Actions: automated tests, linting, code quality, build validation, Docker image building.
- Observability: structured logs, Prometheus metrics, Grafana dashboards, OpenTelemetry tracing, health/readiness endpoints.

---

## 12. DOCUMENTATION

Maintain complete documentation: README, product & feature overview, tech stack, high-level & microservices diagrams, ER diagrams, service ownership, API docs, Kafka event & flow docs, sequence diagrams, setup/env/Docker/test/deployment instructions, AI evaluation methodology, security & tenant isolation docs, and architectural trade-offs.
