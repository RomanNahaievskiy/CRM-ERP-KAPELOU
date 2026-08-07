# KAPELOU Installed Base Management System

Customer portal and backend API for the KAPELOU Installed Base Management System.

## Structure

- `apps/web/` — React web application
- `apps/api/` — Fastify backend API with MySQL 5.7 support
- `packages/contracts/` — shared API schemas and types
- `packages/` — reusable packages
- `database/` — database schema and migrations
- `docs/` — requirements and architecture decisions
- `integrations/` — external system integrations
- `tests/` — cross-application and acceptance tests

## Development

```bash
npm install
npm run dev:web
npm run dev:api
```

Production build:

```bash
npm run build
npm run test
```

## Cityhost Node.js

The API supports both a numeric TCP `PORT` for local development and a Unix socket path supplied through `PORT` or `SOCKET_PATH` by Cityhost. The configured startup command is:

```bash
npm run start --workspace=@kapelou/api
```
