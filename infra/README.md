# Infrastructure

- `jenkins/` — Jenkins controller in Docker and the Windows agent (ADR-0007, runbook `docs/runbooks/jenkins.md`).
- `dev/` — Docker Compose for the local backend: PostgreSQL 17 (port 5433) and Mailpit (http://localhost:8025), plus an optional API container (ADR-0013, runbook `docs/runbooks/local-backend.md`).
- Later: deployment configuration for launch (Step 12).
