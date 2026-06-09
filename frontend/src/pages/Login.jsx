import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../App';
import { Lock, Mail, Eye, EyeOff, Key, Sparkles, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';

export default function Login() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // States
  const [email, setEmail] = useState('');
  const [voterId, setVoterId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [metaMaskInstallMsg, setMetaMaskInstallMsg] = useState(false);
  const [gmailVerified, setGmailVerified] = useState(false);

  // Modals States
  const [showGooglePicker, setShowGooglePicker] = useState(false);
  const [showGitHubAuth, setShowGitHubAuth] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  // Interactive Canvas Animation for Blockchain Visual
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    // Node particles
    const particleCount = 45;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 3 + 2,
        pulse: Math.random() * Math.PI
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background network connection lines
      ctx.strokeStyle = 'rgba(88, 166, 255, 0.08)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      particles.forEach(p => {
        p.pulse += 0.02;
        const glow = Math.sin(p.pulse) * 3 + p.radius;
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(88, 166, 255, 0.4)';
        
        ctx.fillStyle = 'rgba(88, 166, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, glow, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0; // Reset

        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Bounce boundaries
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const API_URL = 'http://localhost:5000/api';

  // Traditional login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password || !voterId) {
      setError('Please enter email, password, and Voter/Admin ID.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, voterId })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      login(data.token, data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
      showToast(err.message || 'Invalid credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Pre-seed Quick Login helper
  const quickLogin = async (demoEmail, demoPass, demoVoterId) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setVoterId(demoVoterId);
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass, voterId: demoVoterId })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      login(data.token, data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
      showToast(err.message || 'Invalid credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSubmit = (e) => {
    e.preventDefault();
    if (!googleEmail) {
      showToast('Please enter your Gmail address.', 'error');
      return;
    }
    if (!googleEmail.endsWith('@gmail.com')) {
      showToast('Please enter a valid Gmail address (@gmail.com).', 'error');
      return;
    }
    const username = googleEmail.split('@')[0];
    const name = username.charAt(0).toUpperCase() + username.slice(1);
    selectGoogleAccount(googleEmail, name);
  };

  // Google account list selection mock action
  const selectGoogleAccount = async (selectedEmail, name) => {
    setShowGooglePicker(false);
    setLoading(true);
    setError('');
    setGmailVerified(false);
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: selectedEmail })
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (data.unregistered) {
          showToast(data.message, 'warning');
          // Redirect to register, passing the email in state
          navigate('/register', { state: { email: selectedEmail } });
        } else {
          throw new Error(data.message || 'Verification failed');
        }
        return;
      }
      
      setEmail(data.email);
      setVoterId(data.voterId);
      setGmailVerified(true);
      showToast('Google Account Verified! Enter your Password to log in.', 'success');
    } catch (err) {
      setError(err.message || 'Google verification failed.');
      showToast(err.message || 'Google verification failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // GitHub account authorization complete action
  const completeGitHubAuth = async () => {
    setShowGitHubAuth(false);
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/github`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'github-voter@gmail.com',
          name: 'GitHub Voter'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      login(data.token, data.user);
      showToast('GitHub sign-in authorized successfully!', 'success');
      navigate('/profile');
    } catch (err) {
      setError('GitHub authorization failed. Please try again.');
      showToast('GitHub authorization failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // MetaMask Web3 Nonce Signing Login
  const handleMetaMaskLogin = async () => {
    setError('');
    setMetaMaskInstallMsg(false);
    
    if (typeof window.ethereum === 'undefined') {
      setMetaMaskInstallMsg(true);
      return;
    }

    setLoading(true);
    try {
      // 1. Request address
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const address = accounts[0];

      // 2. Fetch nonce from server
      const nonceRes = await fetch(`${API_URL}/auth/metamask/nonce/${address}`);
      const { nonce } = await nonceRes.json();

      // 3. Sign nonce
      const signer = await provider.getSigner();
      const signature = await signer.signMessage(nonce);

      // 4. Send signature to server
      const loginRes = await fetch(`${API_URL}/auth/metamask/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, signature })
      });
      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        throw new Error(loginData.message || 'Signature verification failed');
      }

      login(loginData.token, loginData.user);
      showToast(`MetaMask wallet connected! Address: ${address.slice(0, 6)}...${address.slice(-4)}`, 'success');
      navigate('/profile');
    } catch (err) {
      console.error(err);
      setError(err.message || 'MetaMask signature rejected or failed.');
      showToast('MetaMask signature connection failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const triggerForgotLink = () => {
    if (!forgotEmail) {
      showToast('Please enter your email.', 'error');
      return;
    }
    if (!forgotEmail.endsWith('@gmail.com')) {
      showToast('Please enter a valid Gmail address (@gmail.com).', 'error');
      return;
    }
    setShowForgotModal(false);
    showToast(`Firebase Auth password reset instructions sent to ${forgotEmail}`, 'info');
    setForgotEmail('');
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '80vh',
      borderRadius: '24px',
      overflow: 'hidden',
      border: '1px solid var(--card-border)',
      boxShadow: 'var(--shadow-md)',
      marginTop: '20px'
    }}>
      
      {/* Left Screen: Blockchain Network Visual */}
      <div style={{
        flex: 1.2,
        background: '#040810',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '40px',
        overflow: 'hidden'
      }} className="blockchain-visual-container">
        
        <canvas ref={canvasRef} style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '480px' }}>
          <div className="badge badge-voter" style={{ gap: '6px', marginBottom: '16px' }}>
            <Sparkles size={12} />
            <span>Secure Verification Nodes Active</span>
          </div>
          <h2 style={{ fontSize: '42px', fontWeight: 800, color: 'white', lineHeight: '1.2' }}>
            Decentralized <br />
            Integrity.
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '16px', lineHeight: '1.6', fontSize: '15px' }}>
            Each voting ballot is secured by Ethereum smart contract logs and verification on-chain.
          </p>
        </div>
      </div>

      {/* Right Screen: Glassmorphic Login Form */}
      <div style={{
        flex: 1,
        background: 'var(--login-bg, rgba(13, 17, 23, 0.95))',
        padding: '48px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        borderLeft: '1px solid var(--card-border)'
      }} className="login-form-container">
        
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800 }}>Sign In</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
            Access VoteSecure Application
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(248, 81, 73, 0.1)',
            border: '1px solid var(--danger)',
            color: '#ff7b72',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '20px',
            fontWeight: 500
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ margin: 0 }}>Email Address</label>
              {gmailVerified && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#3fb950', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#3fb950', borderRadius: '50%' }}></span>
                    Google Verified
                  </span>
                  <button 
                    type="button" 
                    onClick={() => { setGmailVerified(false); setEmail(''); setVoterId(''); }} 
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: gmailVerified ? '#3fb950' : 'var(--text-muted)' }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="form-input"
                style={{ 
                  paddingLeft: '40px',
                  borderColor: gmailVerified ? '#3fb950' : 'var(--card-border)',
                  backgroundColor: gmailVerified ? 'rgba(63, 185, 80, 0.05)' : 'var(--input-bg)'
                }}
                readOnly={gmailVerified}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Voter ID / Admin ID *</label>
            <div style={{ position: 'relative' }}>
              <Key size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                placeholder="VTR-XXXXXX-2025 or ADM-XXXX-2025"
                className="form-input"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ margin: 0 }}>Password</label>
              <button type="button" onClick={() => setShowForgotModal(true)} style={{ background: 'none', color: 'var(--text-link)', fontSize: '13px', fontWeight: 500 }}>
                Forgot Password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-input"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', color: 'var(--text-muted)' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-4px' }}>
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ accentColor: 'var(--primary)' }}
            />
            <label htmlFor="remember" style={{ fontSize: '13px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              Remember me
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px', gap: '8px' }} disabled={loading}>
            {loading ? <Loader2 className="spinner" size={18} /> : 'Sign In'}
          </button>
        </form>

        {/* Separator */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0', gap: '12px' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>OR SIGN IN WITH</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
        </div>

        {/* Social Authentication Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setShowGooglePicker(true)} className="btn btn-secondary" style={{ flex: 1, gap: '8px' }}>
              <span style={{ fontWeight: 800, color: '#4285F4' }}>G</span>
              <span>Google</span>
            </button>
            <button onClick={() => setShowGitHubAuth(true)} className="btn btn-secondary" style={{ flex: 1, gap: '8px' }}>
              <span style={{ fontWeight: 800, color: '#f0f6fc' }}>⬡</span>
              <span>GitHub</span>
            </button>
          </div>
          
          <button onClick={handleMetaMaskLogin} className="btn btn-secondary" style={{ width: '100%', gap: '8px', borderColor: '#f6851b' }}>
            <span>🦊</span>
            <span>Connect MetaMask</span>
          </button>

          {metaMaskInstallMsg && (
            <div style={{ fontSize: '12px', textAlign: 'center', color: '#ff7b72', marginTop: '4px' }}>
              MetaMask is not installed. <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>Install MetaMask here</a>.
            </div>
          )}
        </div>

        {/* Demo Credentials quick access */}
        <div className="glass-card" style={{ marginTop: '32px', padding: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
          <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 600 }}>QUICK DEMO LOGINS</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button onClick={() => quickLogin('admin@votesecure.io', 'VoteSecure@2025', 'ADM-SECURE-2025')} className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px 10px' }}>
              Admin
            </button>
            <button onClick={() => quickLogin('alice@voter.io', 'Alice#2025', 'VTR-VDZM29-2025')} className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px 10px' }}>
              Alice (Voter)
            </button>
            <button onClick={() => quickLogin('bob@voter.io', 'Bob#2025', 'VTR-F5RAKE-2025')} className="btn btn-secondary" style={{ fontSize: '11px', padding: '6px 10px' }}>
              Bob (Voter)
            </button>
          </div>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '24px' }}>
          Don't have a verified profile? <Link to="/register" style={{ color: 'var(--text-link)', fontWeight: 600 }}>Verify Aadhaar</Link>
        </p>

      </div>

      {/* Google Account Picker Modal */}
      {showGooglePicker && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{
            width: '380px',
            padding: '30px',
            backgroundColor: 'var(--modal-bg, #161b22)',
            border: '1px solid var(--card-border)',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#4285F4' }}>G</span>
              <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>oogle</span>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Google Sign-In</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', textAlign: 'center' }}>
              Enter your Google account email to securely log in or verify credentials.
            </p>
            
            <form onSubmit={handleGoogleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ width: '100%' }}>
                <label style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600, marginBottom: '6px', display: 'block' }}>GMAIL ADDRESS</label>
                <input
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="form-input"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '4px' }}>
                Continue
              </button>
            </form>

            <button onClick={() => { setShowGooglePicker(false); setGoogleEmail(''); }} className="btn btn-secondary" style={{ marginTop: '12px', width: '100%' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* GitHub Authorization Modal */}
      {showGitHubAuth && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            width: '440px',
            backgroundColor: 'var(--modal-bg, #0d1117)',
            border: '1px solid var(--card-border, #30363d)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--card-border, #21262d)', paddingBottom: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '24px', color: 'var(--text-primary)' }}>⬡</span>
                <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Authorize VoteSecure</span>
              </div>
              <button onClick={() => setShowGitHubAuth(false)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '20px', border: 'none', cursor: 'pointer' }}>&times;</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', margin: '20px 0' }}>
              <div style={{ fontSize: '40px' }}>👤</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '24px' }}>⇄</div>
              <div style={{ fontSize: '40px' }}>⬡</div>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--text-primary)', textAlign: 'center', lineHeight: '1.6', marginBottom: '24px' }}>
              <strong>VoteSecure</strong> is requesting permission to access your GitHub account's public profile and email address.
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: 'auto' }}>
              <button onClick={() => setShowGitHubAuth(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </button>
              <button onClick={completeGitHubAuth} className="btn btn-primary" style={{ flex: 1, backgroundColor: '#238636', borderColor: '#2ea44f' }}>
                Authorize application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{
            width: '400px',
            padding: '24px',
            backgroundColor: 'var(--modal-bg, #161b22)',
            border: '1px solid var(--card-border)',
            borderRadius: '12px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Reset Password</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Enter your registered Gmail address to receive password recovery instructions.
            </p>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label>Gmail Address</label>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="form-input"
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForgotModal(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={triggerForgotLink} className="btn btn-primary">
                Send Link
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          flex-direction: column !important;
          .blockchain-visual-container { display: none !important; }
          .login-form-container { border-left: none !important; padding: 32px 20px !important; }
        }
        .google-acc-btn:hover {
          background-color: rgba(255, 255, 255, 0.05) !important;
        }
      `}</style>
    </div>
  );
}
