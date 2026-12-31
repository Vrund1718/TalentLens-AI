# Team Collaboration, Git Workflow & Rollback Guide

This guide keeps both teammates aligned, prevents broken code on `main`, makes every change visible, and gives you a safe "undo" button if a commit goes wrong.

---

## 1. Golden Rules for Merging into `main`

1. **`main` must ALWAYS be working and runnable.** Never push directly to `main`.
2. **One task = One branch = One Pull Request (PR).**
   - Branch naming convention:
     - `feat/<module>-<short-name>` (e.g., `feat/auth-jwt-login`)
     - `fix/<module>-<short-name>` (e.g., `fix/jobs-tenant-filter`)
     - `docs/<topic>` (e.g., `docs/update-er-diagram`)
     - `chore/<topic>` (e.g., `chore/ci-ruff-config`)
3. **Every PR requires:**
   - Passing GitHub Actions CI (`lint`, `pytest`, `frontend build`)
   - Review and approval from your teammate
   - An updated entry in [`docs/PROGRESS.md`](PROGRESS.md)
   - Filled-out PR checklist (`.github/PULL_REQUEST_TEMPLATE.md`)
4. **Use "Squash and Merge" on GitHub** when merging a PR:
   - Your messy work-in-progress commits on your branch get combined into **one clean commit** on `main`.
   - Use **Conventional Commit** titles for that merge commit:
     - `feat(jobs): add job creation endpoint with tenant isolation`
     - `fix(auth): validate expired refresh tokens`
     - `docs(arch): document resume upload sequence diagram`
5. **Delete the feature branch** on GitHub after merging so old branches don't confuse teammates.

---

## 2. One-Time Setup & Daily Teammate Workflow

### One-Time Setup (Do Once After Cloning)
Enable the shared Git hooks in `.githooks/` so Git automatically checks branch safety, fetches `origin/main` updates, validates commit messages, and blocks committing secrets:

```bash
git config core.hooksPath .githooks
```

### Daily Workflow (Step-by-Step)

```bash
# 1. Start from the latest main
git checkout main
git pull origin main

# 2. Create a branch for your task
git checkout -b feat/jobs-create-api

# 3. Code, write tests, and update docs/PROGRESS.md

# 4. ALWAYS fetch & merge your teammate's latest main changes BEFORE pushing
git fetch origin
git merge origin/main

# 5. Run local checks AFTER syncing (backend tests/lint + frontend build)

# 6. Stage and commit (Conventional Commit format enforced by .githooks/commit-msg)
git add .
git commit -m "feat(jobs): implement job creation endpoint"

# 7. Push your branch and open a PR on GitHub (.githooks/pre-push verifies main sync)
git push -u origin feat/jobs-create-api
```

**Avoiding merge conflicts between two teammates:**
- Work on **different modules** at the same time (e.g., Teammate A works in `backend/app/modules/jobs/`, Teammate B works in `backend/app/modules/auth/` or `frontend/`).
- Keep PRs small (1–3 days of work max, ~200–400 lines when possible).
- Pull/merge `origin/main` into your branch daily and right before pushing so conflicts are tiny and easy to resolve.

---

## 3. How to Undo / Remove a Commit Safely (Rollback Guide)

Choosing the right command depends on **whether the commit was already pushed to `main`** or **only exists on your own branch**.

### Case A: You want to undo a commit that is ALREADY on `main` (SAFE — use `git revert`)
Never rewrite `main`'s history (`reset` or `push --force`), because that breaks your teammate's local copy. Instead, create a **new commit that cleanly reverses the bad commit**:

```bash
# Find the commit ID you want to undo
git log --oneline -n 10

# Create a branch to revert that commit safely
git checkout main
git pull origin main
git checkout -b fix/revert-bad-commit

# Revert the specific commit (this keeps history safe for your teammate)
git revert <commit-hash>

# Push and open a PR (or click "Revert" directly on the merged PR page in GitHub!)
git push -u origin fix/revert-bad-commit
```

> **Tip:** GitHub also has a built-in **"Revert"** button on every merged Pull Request. Clicking it automatically creates a revert PR for you!

### Case B: You made a bad commit ONLY on your local branch (not pushed yet)
- **Undo the last commit, KEEP your file edits** (so you can fix and recommit):
  ```bash
  git reset --soft HEAD~1
  ```
- **Undo the last commit, DISCARD the edits completely** (careful — cannot recover uncommitted edits):
  ```bash
  git reset --hard HEAD~1
  ```

### Case C: You pushed a mistake to your OWN feature branch (before merging to `main`)
You can fix it with `git revert <commit-hash>` and `git push` (safest), or if nobody else is using your feature branch:
```bash
git reset --soft HEAD~1
# make fixes, commit again, then:
git push --force-with-lease
```
*(Always prefer `--force-with-lease` over `--force`, and NEVER use either on `main`.)*

---

## 4. Recommended GitHub Repository Settings (5-Minute Setup)

Once you push this repo to `https://github.com/Vrund1718/TalentLens-AI`, the repo owner should go to **GitHub → Settings → Branches → Add branch protection rule** for `main`:
- [x] **Require a pull request before merging** (Require approvals: `1`)
- [x] **Require status checks to pass before merging** (select the CI workflow jobs)
- [x] **Require branches to be up to date before merging** (forces teammates to sync latest `main` before merging)
- [x] **Require conversation resolution before merging**
- [x] **Do not allow bypassing the above settings** (recommended, or leave off only for emergencies)
- [x] In **Settings → General → Pull Requests**: enable **Allow squash merging** and **Automatically delete head branches**.

---

## 5. Keeping Progress Visible After Every Change

To make sure both teammates always know what changed and why:
1. Update [`docs/PROGRESS.md`](PROGRESS.md) in every PR (date, teammate/author, what was added, verification results, next task).
2. Add an Architecture Decision Record in `docs/decisions/` whenever you pick a tool, schema design, or trade-off.
3. Never mark a feature `[x]` in `docs/PROGRESS.md` unless tests actually ran and passed.
