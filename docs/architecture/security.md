# Security & Tenant Isolation — TalentLens AI

## 1. Multi-Tenant Isolation Rules

1. **Server-Derived Tenant Context:** A user's active `organization_id` and `role` come from verified JWT claims and `organization_members` membership checks—never from unverified query/body parameters.
2. **Mandatory Query Scoping:** Every repository method for company-owned resources (`Job`, `Application`, `MatchResult`, `Interview`, `AuditLog`) MUST require `organization_id` as an explicit parameter and filter `WHERE organization_id = :org_id`.
3. **Vector & RAG Filtering:** Semantic search (`pgvector`) and RAG retrieval MUST apply `organization_id` metadata filters *before* returning chunks to the LLM context.
4. **Automated Tenant-Isolation Tests:** Every tenant-scoped endpoint must have a test verifying that User in Org A receives `403` or `404` when attempting to read or mutate Org B's resources.

---

## 2. Authentication & RBAC

- **Access Tokens:** Short-lived signed JWTs (`sub`, `role`, `org_id`, `exp`).
- **Refresh Tokens:** Stored hashed in DB with rotation and revocation on logout/deactivation.
- **Password Storage:** Argon2/bcrypt via `passlib`/`pwdlib` (never plaintext).
- **RBAC Matrix (High-Level):**
  - `Candidate`: Own profile, own resumes, published jobs, own applications.
  - `Recruiter`: Own org's jobs, applicants to own org's jobs, match explanations, stage updates, interviews, org-scoped RAG assistant.
  - `Company Admin`: All Recruiter permissions within own org + org settings, member invites/roles, user deactivation, audit logs.

---

## 3. File Upload, AI & Secrets Security

- **Resume Uploads:** Validate file extension (`.pdf`, `.docx`), MIME/magic bytes, and max size before accepting; store under randomized object keys in S3/MinIO, never execute uploaded content.
- **Prompt Injection Defense (RAG & Resume Parsing):**
  - Treat resume text and user chat input strictly as untrusted data, separated from system instructions.
  - Never allow LLM tool calls or SQL generation without parameterized, `organization_id`-scoped queries.
- **Human-in-the-Loop Guarantee:** AI cannot change application stage to `rejected`.
- **Secrets:** Never commit `.env` files, JWT secrets, DB passwords, or LLM API keys. Use `.env.example` with placeholders only.
