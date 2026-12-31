# MVP Scope — TalentLens AI

> **Core MVP Goal:** Prove the complete end-to-end hiring loop with real multi-tenant security and explainable AI—without premature infrastructure complexity.

---

## 1. End-to-End MVP Flow

1. **Company & Recruiter Setup:** A Company Admin registers an organization; a Recruiter logs in under that `organization_id`.
2. **Job Creation:** The Recruiter creates and publishes a job opening with required skills, experience, and education requirements.
3. **Candidate Resume Upload:** A Candidate registers, uploads a PDF or DOCX resume (stored in object storage or local S3-compatible MinIO), and the system extracts structured skills, education, and experience.
4. **Job Application:** The Candidate searches published jobs and applies using their resume version.
5. **Explainable AI Matching:** The system computes a hybrid match score (structured skill/experience matching + semantic similarity) and displays:
   - Overall match score (advisory only)
   - Matched skills (e.g., *Python: Strong match*, *FastAPI: Found in resume*)
   - Missing skills (e.g., *Redis: Missing*)
   - Supporting evidence snippets from the resume
6. **Human Decision:** The Recruiter reviews the explanation, adds a note, and manually shortlists or moves the candidate forward (AI never auto-rejects).

---

## 2. In Scope for MVP (Phases 1–3)

- JWT authentication + RBAC (`Candidate`, `Recruiter`, `Company Admin`)
- Multi-tenant `Organization` isolation (`organization_id` enforced on every company query + tested)
- Job CRUD, publish/close, paginated search & filtering
- Candidate profiles, job applications, stage updates, recruiter notes
- PDF/DOCX resume upload, versioning, text & structured extraction (Pydantic-validated)
- Hybrid explainable matching (`pgvector` + rule-based skill/experience scoring + stored evidence)
- Clean React + TypeScript + Tailwind dashboards for Candidate, Recruiter, and Admin core flows

---

## 3. Explicitly Deferred Beyond MVP (Phases 4–5)

To keep early delivery reliable and fast for a 2-person team, these features come *after* the MVP works end-to-end:
- Apache Kafka event bus, transactional outbox, and Dead-Letter Topics (Phase 4)
- Full email notification delivery & retry pipelines (Phase 4)
- Interview scheduling & AI interview question generation (Phase 4)
- Permission-aware RAG recruitment assistant chatbot (Phase 5)
- Event-driven analytics & hiring funnel dashboards (Phase 5)
- AI evaluation dataset & Precision@K / RAG faithfulness benchmark suite (Phase 5)
- Prometheus, Grafana, OpenTelemetry, and extracting modules into separate microservices (Phase 5)
