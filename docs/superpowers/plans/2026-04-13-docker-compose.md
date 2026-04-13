# Docker Compose Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `docker-compose.yml` so the ping server container can be managed with `docker compose` commands.

**Architecture:** Single new file at the project root. Wraps the existing `Dockerfile` — no changes to any existing files.

**Tech Stack:** Docker Compose v2 (the `docker compose` CLI plugin, not legacy `docker-compose`)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `docker-compose.yml` | Create | Declare the `ping-server` service, build context, and port mapping |

---

### Task 1: Create `docker-compose.yml` and verify it works

**Files:**
- Create: `docker-compose.yml`

- [ ] **Step 1: Create `docker-compose.yml`**

```yaml
services:
  ping-server:
    build: .
    ports:
      - "8080:8080"
```

- [ ] **Step 2: Verify the file is valid**

Run: `docker compose config`
Expected: Docker prints the resolved config with no errors

- [ ] **Step 3: Build and start the container**

Run: `docker compose up --build -d`
Expected: image builds and container starts, output ends with `Container ping-server-ping-server-1  Started`

- [ ] **Step 4: Smoke test the ping endpoint**

Run: `curl -s http://localhost:8080/ping`
Expected output: `{"status":200,"msg":"PONG"}`

- [ ] **Step 5: Smoke test the 404 route**

Run: `curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/unknown`
Expected output: `404`

- [ ] **Step 6: Stop and remove the container**

Run: `docker compose down`
Expected: container stopped and removed

- [ ] **Step 7: Commit**

```bash
git add docker-compose.yml
git commit -m "feat: add docker-compose.yml for container management"
```
