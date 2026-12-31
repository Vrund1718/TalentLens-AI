# Database & Multi-Tenancy Design — TalentLens AI

## 1. Multi-Tenancy Strategy

- **Tenant Key:** `organization_id` (UUID) on all company-owned tables (`organization_members`, `jobs`, `applications`, `match_results`, `interviews`, `audit_logs`, etc.).
- **Isolation Rule:** Every company-scoped repository query receives `organization_id` from the verified server-side auth/membership context—never blindly from request bodies.
- **Database Ownership:** Even in the modular monolith, each module owns its own tables and migrations. Cross-module references use IDs (`job_id`, `candidate_id`, `resume_version_id`) rather than reaching into another module's internal ORM models.
- **Trade-off Chosen:** Single PostgreSQL database with module-owned tables (or schemas) in early phases, avoiding distributed transaction pain while keeping extraction to per-service databases straightforward later.

---

## 2. MVP Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ ORGANIZATION_MEMBER : has
    USER ||--o{ ORGANIZATION_MEMBER : joins
    ORGANIZATION ||--o{ JOB : owns
    USER ||--o| CANDIDATE : has_profile
    CANDIDATE ||--o{ RESUME : owns
    RESUME ||--o{ RESUME_VERSION : has_versions
    RESUME_VERSION ||--o| EXTRACTED_RESUME_DATA : yields
    JOB ||--o{ JOB_SKILL : requires
    JOB ||--o{ APPLICATION : receives
    CANDIDATE ||--o{ APPLICATION : submits
    RESUME_VERSION ||--o{ APPLICATION : attached_to
    APPLICATION ||--o| MATCH_RESULT : evaluated_by
    MATCH_RESULT ||--o{ MATCH_EVIDENCE : explained_by

    ORGANIZATION {
        uuid id PK
        string name
        string slug UK
        datetime created_at
    }
    USER {
        uuid id PK
        string email UK
        string password_hash
        string role
        boolean is_active
        datetime created_at
    }
    ORGANIZATION_MEMBER {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        string org_role
        datetime joined_at
    }
    JOB {
        uuid id PK
        uuid organization_id FK
        uuid created_by FK
        string title
        text description
        int min_experience_years
        string education_requirement
        string status
        datetime created_at
    }
    JOB_SKILL {
        uuid id PK
        uuid job_id FK
        string skill_name
        boolean is_required
    }
    CANDIDATE {
        uuid id PK
        uuid user_id FK
        string full_name
        string location
        text summary
    }
    RESUME {
        uuid id PK
        uuid candidate_id FK
        datetime created_at
    }
    RESUME_VERSION {
        uuid id PK
        uuid resume_id FK
        int version_number
        string object_storage_key
        string processing_status
        datetime uploaded_at
    }
    EXTRACTED_RESUME_DATA {
        uuid id PK
        uuid resume_version_id FK
        jsonb skills
        jsonb education
        jsonb experience
        jsonb projects
        boolean human_verified
    }
    APPLICATION {
        uuid id PK
        uuid organization_id FK
        uuid job_id FK
        uuid candidate_id FK
        uuid resume_version_id FK
        string stage
        text recruiter_notes
        datetime applied_at
    }
    MATCH_RESULT {
        uuid id PK
        uuid organization_id FK
        uuid application_id FK
        float overall_score
        float skill_score
        float semantic_score
        string human_override_decision
        datetime computed_at
    }
    MATCH_EVIDENCE {
        uuid id PK
        uuid match_result_id FK
        string factor
        string status
        text snippet
    }
```

---

## 3. Service Table Ownership Roadmap

| Module / Future Service | Owned Tables |
| :--- | :--- |
| `auth` | `users`, `refresh_tokens` |
| `organizations` | `organizations`, `organization_members`, `invitations`, `audit_logs` |
| `jobs` | `jobs`, `job_skills` |
| `candidates` | `candidates`, `applications`, `application_history`, `recruiter_notes` |
| `resumes` | `resumes`, `resume_versions`, `extracted_resume_data` |
| `matching` | `match_results`, `match_evidence`, `resume_embeddings`, `job_embeddings` |
| `interviews` | `interviews`, `interview_feedback` |
| `notifications` | `notifications` |
| `analytics` | Read-optimized summary tables / materialized views (Phase 5) |
