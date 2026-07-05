# DataVault — Project Presentation

**Secure Cloud Data Vault SaaS**  
Node.js · React · PostgreSQL

---

## Slide 1: Title

### DataVault
**Enterprise-grade secure document storage as a Service**

A sample SaaS project demonstrating modern full-stack architecture for technical presentations and portfolio reviews.

**Presenter:** [Your Name]  
**Date:** [Presentation Date]

---

## Slide 2: The Problem

Organizations struggle to:

- Store sensitive documents securely across distributed teams
- Maintain compliance with audit requirements (SOC 2, GDPR)
- Control access with granular role-based permissions
- Scale storage and features as the business grows

**Solution:** A cloud-native data vault with encryption, multi-tenancy, and subscription-based feature gating.

---

## Slide 3: Product Overview

| Capability | Description |
|------------|-------------|
| Secure Vault | AES-256 encrypted document storage |
| Multi-Tenant | Isolated workspaces per organization |
| Team RBAC | Admin and member roles |
| Audit Logs | Full activity trail for compliance |
| Subscription Plans | Starter (free), Professional, Enterprise |
| Usage Dashboard | Real-time storage and activity metrics |

**Live demo:** http://localhost:3000

---

## Slide 4: Technology Stack

```
Frontend          Backend           Database
─────────         ────────          ──────────
React 18          Node.js 20        PostgreSQL 16
Vite              Express 4         pgcrypto
React Router      JWT + bcrypt      JSONB features
CSS (custom)      pg driver         Multi-tenant schema
```

**Why this stack?**
- **React** — Component-driven UI, fast iteration, large ecosystem
- **Node.js** — JavaScript full-stack, non-blocking I/O for APIs
- **PostgreSQL** — ACID compliance, JSONB for flexible plan features, row-level tenant isolation

---

## Slide 5: System Architecture

```mermaid
graph TB
    subgraph Client
        A[React SPA]
    end
    subgraph API
        B[Express REST API]
        C[Auth Middleware]
        D[Plan Enforcement]
    end
    subgraph Data
        E[(PostgreSQL)]
    end
    A -->|HTTPS / JWT| B
    B --> C
    B --> D
    C --> E
    D --> E
```

**Request flow:**
1. User authenticates → receives JWT
2. Every API call includes `Authorization: Bearer <token>`
3. Middleware validates token, loads user + org + plan
4. Business logic enforces plan limits before mutations
5. Audit log written for compliance-sensitive actions

---

## Slide 6: Database Design

### Entity Relationship

```
plans ──< organizations ──< users
                │
                ├──< vault_items
                └──< audit_logs
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| `organization_id` on all tenant tables | Simple, effective multi-tenancy |
| Plans as reference table | Easy to add tiers without code changes |
| `features` as JSONB | Flexible feature flags per plan |
| `audit_logs` append-only | Compliance-friendly activity history |
| pgcrypto for passwords | Database-native bcrypt via `crypt()` |

---

## Slide 7: Multi-Tenancy Model

Every data query is scoped to the authenticated user's organization:

```sql
SELECT * FROM vault_items
WHERE organization_id = $1  -- from JWT payload
ORDER BY updated_at DESC;
```

**Tenant isolation guarantees:**
- Users can only see their organization's data
- Plan limits checked per organization
- Audit logs partitioned by organization
- New signups create a fresh organization + admin user

---

## Slide 8: Authentication & Authorization

### Authentication (JWT)
- Login returns signed token (24h expiry)
- Token payload: `userId`, `email`, `organizationId`, `role`
- Passwords hashed with bcrypt (register) or pgcrypto (seed data)

### Authorization (RBAC)

| Role | Permissions |
|------|-------------|
| **admin** | Full vault CRUD, team view, plan management |
| **member** | Vault CRUD within org, no admin actions |

Middleware chain: `authenticate` → `requireAdmin` (where needed)

---

## Slide 9: Subscription & Feature Gating

### Three Tiers

| Plan | Price | Storage | Items | Seats |
|------|-------|---------|-------|-------|
| Starter | Free | 100 MB | 10 | 1 |
| Professional | $29/mo | 5 GB | 500 | 10 |
| Enterprise | $99/mo | 50 GB | 10,000 | 100 |

### Enforcement Example

```javascript
if (itemCount >= plan.max_vault_items) {
  return res.status(403).json({
    error: 'Vault item limit reached. Upgrade your plan.'
  });
}
```

Limits enforced server-side — never trust the client.

---

## Slide 10: API Design

RESTful endpoints with consistent patterns:

| Resource | Pattern |
|----------|---------|
| Auth | `POST /api/auth/login`, `POST /api/auth/register` |
| Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/activity` |
| Vault | `GET/POST /api/vault`, `DELETE /api/vault/:id` |
| Teams | `GET /api/teams/members`, `GET /api/teams/plans` |

**Conventions:**
- JSON request/response bodies
- `401` for auth failures, `403` for plan/role limits
- Health check at `/api/health` for monitoring

---

## Slide 11: Frontend Architecture

### Page Structure

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | Landing | Marketing + architecture overview |
| `/login` | Login | Auth + self-service registration |
| `/dashboard` | Dashboard | Usage metrics + activity feed |
| `/vault` | Vault | Document CRUD interface |
| `/team` | Team | Member roster + RBAC info |
| `/pricing` | Pricing | Plan comparison |

### State Management
- Local storage for JWT + user session
- Fetch-based API client with auth headers
- No external state library — keeps demo simple

---

## Slide 12: Live Demo Script

### Step-by-step (10 min)

1. **Landing page** (`/`)
   - Point out tech stack cards and ASCII architecture
   - Mention demo credentials

2. **Login** (`/login`)
   - `demo@datavault.io` / `demo1234`
   - Note JWT stored in localStorage

3. **Dashboard** (`/dashboard`)
   - Show vault item count vs limit
   - Storage usage progress bar
   - Recent audit activity feed

4. **Vault** (`/vault`)
   - Browse 5 seeded documents
   - Create a new item → watch audit log update
   - Show encryption status badges

5. **Team** (`/team`)
   - Two members: admin + member
   - Explain RBAC model

6. **Pricing** (`/pricing`)
   - Three tiers with feature comparison
   - Explain server-side enforcement

---

## Slide 13: Security Considerations

| Area | Implementation | Production Upgrade |
|------|----------------|-------------------|
| Passwords | bcrypt + pgcrypto | Argon2, password policies |
| Tokens | JWT (HS256) | RS256, refresh tokens, rotation |
| Encryption | Status metadata | Actual file encryption (AES-256-GCM) |
| Tenant isolation | Query scoping | Row-level security (RLS) policies |
| Rate limiting | Not implemented | express-rate-limit per tenant |
| HTTPS | Dev HTTP | TLS termination at load balancer |

---

## Slide 14: Scalability Path

### Current (Demo)
- Single Node.js process
- Single PostgreSQL instance
- Docker Compose for local dev

### Production Evolution

```
Load Balancer → API replicas (PM2/K8s)
                     ↓
              PostgreSQL (primary + replicas)
                     ↓
              Redis (session cache, rate limits)
                     ↓
              S3 (actual file storage)
```

- Horizontal API scaling behind load balancer
- Read replicas for dashboard analytics
- Object storage for encrypted file blobs
- Background workers for audit log archival

---

## Slide 15: What We Built

### Deliverables

- [x] Full-stack SaaS application (Node.js + React + PostgreSQL)
- [x] Multi-tenant database schema with seed data
- [x] JWT authentication with RBAC
- [x] Subscription plan enforcement
- [x] Audit logging for compliance
- [x] Docker Compose for one-command deployment
- [x] Presentation-ready landing page
- [x] Demo account with realistic data

### Lines of Code (approx.)

| Component | Files | Purpose |
|-----------|-------|---------|
| Backend API | 8 | REST endpoints, auth, business logic |
| Frontend SPA | 12 | UI pages, routing, API client |
| Database | 1 | Schema, seeds, indexes |
| DevOps | 3 | Docker, nginx, compose |

---

## Slide 16: Q&A

### Common Questions

**Q: Why not use an ORM?**  
A: Raw SQL keeps the demo transparent — easy to show tenant scoping in presentations.

**Q: How is this different from Google Drive?**  
A: DataVault focuses on enterprise compliance (audit logs, RBAC, plan enforcement) rather than file sync.

**Q: Can this scale to thousands of tenants?**  
A: The schema supports it. Production would add connection pooling (PgBouncer), caching, and RLS policies.

**Q: Is the encryption real?**  
A: Password hashing is real (bcrypt). Document encryption is metadata-only in this demo — production would encrypt file blobs.

---

## Appendix: Setup Commands

```bash
# Clone and start
git clone <repo-url> datavault
cd datavault
docker compose up --build

# Verify
curl http://localhost:4000/api/health
open http://localhost:3000
```

**Demo login:** `demo@datavault.io` / `demo1234`

---

*DataVault — Sample SaaS Project Presentation*
