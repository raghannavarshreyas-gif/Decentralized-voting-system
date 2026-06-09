import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Landmark, DollarSign, Calendar, AlertCircle, ChevronDown, Check, Globe, HelpCircle } from 'lucide-react';

export default function CandidateDetail() {
  const { id } = useParams();
  
  // Accordion active index
  const [activePromise, setActivePromise] = useState(0);
  
  // Simulated social sentiments feed
  const [sentiments, setSentiments] = useState([
    { id: 1, user: "@VoterNavi", text: "Great points in the debate! Infrastructure plans are solid.", mood: "positive" },
    { id: 2, user: "@MumbaikarCore", text: "Assets declaration seems excessively high, but clean background helps.", mood: "neutral" },
    { id: 3, user: "@IndiaGreen", text: "Need more focus on green cover. Climate initiatives seem weak.", mood: "negative" }
  ]);

  // Update mock sentiments in real-time
  useEffect(() => {
    const timer = setInterval(() => {
      const positiveTexts = [
        "Incredible campaign energy. Supporting this platform!",
        "Clearly the most experienced candidate for Mumbai North.",
        "Excellent transparency on funding!"
      ];
      const negativeTexts = [
        "Not convinced about the healthcare implementation timeline.",
        "More funding disclosures needed for previous terms.",
        "Need better answers on municipal coordination."
      ];
      
      const isPositive = Math.random() > 0.4;
      const text = isPositive 
        ? positiveTexts[Math.floor(Math.random() * positiveTexts.length)]
        : negativeTexts[Math.floor(Math.random() * negativeTexts.length)];
      
      const newComment = {
        id: Date.now(),
        user: `@Voter_${Math.floor(Math.random() * 9000 + 1000)}`,
        text,
        mood: isPositive ? "positive" : "negative"
      };

      setSentiments(prev => [newComment, ...prev.slice(0, 2)]);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const candidatesData = {
    "1": {
      name: "Arjun Mehta",
      party: "National Progress Party (NPP)",
      symbol: "🔵",
      age: 52,
      gender: "Male",
      constituency: "Mumbai North",
      education: "LLB, Mumbai University",
      assets: "₹4.2 Crore",
      cases: 0,
      casesDetail: "No pending or resolved criminal cases.",
      photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300",
      bio: "Arjun Mehta has been a prominent political figure in Mumbai for over 15 years. Serving two consecutive terms as MP, he has spearheaded several massive highway construction and smart city digitization projects.",
      timeline: [
        { year: "2015-Present", role: "Member of Parliament (MP), Mumbai North" },
        { year: "2010-2015", role: "MLA, Maharashtra Legislative Assembly" },
        { year: "2005-2010", role: "Corporator, Brihanmumbai Municipal Corporation" }
      ],
      history: [
        { year: "2019", constituency: "Mumbai North", party: "NPP", votes: "87,234", result: "WON", margin: "12,341" },
        { year: "2014", constituency: "Pune East", party: "NPP", votes: "54,102", result: "LOST", margin: "3,821" }
      ],
      promises: [
        { title: "Infrastructure Expansion", desc: "Build 3 new metro connecting bridges and automate signals management to resolve traffic choke points." },
        { title: "Digital India Hub", desc: "Set up 10 tech incubators in suburban centers to create 50,000 localized software jobs." },
        { title: "Smart Waste Recycling", desc: "Convert municipal dumping grounds into clean bio-energy production facilities by 2028." }
      ],
      donors: [
        { name: "Apex Infrastructure Ltd", amount: "₹45,000,000" },
        { name: "Digital Tech Consortium", amount: "₹20,000,000" },
        { name: "Individual Citizen Donors", amount: "₹7,200,000" }
      ]
    },
    "2": {
      name: "Priya Sharma",
      party: "United Democratic Front (UDF)",
      symbol: "🟠",
      age: 44,
      gender: "Female",
      constituency: "Mumbai North",
      education: "MBA, IIM Ahmedabad",
      assets: "₹1.8 Crore",
      cases: 1,
      casesDetail: "1 pending dispute (civil property trespass allegations from 2018 - dismissed in lower court, currently under appeal).",
      photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
      bio: "Priya Sharma is a management graduate turned administrator. Serving as Mayor previously, her tenure was highly praised for primary healthcare reform and upgrading municipal government schools.",
      timeline: [
        { year: "2019-2024", role: "Member of Legislative Assembly (MLA)" },
        { year: "2016-2019", role: "Mayor, Municipal Corporation" },
        { year: "2012-2016", role: "Administrative Director, Health Ministry Project" }
      ],
      history: [
        { year: "2019", constituency: "Mumbai North (MLA)", party: "UDF", votes: "78,904", result: "WON", margin: "8,924" },
        { year: "2014", constituency: "Mumbai South", party: "UDF", votes: "48,201", result: "LOST", margin: "2,104" }
      ],
      promises: [
        { title: "Primary Healthcare Upgrade", desc: "Construct 45 new neighborhood clinics with free diagnostic labs and medicines." },
        { title: "Public School Modernization", desc: "Equip all government schools with modern computer rooms, smart boards, and vocational training." },
        { title: "Clean Drinking Water", desc: "Implement 24/7 automated tap water meters and purification systems for residential suburbs." }
      ],
      donors: [
        { name: "Lumina Healthcare Services", amount: "₹15,000,000" },
        { name: "National Citizens Foundation", amount: "₹12,000,000" },
        { name: "Green Earth Trust", amount: "₹6,000,000" }
      ]
    },
    "3": {
      name: "Rahul Nair",
      party: "Green Future Alliance (GFA)",
      symbol: "🟢",
      age: 38,
      gender: "Male",
      constituency: "Mumbai North",
      education: "M.Tech, IIT Bombay",
      assets: "₹42 Lakhs",
      cases: 0,
      casesDetail: "No pending or resolved criminal cases.",
      photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300",
      bio: "Rahul Nair is an environmental activist and researcher. He has spent the last decade working alongside community groups to protect lake boundaries and clean suburban air quality.",
      timeline: [
        { year: "2015-Present", role: "Chief Coordinator, Save Mumbai Lakes Campaign" },
        { year: "2012-2015", role: "Environmental Impact Analyst" },
        { year: "2010-2012", role: "Research Fellow, IIT Bombay" }
      ],
      history: [
        { year: "2024", constituency: "First Time Contestant", party: "GFA", votes: "N/A", result: "N/A", margin: "N/A" }
      ],
      promises: [
        { title: "Climate Resilience", desc: "Restore wetland mangrove beds to act as natural flood guards and plant 100,000 native trees." },
        { title: "Solar Rooftop Subsidies", desc: "Subsidize 60% of setup fees for housing societies installing solar power arrays." },
        { title: "Electric Public Transport", desc: "Replace municipal buses with fully electric vehicles and set up 500 charging ports." }
      ],
      donors: [
        { name: "EcoGrid Renewable Energy", amount: "₹2,500,000" },
        { name: "Earth First Foundations", amount: "₹1,200,000" },
        { name: "Crowdfunded Citizen Microdonations", amount: "₹500,000" }
      ]
    }
  };

  const cand = candidatesData[id] || candidatesData["1"];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Back Button */}
      <div>
        <Link to="/candidates" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontWeight: 500 }}>
          <ArrowLeft size={16} />
          <span>Back to candidates list</span>
        </Link>
      </div>

      {/* Hero Header Card */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '32px', alignItems: 'center' }}>
        <img src={cand.photo} alt={cand.name} style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)', boxShadow: 'var(--shadow-glow)' }} />
        <div style={{ flex: '1 1 300px' }}>
          <div className="badge badge-voter" style={{ marginBottom: '12px' }}>
            <span>{cand.symbol} {cand.party}</span>
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: 800 }}>{cand.name}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px', marginTop: '6px' }}>
            Candidate for {cand.constituency} · Age {cand.age} · {cand.gender}
          </p>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginTop: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Landmark size={18} style={{ color: '#58a6ff' }} />
              <span style={{ fontSize: '14px', fontWeight: 600 }}>{cand.education}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign size={18} style={{ color: '#3fb950' }} />
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#3fb950' }}>{cand.assets} declared</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Details */}
      <div className="dashboard-grid">
        
        {/* Left Side: Bio, Timeline, History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Bio */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>Biography</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '14px' }}>{cand.bio}</p>
            
            <h4 style={{ fontSize: '15px', fontWeight: 600, marginTop: '24px', marginBottom: '12px' }}>Career Timeline</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cand.timeline.map((t, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--primary)', minWidth: '80px' }}>{t.year}</span>
                  <span style={{ color: 'var(--text-primary)' }}>{t.role}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Past Elections Table */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Past Elections</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '8px' }}>Year</th>
                    <th style={{ padding: '8px' }}>Constituency</th>
                    <th style={{ padding: '8px' }}>Party</th>
                    <th style={{ padding: '8px' }}>Votes</th>
                    <th style={{ padding: '8px' }}>Result</th>
                    <th style={{ padding: '8px' }}>Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {cand.history.map((h, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '8px', fontWeight: 'bold' }}>{h.year}</td>
                      <td style={{ padding: '8px' }}>{h.constituency}</td>
                      <td style={{ padding: '8px' }}>{h.party}</td>
                      <td style={{ padding: '8px' }}>{h.votes}</td>
                      <td style={{ padding: '8px' }}>
                        <span className={`badge ${h.result === 'WON' ? 'badge-voter' : 'badge-admin'}`} style={{ padding: '2px 6px', fontSize: '9px' }}>{h.result}</span>
                      </td>
                      <td style={{ padding: '8px' }}>{h.margin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Side: Manifesto, Sentiment, Disclosures */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Manifesto Accordion */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Manifesto & Campaign Promises</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cand.promises.map((p, idx) => {
                const isOpen = activePromise === idx;
                return (
                  <div key={idx} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', overflow: 'hidden' }}>
                    <button
                      onClick={() => setActivePromise(isOpen ? -1 : idx)}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: 'rgba(255,255,255,0.01)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '14px'
                      }}
                    >
                      <span>{p.title}</span>
                      <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>
                    {isOpen && (
                      <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.6', background: 'rgba(0,0,0,0.1)' }}>
                        {p.desc}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social Sentiment Feed widget */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Social Media Sentiment</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sentiments.map((s) => (
                <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '12px', color: 'var(--primary)' }}>{s.user}</span>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: s.mood === 'positive' ? 'rgba(63, 185, 80, 0.15)' : s.mood === 'negative' ? 'rgba(248, 81, 73, 0.15)' : 'rgba(255,255,255,0.08)',
                      color: s.mood === 'positive' ? '#3fb950' : s.mood === 'negative' ? '#f85149' : 'var(--text-muted)'
                    }}>{s.mood}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-primary)' }}>"{s.text}"</p>
                </div>
              ))}
            </div>
          </div>

          {/* Funding disclosures */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Campaign Donors</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cand.donors.map((d, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-primary)' }}>{d.name}</span>
                  <span style={{ fontWeight: 'bold', color: '#3fb950' }}>{d.amount}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Records warning */}
          <div className="glass-card" style={{ borderLeft: `4px solid ${cand.cases > 0 ? 'var(--danger)' : 'var(--success)'}`, padding: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <AlertCircle size={18} style={{ color: cand.cases > 0 ? '#ff7b72' : '#3fb950' }} />
              <h4 style={{ fontSize: '14px', fontWeight: 600 }}>Legal & Criminal Records</h4>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>{cand.casesDetail}</p>
          </div>

        </div>

      </div>

    </div>
  );
}
