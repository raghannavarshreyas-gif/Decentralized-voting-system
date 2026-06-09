import React, { useState, useEffect } from 'react';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { User, Clipboard, Eye, EyeOff, Shield, ShieldCheck, Database, Trash2, CheckCircle, Clock, XCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Profile() {
  const { user, token, setUser, logout } = useApp();
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState('details');
  const [isEditing, setIsEditing] = useState(false);

  // Edit fields
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [wallet, setWallet] = useState('');

  // Security Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [securityError, setSecurityError] = useState('');

  // History states
  const [sessions, setSessions] = useState([]);
  const [votesHistory, setVotesHistory] = useState([
    { electionName: "General Parliament Election 2025", candidate: "Arjun Mehta (NPP)", date: "2025-11-12", txHash: "0x4c2b9a7f80d19e83cf6a8e527db30f9a21b47c0500e2389d7fa02187b8d49a3c" }
  ]);

  // Credentials visual state
  const [revealKey, setRevealKey] = useState(false);
  const [copied, setCopied] = useState({ id: false, key: false });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (user) {
      setName(user.name);
      setDob(user.dob || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setAadhaar(user.aadhaar || '');
      setWallet(user.walletAddress || '');
      
      fetchSessions();
      
      // Load votes history from localStorage if any real votes have been cast
      const localVotes = localStorage.getItem(`votes_${user._id || user.id}`);
      if (localVotes) {
        setVotesHistory(JSON.parse(localVotes));
      }
    }
  }, [user]);



  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_URL}/user/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, dob, phone, address, aadhaar, walletAddress: wallet })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      // Update global context
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setIsEditing(false);
      
      confetti({ particleCount: 30, spread: 40 });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };



  const handleToggle2FA = async () => {
    try {
      const res = await fetch(`${API_URL}/user/toggle-2fa`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(prev => {
          const next = { ...prev, twoFactorEnabled: data.twoFactorEnabled };
          localStorage.setItem('user', JSON.stringify(next));
          return next;
        });
        setSecuritySuccess(data.message);
        setTimeout(() => setSecuritySuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeSession = async (sessId) => {
    try {
      const res = await fetch(`${API_URL}/user/sessions/${sessId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSessions(prev => prev.filter(s => s.sessionId !== sessId));
        setSecuritySuccess('Session revoked successfully.');
        setTimeout(() => setSecuritySuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSecurityError('');
    setSecuritySuccess('');
    if (!currentPassword || !newPassword) {
      setSecurityError('Please fill in both password fields.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/user/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSecuritySuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setSecurityError(err.message || 'Error updating password.');
    }
  };

  const downloadGDPR = async () => {
    try {
      const res = await fetch(`${API_URL}/user/gdpr-download`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `votesecure_profile_data.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopied(prev => ({ ...prev, [field]: true }));
    setTimeout(() => setCopied(prev => ({ ...prev, [field]: false })), 2000);
  };

  if (!user) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Top Section: User Hero Header */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          {/* Avatar circle */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #58a6ff 0%, #ff7b72 100%)',
            color: 'white',
            fontWeight: 800,
            fontSize: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {user.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800 }}>{user.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>{user.email}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
              <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
              {user.walletAddress && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                  Wallet: {user.walletAddress.slice(0,6)}...{user.walletAddress.slice(-4)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setIsEditing(!isEditing)} className="btn btn-secondary">
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button onClick={() => { logout(); navigate('/'); }} className="btn btn-danger">
            Logout
          </button>
        </div>
      </div>

      {/* Terminal Keys Display (Shown for voter role) */}
      {user.role === 'VOTER' && (
        <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid var(--primary)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', color: 'var(--primary)' }}>Your Voter Credentials</h3>
          <div className="terminal-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1f242c', paddingBottom: '6px', marginBottom: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span>VOTER IDENTITY INTERFACE</span>
              <span>AES-256 SECURED</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Voter ID  : </span>
                  <span style={{ color: 'var(--terminal-color)', fontWeight: 'bold' }}>{user.voterId || 'NOT GENERATED'}</span>
                </div>
                <button onClick={() => copyToClipboard(user.voterId, 'id')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }}>
                  {copied.id ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Secret Key: </span>
                  <span style={{ color: 'var(--terminal-color)', fontWeight: 'bold', letterSpacing: revealKey ? 'normal' : '2px' }}>
                    {revealKey ? user.secretKey : 'SK-••••••••-••••-••••'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setRevealKey(!revealKey)} className="btn btn-secondary" style={{ padding: '4px 8px' }}>
                    {revealKey ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                  <button onClick={() => copyToClipboard(user.secretKey, 'key')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }}>
                    {copied.key ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
            <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)' }}>
              ⚠ Never share your Secret Key. Write this down in a secure place.
            </div>
          </div>
        </div>
      )}

      {/* 4 Stats Cards */}
      <div className="stats-container">
        <div className="glass-card" style={{ padding: '16px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Elections Participated</span>
          <h3 style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>{votesHistory.length}</h3>
        </div>

        <div className="glass-card" style={{ padding: '16px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Votes Cast</span>
          <h3 style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>{votesHistory.length}</h3>
        </div>
        <div className="glass-card" style={{ padding: '16px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Days Since Joined</span>
          <h3 style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>12</h3>
        </div>
      </div>

      {/* Tabs panels */}
      <div className="glass-card" style={{ padding: '24px' }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--card-border)', paddingBottom: '12px', marginBottom: '24px', overflowX: 'auto' }}>
          <TabHeader active={activeTab === 'details'} onClick={() => setActiveTab('details')} text="My Details" />
          <TabHeader active={activeTab === 'votes'} onClick={() => setActiveTab('votes')} text="My Votes" />
          <TabHeader active={activeTab === 'security'} onClick={() => setActiveTab('security')} text="Security & GDPR" />
        </div>

        {/* Tab 1: Details */}
        {activeTab === 'details' && (
          <div className="page-enter">
            {isEditing ? (
              <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Full Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Date of Birth</label>
                    <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="form-input" />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Phone</label>
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Aadhaar (XXXX-XXXX-1234)</label>
                    <input type="text" value={aadhaar} onChange={e => setAadhaar(e.target.value)} className="form-input" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Residential Address</label>
                  <input type="text" value={address} onChange={e => setAddress(e.target.value)} className="form-input" />
                </div>
                <div className="form-group">
                  <label>MetaMask Wallet Address</label>
                  <input type="text" value={wallet} onChange={e => setWallet(e.target.value)} className="form-input" placeholder="0x..." />
                </div>
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={loading}>
                  Save Profile
                </button>
              </form>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                <DetailRow label="Full Name" value={user.name} />
                <DetailRow label="Date of Birth" value={user.dob || 'Not Provided'} />
                <DetailRow label="Residential Address" value={user.address || 'Not Provided'} />
                <DetailRow label="Phone Number" value={user.phone || 'Not Provided'} />
                <DetailRow label="Aadhaar ID" value={user.aadhaar || 'Not Verified'} />
                <DetailRow label="Voting Registry State" value={user.votingStatus} badge />
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Votes */}
        {activeTab === 'votes' && (
          <div className="page-enter" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px' }}>Election Name</th>
                  <th style={{ padding: '12px' }}>Candidate Voted</th>
                  <th style={{ padding: '12px' }}>Date</th>
                  <th style={{ padding: '12px' }}>Tx Hash</th>
                  <th style={{ padding: '12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {votesHistory.map((v, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--card-border)' }}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{v.electionName}</td>
                    <td style={{ padding: '12px' }}>{v.candidate}</td>
                    <td style={{ padding: '12px' }}>{v.date}</td>
                    <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {v.txHash.slice(0, 10)}...{v.txHash.slice(-8)}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <a href={`https://sepolia.etherscan.io/tx/${v.txHash}`} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 8px' }}>
                        View on Etherscan
                      </a>
                    </td>
                  </tr>
                ))}
                {votesHistory.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No votes recorded on-chain yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}



        {/* Tab 4: Security */}
        {activeTab === 'security' && (
          <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {securitySuccess && (
              <div style={{ background: 'rgba(63,185,80,0.1)', border: '1px solid var(--success)', color: '#3fb950', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
                {securitySuccess}
              </div>
            )}
            {securityError && (
              <div style={{ background: 'rgba(248,81,73,0.1)', border: '1px solid var(--danger)', color: '#ff7b72', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
                {securityError}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
              
              {/* Left Column: Password Reset */}
              <form onSubmit={handleChangePassword} style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Update Password</h4>
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Current Password</label>
                  <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="form-input" />
                </div>
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>New Password</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="form-input" />
                </div>

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                  Update Password
                </button>
              </form>

              {/* Right Column: 2FA & GDPR */}
              <div style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Two-Factor Authentication (2FA)</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
                    Protect your profile and wallet settings with multi-factor checks.
                  </p>
                  <button onClick={handleToggle2FA} className={`btn ${user.twoFactorEnabled ? 'btn-danger' : 'btn-primary'}`}>
                    {user.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                  </button>
                </div>

                 <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>GDPR Profile Data</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
                    Download a full backup archive of your registered account details.
                  </p>
                  <button onClick={downloadGDPR} className="btn btn-secondary" style={{ gap: '8px' }}>
                    <Database size={16} />
                    <span>Download Data (GDPR)</span>
                  </button>
                </div>
              </div>
            </div>

             {/* Active Sessions list */}
             <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
               <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Active Web Sessions</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                 {sessions.map(s => (
                   <div key={s.sessionId} className="glass-card" style={{ padding: '12px', background: 'var(--card-hover)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h5 style={{ fontSize: '14px', fontWeight: 600 }}>{s.device}</h5>
                      <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '2px' }}>
                        IP: {s.ip} · Logged in: {new Date(s.loginAt).toLocaleString()}
                      </p>
                    </div>
                    {s.sessionId !== 'sess-current' && (
                      <button onClick={() => handleRevokeSession(s.sessionId)} style={{ background: 'none', color: '#ff7b72' }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

// Helpers components
function TabHeader({ active, onClick, text }) {
  return (
    <button onClick={onClick} style={{
      background: 'none',
      color: active ? 'var(--primary)' : 'var(--text-muted)',
      borderBottom: active ? '2px solid var(--primary)' : 'none',
      paddingBottom: '8px',
      fontWeight: 600,
      fontSize: '14px'
    }}>
      {text}
    </button>
  );
}

function DetailRow({ label, value, badge }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
      {badge ? (
        <span className={`badge badge-voter`} style={{ alignSelf: 'flex-start' }}>{value}</span>
      ) : (
        <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
      )}
    </div>
  );
}
