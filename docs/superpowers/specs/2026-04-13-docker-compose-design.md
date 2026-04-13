# Docker Compose — Design Spec

**Date:** 2026-04-13

## Overview

Add a `docker-compose.yml` to the project root so the ping server container can be managed with `docker compose` commands instead of raw `docker` CLI calls.

## File

```yaml
services:
  ping-server:
    build: .
    ports:
      - "8080:8080"
```

## Usage

```bash
docker compose up --build   # build image and start container
docker compose up -d        # start detached (background)
docker compose down         # stop and remove container
```

## Scope

- One new file: `docker-compose.yml` at project root
- No changes to `Dockerfile`, `server.js`, or any other existing file
- No volumes, environment variables, or additional services needed
