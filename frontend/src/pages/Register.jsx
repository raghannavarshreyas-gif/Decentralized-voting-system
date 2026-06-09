import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useApp } from '../App';
import { User, Mail, Lock, Calendar, MapPin, Phone, CreditCard, Sparkles, Loader2, Clipboard, Eye, EyeOff } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Register() {
  const { login, showToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVerificationScreen, setShowVerificationScreen] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: 'None', color: 'transparent', width: '0%' };
    if (pass.length < 6) return { label: 'Weak', color: '#ff7b72', width: '33%' };
    
    const hasNum = /\d/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    const hasLetter = /[A-Za-z]/.test(pass);

    if (pass.length >= 8 && hasNum && hasSpecial && hasLetter) {
      return { label: 'Strong', color: '#3fb950', width: '100%' };
    }
    return { label: 'Medium', color: '#d29922', width: '66%' };
  };

  const strength = getPasswordStrength(password);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!firstName || !lastName || !email || !password || !confirmPassword || !aadhaar) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!email.endsWith('@gmail.com')) {
      setError('Only @gmail.com addresses are permitted for voter verification.');
      showToast('Only @gmail.com addresses are permitted.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      showToast('Passwords do not match.', 'error');
      return;
    }

    if (!termsAccepted) {
      setError('You must accept the Terms of Service to continue.');
      return;
    }
    
    // Aadhaar simple check
    const cleanAadhaar = aadhaar.replace(/[^0-9]/g, '');
    if (cleanAadhaar.length !== 12) {
      setError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }

    setLoading(true);

    try {
      const fullName = `${firstName} ${lastName}`.trim();
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          password,
          role: 'VOTER',
          dob,
          phone,
          address,
          aadhaar: cleanAadhaar
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Trigger celebration confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      showToast(`Verification email sent to your Gmail: ${email}`, 'success');
      setShowVerificationScreen(true);
    } catch (err) {
      setError(err.message || 'Error creating profile.');
      showToast(err.message || 'Error creating profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '40px auto' }}>
      
      {/* Verification Sent Screen */}
      {showVerificationScreen ? (
        <div className="glass-card page-enter" style={{ textAlign: 'center', padding: '40px 30px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(88, 166, 255, 0.1)',
            border: '1px solid #58a6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <Mail size={32} style={{ color: '#58a6ff' }} />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>Verify your email</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '12px', lineHeight: '1.6', fontSize: '15px' }}>
            We've sent a verification link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>. <br />
            Please click the link in your email to complete registration and unlock your blockchain voter credentials.
          </p>
          <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ width: '100%' }}>
              Proceed to Sign In
            </button>
            <button onClick={() => showToast('Verification email resent!', 'info')} className="btn btn-secondary" style={{ width: '100%' }}>
              Resend Verification Email
            </button>
          </div>
        </div>
      ) : (
        /* Registration Form */
        <div className="glass-card page-enter">
          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 800 }}>Voter Verification</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
              Register your credentials via secure Aadhaar verification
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

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* First Name & Last Name */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>First Name *</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ravi"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label>Last Name *</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Kumar"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>
            </div>

            {/* Email Address */}
            <div className="form-group">
              <label>Gmail Address *</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Password and Strength Meter */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: 1, minWidth: '240px' }}>
                <label>Password *</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
                {/* Strength Meter */}
                {password && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>Password Strength</span>
                      <span style={{ color: strength.color, fontWeight: 'bold' }}>{strength.label}</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: strength.width, height: '100%', backgroundColor: strength.color, transition: 'width 0.3s, background-color 0.3s' }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ flex: 1, minWidth: '240px' }}>
                <label>Confirm Password *</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>
            </div>

            {/* Aadhaar Number */}
            <div className="form-group">
              <label>Aadhaar Number (12 Digits) *</label>
              <div style={{ position: 'relative' }}>
                <CreditCard size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={aadhaar}
                  onChange={(e) => setAadhaar(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="1234 5678 9012"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Date of Birth & Optional Phone Number */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Date of Birth</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label>Phone Number (Optional)</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                    placeholder="9876543210"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>
            </div>

            {/* Residential Address */}
            <div className="form-group">
              <label>Residential Address</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="456 Block C, Indiranagar, Bengaluru"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Terms of Service Checkbox */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '4px' }}>
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                style={{ accentColor: 'var(--primary)', marginTop: '3px' }}
              />
              <label htmlFor="terms" style={{ fontSize: '13px', color: 'var(--text-muted)', cursor: 'pointer', lineHeight: '1.4' }}>
                I agree to the <span style={{ color: 'var(--text-link)', textDecoration: 'underline' }}>Terms of Service</span> and authorize cryptographic key generation for my voter ID under AES-256 standard protocols.
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px', gap: '8px' }} disabled={loading}>
              {loading ? <Loader2 className="spinner" size={18} /> : 'Register & Verify Identity'}
            </button>
          </form>

          <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '24px' }}>
            Already registered? <Link to="/login" style={{ color: 'var(--text-link)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      )}
    </div>
  );
}
