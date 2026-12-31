# Event-Driven Architecture (Apache Kafka) — TalentLens AI

> **Implementation Phase:** Kafka is introduced in **Phase 4** (after core modules, resume parsing, and matching work cleanly). This document defines the target contracts upfront so module boundaries stay event-ready.

---

## 1. Design Principles

- **REST for synchronous commands/queries** (e.g., login, create job, fetch applicants).
- **Kafka for asynchronous cross-module workflows** (resume uploaded → parsed → matched → notified → analytics updated).
- **Transactional Outbox Pattern:** Persist domain state + outbox event in the same DB transaction so events are never lost if Kafka is temporarily unreachable.
- **Idempotency & Deduplication:** Every event carries a unique `event_id` (UUID); consumers record processed `event_id`s to safely ignore duplicates.
- **Dead-Letter Topics (DLT):** Failed consumer messages retry with backoff, then move to `<topic>.dlt` for inspection and replay.

---

## 2. Target Event Flow (Resume Upload → Match → Notify)

```mermaid
sequenceDiagram
    participant C as Candidate
    participant Res as Resume Module/Service
    participant K as Apache Kafka
    participant Match as AI Matching Service
    participant Notif as Notification Service
    participant Anly as Analytics Service

    C->>Res: Upload PDF/DOCX Resume
    Res->>Res: Save file to S3 + DB ResumeVersion (Outbox)
    Res->>K: Publish ResumeUploaded (v1)
    K-->>Res: Consume ResumeUploaded -> Parse PDF/DOCX + LLM
    Res->>K: Publish ResumeProcessed (v1)
    K-->>Match: Consume ResumeProcessed -> Compute Hybrid Match
    Match->>K: Publish CandidateMatched (v1)
    K-->>Notif: Consume CandidateMatched -> Notify Recruiter
    K-->>Anly: Consume Events -> Update Pipeline Metrics
```

---

## 3. Event Ownership Catalog

| Event Name | Topic (`talentlens.<domain>.<event>.v1`) | Owner (Producer) | Consumers | Partition Key |
| :--- | :--- | :--- | :--- | :--- |
| `UserRegistered` | `talentlens.auth.user-registered.v1` | `auth` | `notifications`, `analytics` | `user_id` |
| `OrganizationCreated` | `talentlens.org.organization-created.v1` | `organizations` | `analytics`, `notifications` | `organization_id` |
| `JobCreated` / `JobUpdated` | `talentlens.jobs.job-changed.v1` | `jobs` | `matching`, `analytics` | `organization_id` |
| `CandidateApplied` | `talentlens.candidates.applied.v1` | `candidates` | `matching`, `notifications`, `analytics` | `organization_id` |
| `ResumeUploaded` | `talentlens.resumes.uploaded.v1` | `resumes` | `resumes` (worker) | `candidate_id` |
| `ResumeProcessingStarted` | `talentlens.resumes.processing-started.v1` | `resumes` | `analytics` | `candidate_id` |
| `ResumeProcessed` | `talentlens.resumes.processed.v1` | `resumes` | `matching`, `notifications` | `candidate_id` |
| `ResumeProcessingFailed` | `talentlens.resumes.processing-failed.v1` | `resumes` | `notifications`, `analytics` | `candidate_id` |
| `CandidateMatched` | `talentlens.matching.candidate-matched.v1` | `matching` | `notifications`, `analytics` | `organization_id` |
| `InterviewScheduled` | `talentlens.interviews.scheduled.v1` | `interviews` | `notifications`, `analytics` | `organization_id` |
| `ApplicationStatusUpdated` | `talentlens.candidates.status-updated.v1` | `candidates` | `notifications`, `analytics` | `organization_id` |
| `NotificationRequested` | `talentlens.notifications.requested.v1` | Any module | `notifications` | `user_id` |
