import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Truck, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '10vh' }}>
      <div className="text-center" style={{ marginBottom: '64px' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '24px' }}>Inventory Intelligence</h1>
        <p style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>
          Select your role to access AI-powered tools that optimize product analysis, demand forecasting, and competitive tracking.
        </p>
      </div>

      <div className="grid grid-cols-2" style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Customer Card */}
        <div 
          className="glass-card" 
          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '48px 32px' }}
          onClick={() => navigate('/customer')}
        >
          <div style={{ background: 'rgba(63, 185, 80, 0.1)', padding: '24px', borderRadius: '50%', marginBottom: '24px' }}>
            <Users size={48} color="var(--success-color)" />
          </div>
          <h2>Customer Portal</h2>
          <p style={{ marginBottom: '32px' }}>
            Upload product images for automatic classification, compare supplier pricing, and read AI-generated product insights.
          </p>
          <button className="btn btn-primary" style={{ marginTop: 'auto', background: 'var(--success-color)', boxShadow: '0 4px 12px rgba(63, 185, 80, 0.3)' }}>
            Enter as Customer <ArrowRight size={18} />
          </button>
        </div>

        {/* Supplier Card */}
        <div 
          className="glass-card" 
          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '48px 32px' }}
          onClick={() => navigate('/supplier')}
        >
          <div style={{ background: 'rgba(88, 166, 255, 0.1)', padding: '24px', borderRadius: '50%', marginBottom: '24px' }}>
            <Truck size={48} color="var(--accent-color)" />
          </div>
          <h2>Supplier Dashboard</h2>
          <p style={{ marginBottom: '32px' }}>
            Register new products into the ecosystem and view AI-predicted market demand based on your pricing and quality ratings.
          </p>
          <button className="btn btn-primary" style={{ marginTop: 'auto' }}>
            Enter as Supplier <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
