import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, ChevronRight, Landmark, CheckCircle, BarChart } from 'lucide-react';

export default function Landing() {
  const [stats, setStats] = useState({
    votesCast: 142084,
    registeredVoters: 241088,
    activeNodes: 87
  });

  // Simple stats incremental effect
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        votesCast: prev.votesCast + Math.floor(Math.random() * 3),
        registeredVoters: prev.registeredVoters + Math.floor(Math.random() * 2),
        activeNodes: 87 + (Math.random() > 0.8 ? (Math.random() > 0.5 ? 1 : -1) : 0)
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '80px', padding: '40px 0' }}>
      
      {/* Hero Section */}
      <section style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '24px',
        position: 'relative',
        padding: '60px 20px'
      }}>
        {/* Glow Effects */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, var(--primary-glow) 0%, rgba(0,0,0,0) 70%)',
          zIndex: -1
        }} />
        
        <div className="badge badge-voter" style={{ gap: '6px', fontSize: '12px', padding: '6px 12px' }}>
          <Sparkles size={14} />
          <span>The Future of Secure Elections</span>
        </div>

        <h1 style={{
          fontSize: '56px',
          fontWeight: 800,
          lineHeight: '1.1',
          maxWidth: '800px',
          background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--primary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'var(--font-sans)',
          letterSpacing: '-1px'
        }}>
          Decentralized Trust. <br />
          Immutable Verification.
        </h1>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '18px',
          maxWidth: '600px',
          lineHeight: '1.6'
        }}>
          VoteSecure delivers absolute election integrity using the Ethereum blockchain. Register, cast, and verify your ballots on the immutable ledger.
        </p>

        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          <Link to="/login" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            <span>Get Started</span>
            <ChevronRight size={18} />
          </Link>
          <Link to="/register" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            Verify Aadhaar
          </Link>
        </div>
      </section>

      {/* Stats Cards (3 Across) */}
      <section>
        <div className="stats-container">
          <StatCard title="Votes Cast on Blockchain" value={stats.votesCast.toLocaleString()} detail="+12.4% this week" />
          <StatCard title="Registered Voters" value={stats.registeredVoters.toLocaleString()} detail="Verified via Aadhaar" />
          <StatCard title="Active Network Nodes" value={stats.activeNodes} detail="100% network uptime" />
        </div>
      </section>

      {/* Feature Grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 700 }}>Built on Cryptographic Trust</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Absolute security backing every ballot cast in the network</p>
        </div>

        <div className="dashboard-grid">
          <FeatureCard 
            icon={<Shield size={32} style={{ color: '#58a6ff' }} />}
            title="Immutable Ledger Security" 
            description="Cast your ballot anonymously and traceably. Solidity smart contracts register and count each vote without middle agents."
            points={["MetaMask integration", "On-chain verification", "Zero voter double-spend"]}
          />
          <FeatureCard 
            icon={<BarChart size={32} style={{ color: '#ff7b72' }} />}
            title="Real-time Polling & Analytics" 
            description="Access live pre-election polling metrics. Renders demographics, win margins, regional support tables, and policy issues."
            points={["Live noise simulation", "Full PNG downloads", "Demographic analytics"]}
          />
        </div>
      </section>

      {/* Technology Stack Showcase */}
      <section className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '40px', padding: '40px' }}>
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '24px', fontWeight: 700 }}>Cutting-edge Architecture</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            We combine high-performance web frontends with Ethereum decentralized ledgers and robust Node.js backend nodes.
          </p>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginTop: '16px' }}>
            <TechBadge name="Solidity v0.8.20" />
            <TechBadge name="Ethers.js v6" />
            <TechBadge name="Express & MongoDB" />
            <TechBadge name="Firebase Auth" />
            <TechBadge name="Chart.js 4" />
          </div>
        </div>
        <div style={{ flex: '1 1 300px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ color: '#58a6ff', marginBottom: '8px' }}>Security First</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Voter credentials are encrypted with AES-256-CBC and stored in database, keeping details safe.</p>
          </div>
          <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ color: '#3fb950', marginBottom: '8px' }}>100% Tamper Proof</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Votes cast are recorded permanently on the blockchain ledger, and verified using cryptographic keys.</p>
          </div>
        </div>
      </section>

    </div>
  );
}

function StatCard({ title, value, detail }) {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '20px' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>{title}</span>
      <h3 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>{value}</h3>
      <span style={{ fontSize: '11px', color: '#3fb950', fontWeight: 600 }}>{detail}</span>
    </div>
  );
}

function FeatureCard({ icon, title, description, points }) {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{
        width: '60px',
        height: '60px',
        borderRadius: '12px',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid var(--card-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div>
        <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>{description}</p>
      </div>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
        {points.map((p, idx) => (
          <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <CheckCircle size={14} style={{ color: '#3fb950' }} />
            <span style={{ color: 'var(--text-primary)' }}>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TechBadge({ name }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid var(--card-border)',
      padding: '6px 12px',
      borderRadius: '8px',
      fontSize: '12px',
      color: 'var(--text-primary)',
      fontWeight: 500
    }}>
      {name}
    </div>
  );
}
