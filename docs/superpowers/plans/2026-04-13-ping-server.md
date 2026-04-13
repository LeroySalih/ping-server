# Ping Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Dockerized Node.js HTTP server that responds to `GET /ping` with `{"status": 200, "msg": "PONG"}` on port 8080.

**Architecture:** Single `server.js` using Node's built-in `http` module with no external dependencies. A `package.json` provides the `npm start` entrypoint. A `Dockerfile` wraps it in a `node:22-alpine` container.

**Tech Stack:** Node.js 22, built-in `http` module, built-in `node:test` runner, Docker (node:22-alpine)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `package.json` | Create | Project metadata, `npm start` script, `npm test` script |
| `server.js` | Create | HTTP server, routing, JSON responses |
| `server.test.js` | Create | Integration tests using `node:test` |
| `Dockerfile` | Create | Container build instructions |
| `.dockerignore` | Create | Excludes `node_modules`, `.npm-cache` from build context |

---

### Task 1: Scaffold `package.json`

**Files:**
- Create: `package.json`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "ping-server",
  "version": "1.0.0",
  "description": "Minimal Node.js ping server",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "test": "node --test server.test.js"
  },
  "license": "MIT"
}
```

- [ ] **Step 2: Verify it parses correctly**

Run: `node -e "require('./package.json')"`
Expected: no output (silent success)

- [ ] **Step 3: Commit**

```bash
git add package.json
git commit -m "feat: scaffold package.json"
```

---

### Task 2: Write failing tests

**Files:**
- Create: `server.test.js`

- [ ] **Step 1: Create `server.test.js`**

```js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from './server.js';

before(() => new Promise((resolve) => server.listen(8080, resolve)));
after(() => new Promise((resolve) => server.close(resolve)));

// Helper: make a GET request and return { statusCode, body }
function get(path) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: 'localhost', port: 8080, path }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          reject(new Error(`Failed to parse response body as JSON: ${raw}`));
        }
      });
    });
    req.on('error', reject);
  });
}

test('GET /ping returns 200 with PONG body', async () => {
  const { statusCode, body } = await get('/ping');
  assert.equal(statusCode, 200);
  assert.deepEqual(body, { status: 200, msg: 'PONG' });
});

test('GET /unknown returns 404', async () => {
  const { statusCode, body } = await get('/unknown');
  assert.equal(statusCode, 404);
  assert.deepEqual(body, { status: 404, msg: 'Not Found' });
});
```

- [ ] **Step 2: Run tests — verify they fail**

Run: `node --test server.test.js`
Expected: FAIL — `Error [ERR_MODULE_NOT_FOUND]` or `SyntaxError` (server.js doesn't exist yet)

- [ ] **Step 3: Commit failing tests**

```bash
git add server.test.js
git commit -m "test: add failing integration tests for GET /ping"
```

---

### Task 3: Implement `server.js`

**Files:**
- Create: `server.js`

- [ ] **Step 1: Create `server.js`**

```js
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET' && req.url === '/ping') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 200, msg: 'PONG' }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ status: 404, msg: 'Not Found' }));
});

// Only auto-listen when run directly (not imported by tests)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const PORT = 8080;
  server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

export { server };
```

- [ ] **Step 2: Run tests**

Run: `npm test`
Expected: both tests PASS

```
▶ GET /ping returns 200 with PONG body
  ✔ GET /ping returns 200 with PONG body
▶ GET /unknown returns 404
  ✔ GET /unknown returns 404
```

- [ ] **Step 3: Verify `npm start` works**

Run: `npm start`
Expected output: `Server listening on port 8080`
Stop with `Ctrl+C`.

- [ ] **Step 4: Commit**

```bash
git add server.js
git commit -m "feat: implement GET /ping endpoint using built-in http module"
```

---

### Task 4: Create `Dockerfile` and `.dockerignore`

**Files:**
- Create: `Dockerfile`
- Create: `.dockerignore`

- [ ] **Step 1: Create `.dockerignore`**

```
node_modules
.npm-cache
docs
*.test.js
```

- [ ] **Step 2: Create `Dockerfile`**

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY server.js ./

EXPOSE 8080

CMD ["npm", "start"]
```

- [ ] **Step 3: Commit**

```bash
git add Dockerfile .dockerignore
git commit -m "feat: add Dockerfile and .dockerignore"
```

---

### Task 5: Build and smoke-test the Docker container

**Files:** none (verification only)

- [ ] **Step 1: Build the image**

Run: `docker build -t ping-server .`
Expected: `Successfully built <image-id>` (or `naming to docker.io/library/ping-server`)

- [ ] **Step 2: Run the container**

Run: `docker run -d -p 8080:8080 --name ping-server ping-server`
Expected: container ID printed, no immediate exit

- [ ] **Step 3: Hit the ping endpoint**

Run: `curl -s http://localhost:8080/ping`
Expected output: `{"status":200,"msg":"PONG"}`

- [ ] **Step 4: Hit an unknown route**

Run: `curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/unknown`
Expected output: `404`

- [ ] **Step 5: Stop and remove the container**

```bash
docker stop ping-server && docker rm ping-server
```

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "chore: verify Docker build and smoke tests pass"
```
