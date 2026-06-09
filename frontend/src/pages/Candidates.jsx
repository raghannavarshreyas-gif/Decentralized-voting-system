import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Grid, List, Filter, ArrowUpDown, Globe, AlertTriangle } from 'lucide-react';

export default function Candidates() {
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [search, setSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name'); // name | assets | age

  const candidatesData = [
    {
      id: "1",
      name: "Arjun Mehta",
      party: "National Progress Party (NPP)",
      symbol: "🔵",
      age: 52,
      gender: "Male",
      constituency: "Mumbai North",
      education: "LLB, Mumbai University",
      assets: 42000000, // ₹4.2 Crore
      assetsDisplay: "₹4.2 Crore",
      cases: 0,
      experience: "MP for 2 terms (2015-2025)",
      campaignPromise: "Infrastructure + Digital India",
      photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200",
      twitter: "https://twitter.com/arjunmehta",
      website: "https://arjunmehta.in"
    },
    {
      id: "2",
      name: "Priya Sharma",
      party: "United Democratic Front (UDF)",
      symbol: "🟠",
      age: 44,
      gender: "Female",
      constituency: "Mumbai North",
      education: "MBA, IIM Ahmedabad",
      assets: 18000000, // ₹1.8 Crore
      assetsDisplay: "₹1.8 Crore",
      cases: 1,
      experience: "MLA 2019-2024, Mayor 2016-2019",
      campaignPromise: "Education + Healthcare",
      photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      twitter: "https://twitter.com/priyasharma",
      website: "https://priyasharma.org"
    },
    {
      id: "3",
      name: "Rahul Nair",
      party: "Green Future Alliance (GFA)",
      symbol: "🟢",
      age: 38,
      gender: "Male",
      constituency: "Mumbai North",
      education: "M.Tech, IIT Bombay",
      assets: 4200000, // ₹42 Lakhs
      assetsDisplay: "₹42 Lakhs",
      cases: 0,
      experience: "First time candidate, Activist 10yr",
      campaignPromise: "Climate + Renewable energy",
      photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200",
      twitter: "https://twitter.com/rahulnair",
      website: "https://greenfuture.org"
    }
  ];

  // Filtering & Sorting logic
  const filteredCandidates = candidatesData
    .filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.constituency.toLowerCase().includes(search.toLowerCase());
      const matchParty = partyFilter === 'All' || c.party.includes(partyFilter);
      return matchSearch && matchParty;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'assets') return b.assets - a.assets;
      if (sortBy === 'age') return a.age - b.age;
      return 0;
    });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div className="page-header">
        <h1>Candidate Profiles</h1>
        <p>Review background details, legal cases, and asset declarations.</p>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search candidates name..."
            className="form-input"
            style={{ paddingLeft: '36px' }}
          />
        </div>

        {/* Party Filter */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Party:</span>
          </div>
          <select value={partyFilter} onChange={e => setPartyFilter(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 12px' }}>
            <option value="All">All Parties</option>
            <option value="NPP">NPP</option>
            <option value="UDF">UDF</option>
            <option value="GFA">GFA</option>
          </select>
        </div>

        {/* Sort */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpDown size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sort by:</span>
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 12px' }}>
            <option value="name">Name (A-Z)</option>
            <option value="assets">Assets (High to Low)</option>
            <option value="age">Age (Youngest to Oldest)</option>
          </select>
        </div>

        {/* View toggler */}
        <div style={{ display: 'flex', gap: '8px', borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: '16px' }} className="view-toggle-container">
          <button onClick={() => setViewMode('grid')} className="btn btn-secondary" style={{ padding: '8px', background: viewMode === 'grid' ? 'rgba(255,255,255,0.1)' : 'none' }}>
            <Grid size={18} />
          </button>
          <button onClick={() => setViewMode('list')} className="btn btn-secondary" style={{ padding: '8px', background: viewMode === 'list' ? 'rgba(255,255,255,0.1)' : 'none' }}>
            <List size={18} />
          </button>
        </div>

      </div>

      {/* Candidates Output */}
      {viewMode === 'grid' ? (
        <div className="dashboard-grid">
          {filteredCandidates.map(c => (
            <CandidateGridCard key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredCandidates.map(c => (
            <CandidateListCard key={c.id} c={c} />
          ))}
        </div>
      )}

    </div>
  );
}

// Subcomponents: Candidate Grid Card
function CandidateGridCard({ c }) {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <img src={c.photo} alt={c.name} style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover' }} />
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{c.name}</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Age {c.age} · {c.gender}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <span style={{ fontSize: '20px' }}>{c.symbol}</span>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{c.party}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-muted)' }}>Constituency</span>
          <span style={{ fontWeight: 600 }}>{c.constituency}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-muted)' }}>Education</span>
          <span style={{ fontWeight: 600 }}>{c.education}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Declared Assets</span>
          <span style={{ fontWeight: 700, color: '#3fb950' }}>{c.assetsDisplay}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Criminal Cases</span>
          <span className={`badge ${c.cases > 0 ? 'badge-admin' : 'badge-voter'}`} style={{ fontSize: '10px' }}>
            {c.cases > 0 ? `${c.cases} Pending` : 'Clean'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', marginTop: 'auto' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a href={c.website} target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)' }} title="Website"><Globe size={18} /></a>
          <a href={c.twitter} target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 800, textDecoration: 'none' }} title="Twitter / X">𝕏</a>
        </div>
        <Link to={`/candidate/${c.id}`} className="btn btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
          View Full Profile
        </Link>
      </div>
    </div>
  );
}

// Subcomponents: Candidate List Card
function CandidateListCard({ c }) {
  return (
    <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px', padding: '16px 24px' }}>
      <img src={c.photo} alt={c.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
      
      <div style={{ flex: '2 1 200px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{c.name}</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {c.symbol} {c.party} · Age {c.age}
        </p>
      </div>

      <div style={{ flex: '1 1 120px', fontSize: '13px' }}>
        <div style={{ color: 'var(--text-muted)' }}>Constituency</div>
        <div style={{ fontWeight: 600 }}>{c.constituency}</div>
      </div>

      <div style={{ flex: '1 1 120px', fontSize: '13px' }}>
        <div style={{ color: 'var(--text-muted)' }}>Declared Assets</div>
        <div style={{ fontWeight: 600, color: '#3fb950' }}>{c.assetsDisplay}</div>
      </div>

      <div style={{ flex: '1 1 100px' }}>
        {c.cases > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ff7b72', fontSize: '12px', fontWeight: 600 }}>
            <AlertTriangle size={14} />
            <span>{c.cases} Pending</span>
          </div>
        ) : (
          <span className="badge badge-voter" style={{ fontSize: '10px' }}>Clean</span>
        )}
      </div>

      <Link to={`/candidate/${c.id}`} className="btn btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
        Profile
      </Link>
    </div>
  );
}
