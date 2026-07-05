import { Link } from 'react-router-dom';
import './Landing.css';

const features = [
  { icon: '🔒', title: 'AES-256 Encryption', desc: 'Every document encrypted at rest and in transit with enterprise-grade security.' },
  { icon: '🏢', title: 'Multi-Tenant Architecture', desc: 'Isolated workspaces per organization with role-based access control.' },
  { icon: '📊', title: 'Audit & Compliance', desc: 'Full activity logs for SOC 2, GDPR, and internal compliance requirements.' },
  { icon: '👥', title: 'Team Collaboration', desc: 'Share vault items securely with admins, members, and custom roles.' },
  { icon: '📈', title: 'Usage Analytics', desc: 'Real-time storage and activity dashboards for every workspace.' },
  { icon: '⚡', title: 'API-First Design', desc: 'RESTful API ready for integrations with your existing toolchain.' },
];

const stack = [
  { layer: 'Frontend', tech: 'React 18 + Vite', color: '#61dafb' },
  { layer: 'Backend', tech: 'Node.js + Express', color: '#68a063' },
  { layer: 'Database', tech: 'PostgreSQL 16', color: '#336791' },
  { layer: 'Auth', tech: 'JWT + bcrypt', color: '#f59e0b' },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-brand">
          <span>🔐</span> DataVault
        </div>
        <nav className="landing-nav">
          <Link to="/pricing">Pricing</Link>
          <Link to="/login" className="btn-secondary">Sign in</Link>
          <Link to="/login" className="btn-primary">Start free trial</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-badge">SaaS Sample Project Presentation</div>
        <h1>Secure your data.<br /><span className="gradient-text">Scale your business.</span></h1>
        <p className="hero-sub">
          DataVault is a cloud-native secure document vault built with Node.js, React, and PostgreSQL —
          demonstrating modern SaaS architecture, multi-tenancy, and subscription billing patterns.
        </p>
        <div className="hero-actions">
          <Link to="/login" className="btn-primary btn-lg">Try live demo</Link>
          <a href="#architecture" className="btn-secondary btn-lg">View architecture</a>
        </div>
        <div className="demo-credentials">
          <strong>Demo login:</strong> demo@datavault.io / demo1234
        </div>
      </section>

      <section className="stack-section" id="architecture">
        <h2>Technology Stack</h2>
        <div className="stack-grid">
          {stack.map((s) => (
            <div key={s.layer} className="stack-card" style={{ borderTopColor: s.color }}>
              <div className="stack-layer">{s.layer}</div>
              <div className="stack-tech">{s.tech}</div>
            </div>
          ))}
        </div>
        <div className="arch-diagram card">
          <pre>{`┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│  React SPA  │────▶│  Express    │────▶│  PostgreSQL  │
│  (Vite)     │ JWT │  REST API   │ SQL │  Multi-tenant│
└─────────────┘     └─────────────┘     └──────────────┘
       │                    │                     │
   Dashboard            Auth + RBAC          orgs · users
   Vault UI             Vault CRUD           vault_items
   Pricing              Audit logs           plans · audit`}</pre>
        </div>
      </section>

      <section className="features-section">
        <h2>Core SaaS Capabilities</h2>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to explore?</h2>
          <p>Sign in with the demo account or register a new workspace to see multi-tenant SaaS in action.</p>
          <Link to="/login" className="btn-primary btn-lg">Launch demo →</Link>
        </div>
      </section>

      <footer className="landing-footer">
        <p>DataVault — Sample SaaS Project · Node.js + React + PostgreSQL</p>
      </footer>
    </div>
  );
}
