# DataVault — SaaS Sample Project Presentation

> **Secure Cloud Data Vault** · Node.js + React + PostgreSQL

A fully functional sample SaaS application designed for project presentations, technical demos, and portfolio showcases. DataVault demonstrates modern multi-tenant architecture, subscription tiers, role-based access control, and audit logging.

---

## Quick Start

### Option 1: Docker (recommended for demos)

```bash
docker compose up --build
```

| Service    | URL                          |
|------------|------------------------------|
| Frontend   | http://localhost:3000        |
| API        | http://localhost:4000/api    |
| PostgreSQL | localhost:5432               |

### Option 2: Local development

```bash
# 1. Start PostgreSQL and run migrations
docker compose up postgres -d

# 2. Backend
cd backend && npm install && npm run dev

# 3. Frontend (new terminal)
cd frontend && npm install && npm run dev
```

Copy `.env.example` to `.env` and adjust as needed.

---

## Demo Credentials

| Field    | Value              |
|----------|--------------------|
| Email    | `demo@datavault.io` |
| Password | `demo1234`         |

The demo account is on the **Professional** plan with pre-seeded vault items and audit history.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  React 18 SPA (Vite) — Landing, Dashboard, Vault, Pricing  │
└────────────────────────────┬────────────────────────────────┘
                             │ REST + JWT
┌────────────────────────────▼────────────────────────────────┐
│                        API LAYER                            │
│  Node.js + Express — Auth, RBAC, Plan enforcement, CRUD     │
└────────────────────────────┬────────────────────────────────┘
                             │ SQL (pg)
┌────────────────────────────▼────────────────────────────────┐
│                      DATA LAYER                             │
│  PostgreSQL 16 — Multi-tenant schema, pgcrypto, audit logs  │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema

| Table           | Purpose                                    |
|-----------------|--------------------------------------------|
| `plans`         | Subscription tiers (Starter, Pro, Enterprise) |
| `organizations` | Tenant workspaces with plan + storage usage |
| `users`         | Members with roles (admin, member)          |
| `vault_items`   | Encrypted document metadata                 |
| `audit_logs`    | Compliance and activity tracking            |

---

## SaaS Features Demonstrated

- **Multi-tenancy** — Organizations isolated by `organization_id` on every query
- **Subscription tiers** — Plan limits enforced at API (storage, items, seats)
- **Authentication** — JWT tokens with bcrypt password hashing
- **RBAC** — Admin vs member roles with middleware guards
- **Audit trail** — Every login, create, and delete logged
- **Usage dashboard** — Real-time stats from PostgreSQL aggregates
- **Self-service signup** — Register creates org + admin user on Starter plan

---

## API Endpoints

| Method | Endpoint                  | Auth | Description              |
|--------|---------------------------|------|--------------------------|
| GET    | `/api/health`             | No   | Health check             |
| POST   | `/api/auth/login`         | No   | User login               |
| POST   | `/api/auth/register`      | No   | New workspace signup     |
| GET    | `/api/dashboard/stats`    | Yes  | Usage metrics            |
| GET    | `/api/dashboard/activity` | Yes  | Audit log feed           |
| GET    | `/api/vault`              | Yes  | List vault items         |
| POST   | `/api/vault`              | Yes  | Create vault item        |
| DELETE | `/api/vault/:id`          | Yes  | Delete vault item        |
| GET    | `/api/teams/plans`        | No   | Pricing plans            |
| GET    | `/api/teams/members`      | Yes  | Team roster              |

---

## Presentation Guide

See [docs/PRESENTATION.md](docs/PRESENTATION.md) for a full slide-by-slide presentation script.

### Suggested Demo Flow (10 minutes)

1. **Landing page** — Show value prop, tech stack, architecture diagram
2. **Login** — Use demo credentials
3. **Dashboard** — Highlight usage metrics, plan features, audit activity
4. **Vault** — Browse seeded items, create a new document
5. **Team** — Show RBAC with admin and member roles
6. **Pricing** — Explain subscription model and API-level enforcement

---

## Project Structure

```
datavault/
├── backend/           # Node.js Express API
│   └── src/
│       ├── config/    # Database connection
│       ├── middleware/# JWT auth + RBAC
│       └── routes/    # REST endpoints
├── frontend/          # React SPA
│   └── src/
│       ├── api/       # API client
│       ├── components/# Layout shell
│       └── pages/     # Landing, Dashboard, Vault, etc.
├── database/          # PostgreSQL init script
├── docs/              # Presentation materials
└── docker-compose.yml # Full stack orchestration
```

---

## Tech Stack

| Layer      | Technology        |
|------------|-------------------|
| Frontend   | React 18, Vite, React Router |
| Backend    | Node.js, Express  |
| Database   | PostgreSQL 16     |
| Auth       | JWT, bcryptjs     |
| DevOps     | Docker Compose    |

---

## License

MIT — Free to use for presentations, portfolios, and learning.
