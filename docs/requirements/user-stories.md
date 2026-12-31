# User Stories — TalentLens AI

Stories are grouped by role and mapped to Requirement IDs from [`requirements-analysis.md`](requirements-analysis.md).

---

## A. Candidate Stories

| ID | Story | Acceptance Criteria | Priority | Req ID |
| :--- | :--- | :--- | :--- | :--- |
| **US-C01** | As a Candidate, I want to register and log in securely, so that I can manage my profile and job applications. | - Email & password registration with hashed password<br>- Returns JWT access + refresh token<br>- Unauthorized requests return `401` | P0 (MVP) | FR-AUTH-01, FR-AUTH-02 |
| **US-C02** | As a Candidate, I want to upload a PDF or DOCX resume, so that my skills and experience are extracted automatically. | - Rejects unsupported file types or oversized files<br>- Stores file in object storage (not DB)<br>- Creates a `ResumeVersion` and extracts skills/experience/education | P0 (MVP) | FR-RES-01, FR-RES-02, FR-RES-03 |
| **US-C03** | As a Candidate, I want to review and correct extracted resume data, so that recruiters see accurate information. | - Extracted JSON is visible in UI<br>- Candidate edits save cleanly and record human correction without overwriting raw file | P1 | FR-RES-04 |
| **US-C04** | As a Candidate, I want to browse, search, and filter open jobs and apply with a resume version, so that I can pursue matching roles. | - Only `published` jobs appear<br>- Pagination + keyword/skill filters work<br>- Duplicate active application to same job is prevented | P0 (MVP) | FR-JOB-02, FR-CAND-01 |
| **US-C05** | As a Candidate, I want to upload updated resume versions and view past versions, so that I can improve my profile over time. | - Each upload increments version number with timestamp<br>- Previous versions and extracted snapshots remain accessible | P1 | FR-RES-02 |
| **US-C06** | As a Candidate, I want to track application status, withdraw applications, and receive notifications, so that I stay informed. | - Timeline shows stage history<br>- Withdraw permitted before final decision stages<br>- Notification created on status change | P1 | FR-CAND-01, FR-NOTIF-01 |
| **US-C07** | As a Candidate, I want to view recommended jobs based on my resume, so that I discover relevant openings faster. | - Recommendations show matched/missing skills<br>- Only published jobs shown | P2 | FR-MATCH-04 |

---

## B. Recruiter / HR Stories

| ID | Story | Acceptance Criteria | Priority | Req ID |
| :--- | :--- | :--- | :--- | :--- |
| **US-R01** | As a Recruiter, I want to join an organization via invitation and log in, so that I can access my company's hiring workspace. | - Invite token binds recruiter to exact `organization_id`<br>- Cannot access any other company's jobs or candidates (`403`/`404`) | P0 (MVP) | FR-ORG-02, FR-ORG-03, NFR-SEC-01 |
| **US-R02** | As a Recruiter, I want to create, publish, update, and close job openings with required skills, so that candidates can apply. | - Job stores title, description, required skills, min experience, education<br>- Draft jobs hidden from candidates until published | P0 (MVP) | FR-JOB-01 |
| **US-R03** | As a Recruiter, I want to view applicants for my job ranked with explainable AI match scores, so that I can prioritize reviews fairly. | - Score combines structured skill/experience match + semantic similarity<br>- UI shows matched skills, missing skills, and resume evidence<br>- AI never auto-rejects any applicant | P0 (MVP) | FR-MATCH-02, FR-MATCH-03, NFR-AI-01 |
| **US-R04** | As a Recruiter, I want to shortlist/reject candidates manually, add notes, and override AI scores, so that human judgment drives hiring. | - Stage change & notes persisted with author & timestamp<br>- AI override reason recorded for evaluation | P1 | FR-CAND-02, FR-MATCH-04 |
| **US-R05** | As a Recruiter, I want to schedule interviews, record feedback, and generate AI interview questions, so that interviews are structured. | - Interview links to application + interviewer + datetime<br>- Questions tailored to job skills & candidate resume gaps | P2 | FR-INT-01 |
| **US-R06** | As a Recruiter, I want to ask questions in an AI recruitment assistant (RAG), so that I can compare or summarize applicants quickly. | - Retrieval strictly filtered by `organization_id`<br>- Answers cite specific candidate/job sources<br>- Prompt injection attempts are blocked/neutralized | P2 | FR-RAG-01, FR-RAG-02 |
| **US-R07** | As a Recruiter, I want to view job-wise and pipeline analytics, so that I can spot hiring bottlenecks. | - Displays funnel counts, conversion rates, and time-to-hire for my org only | P2 | FR-ANLY-01 |

---

## C. Company Admin Stories

| ID | Story | Acceptance Criteria | Priority | Req ID |
| :--- | :--- | :--- | :--- | :--- |
| **US-A01** | As a Company Admin, I want to create and configure my company profile, so that my organization can hire on TalentLens AI. | - Creates `Organization` and assigns creator as `Company Admin`<br>- Enforces unique slug/identifier | P0 (MVP) | FR-ORG-01 |
| **US-A02** | As a Company Admin, I want to invite recruiters, assign roles, and deactivate users, so that access stays secure. | - Only Company Admin can invite/deactivate within own org<br>- Deactivated user tokens are rejected | P1 | FR-AUTH-03, FR-ORG-02 |
| **US-A03** | As a Company Admin, I want to view audit logs and company recruitment statistics, so that I can monitor compliance and performance. | - Audit log records who did what and when (role changes, stage overrides, exports)<br>- Scoped strictly to `organization_id` | P2 | FR-ORG-03, NFR-SEC-02 |
