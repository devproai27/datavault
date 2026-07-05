-- DataVault SaaS — PostgreSQL Schema
-- Multi-tenant secure document vault with subscription tiers

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Subscription plans
CREATE TABLE plans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0,
  storage_limit_mb INTEGER NOT NULL DEFAULT 100,
  max_vault_items INTEGER NOT NULL DEFAULT 10,
  max_team_members INTEGER NOT NULL DEFAULT 1,
  features JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO plans (name, slug, price_monthly, storage_limit_mb, max_vault_items, max_team_members, features) VALUES
  ('Starter', 'starter', 0, 100, 10, 1, '["Basic encryption", "1 workspace", "Email support"]'),
  ('Professional', 'professional', 29.00, 5120, 500, 10, '["AES-256 encryption", "Audit logs", "Team sharing", "Priority support"]'),
  ('Enterprise', 'enterprise', 99.00, 51200, 10000, 100, '["SSO ready", "Custom retention", "Dedicated support", "SLA 99.9%"]');

-- Organizations (tenants)
CREATE TABLE organizations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  plan_id INTEGER NOT NULL REFERENCES plans(id) DEFAULT 1,
  storage_used_mb INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  organization_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  avatar_url VARCHAR(500),
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Vault items (encrypted documents metadata)
CREATE TABLE vault_items (
  id SERIAL PRIMARY KEY,
  organization_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL DEFAULT 'general',
  file_size_kb INTEGER NOT NULL DEFAULT 0,
  encryption_status VARCHAR(50) NOT NULL DEFAULT 'encrypted',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit log for compliance
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  organization_id INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id INTEGER,
  metadata JSONB DEFAULT '{}',
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_vault_items_org ON vault_items(organization_id);
CREATE INDEX idx_audit_logs_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Seed demo organization and user (password: demo1234)
INSERT INTO organizations (name, slug, plan_id, storage_used_mb) VALUES
  ('Acme Corp', 'acme-corp', 2, 1240);

INSERT INTO users (email, password_hash, full_name, role, organization_id) VALUES
  ('demo@datavault.io', crypt('demo1234', gen_salt('bf')), 'Alex Morgan', 'admin', 1),
  ('jordan@acme-corp.com', crypt('demo1234', gen_salt('bf')), 'Jordan Lee', 'member', 1);

INSERT INTO vault_items (organization_id, created_by, title, description, category, file_size_kb, tags) VALUES
  (1, 1, 'Q4 Financial Report', 'Quarterly financial summary and projections', 'finance', 2048, ARRAY['finance', 'quarterly']),
  (1, 1, 'Employee Handbook 2026', 'Updated HR policies and benefits guide', 'hr', 1536, ARRAY['hr', 'policies']),
  (1, 2, 'Client Contract — Northwind', 'Signed MSA with Northwind Traders', 'legal', 512, ARRAY['legal', 'contracts']),
  (1, 1, 'Product Roadmap', 'Engineering priorities for H2 2026', 'product', 256, ARRAY['product', 'roadmap']),
  (1, 2, 'Security Audit Report', 'Annual penetration test findings', 'security', 4096, ARRAY['security', 'compliance']);

INSERT INTO audit_logs (organization_id, user_id, action, resource_type, resource_id, metadata) VALUES
  (1, 1, 'vault_item.created', 'vault_item', 1, '{"title": "Q4 Financial Report"}'),
  (1, 1, 'user.login', 'user', 1, '{"method": "password"}'),
  (1, 2, 'vault_item.created', 'vault_item', 3, '{"title": "Client Contract — Northwind"}'),
  (1, 1, 'vault_item.viewed', 'vault_item', 4, '{"title": "Product Roadmap"}'),
  (1, 2, 'user.login', 'user', 2, '{"method": "password"}');
