import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Pricing.css';

export default function Pricing() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api.getPlans().then(setPlans).catch(console.error);
  }, []);

  return (
    <div className="pricing-page">
      <header className="pricing-header">
        <h1>Choose your plan</h1>
        <p>Flexible subscription tiers demonstrating SaaS monetization patterns</p>
      </header>

      <div className="pricing-grid">
        {plans.map((plan, i) => (
          <div key={plan.id} className={`pricing-card card ${i === 1 ? 'featured' : ''}`}>
            {i === 1 && <div className="popular-badge">Most popular</div>}
            <h2>{plan.name}</h2>
            <div className="price">
              {plan.priceMonthly === 0 ? (
                <span className="price-amount">Free</span>
              ) : (
                <>
                  <span className="price-amount">${plan.priceMonthly}</span>
                  <span className="price-period">/month</span>
                </>
              )}
            </div>
            <ul className="pricing-features">
              <li>{formatStorage(plan.storageLimitMb)} storage</li>
              <li>{plan.maxVaultItems.toLocaleString()} vault items</li>
              <li>{plan.maxTeamMembers} team {plan.maxTeamMembers === 1 ? 'member' : 'members'}</li>
              {plan.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <button className={i === 1 ? 'btn-primary' : 'btn-secondary'} style={{ width: '100%' }}>
              {plan.priceMonthly === 0 ? 'Current plan' : 'Upgrade'}
            </button>
          </div>
        ))}
      </div>

      <div className="pricing-note card">
        <h3>SaaS Billing Model</h3>
        <p>
          Plans are stored in PostgreSQL and enforced at the API layer — vault item limits,
          storage quotas, and team seat counts are checked on every create operation.
          This demonstrates feature gating, a core pattern in subscription SaaS products.
        </p>
      </div>
    </div>
  );
}

function formatStorage(mb) {
  if (mb >= 1024) return `${(mb / 1024).toFixed(0)} GB`;
  return `${mb} MB`;
}
