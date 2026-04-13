# Ping Server — Design Spec

**Date:** 2026-04-13

## Overview

A minimal Dockerized Node.js HTTP server with a single `GET /ping` endpoint that returns a JSON pong response. Uses only Node's built-in `http` module — no external dependencies.

## Goals

- Respond to `GET /ping` with `{"status": 200, "msg": "PONG"}`
- Run inside a Docker container on port `8080`
- Zero external npm dependencies

## File Structure

```
ping-server/
├── server.js         # HTTP server using built-in http module
├── package.json      # Project metadata and npm start script
├── Dockerfile        # Container build instructions
└── .dockerignore     # Excludes node_modules from build context
```

## Components

### `server.js`

- Creates an HTTP server using `http.createServer`
- Routes:
  - `GET /ping` → status `200`, `Content-Type: application/json`, body `{"status": 200, "msg": "PONG"}`
  - All other routes → status `404`, body `{"status": 404, "msg": "Not Found"}`
- Listens on port `8080`
- Logs the listening port to stdout on startup

### `package.json`

- `"main": "server.js"`
- `"scripts": { "start": "node server.js" }`
- No dependencies or devDependencies

### `Dockerfile`

- Base image: `node:22-alpine`
- `WORKDIR /app`
- Copy `package*.json` first for Docker layer cache efficiency, then `npm install`
- Copy remaining source files
- `EXPOSE 8080`
- `CMD ["npm", "start"]`

### `.dockerignore`

Excludes from build context:
- `node_modules`
- `.npm-cache`

## Data Flow

```
Client → GET /ping → Docker container (port 8080) → server.js → 200 {"status": 200, "msg": "PONG"}
```

## Error Handling

- Unmatched routes return `404` JSON response
- No try/catch needed — no async operations or external calls

## Running

**Locally:**
```bash
npm start
```

**Docker:**
```bash
docker build -t ping-server .
docker run -p 8080:8080 ping-server
# Test:
curl http://localhost:8080/ping
```
