import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Bell, User as UserIcon, Moon, Sun, LogOut, Lock, Landmark, LayoutDashboard, Award, BarChart3, History as HistoryIcon, ShieldAlert } from 'lucide-react';

// Create Global Application Context
const AppContext = createContext();
export const useApp = () => useContext(AppContext);

// Page Components (We will create these files next)
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Voting from './pages/Voting';
import Candidates from './pages/Candidates';
import CandidateDetail from './pages/CandidateDetail';
import Polls from './pages/Polls';
import History from './pages/History';
import Admin from './pages/Admin';

// Route Transition Wrapper
const PageWrapper = ({ children }) => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-enter">
      {children}
    </div>
  );
};

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useApp();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/profile" replace />;
  }
  return children;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Welcome to VoteSecure!", read: false, time: "Just now" },
    { id: 2, text: "General Parliament Election 2025 is live. Cast your vote!", read: false, time: "2h ago" }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Initialize session on load
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  // Sync theme
  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark-theme' : 'light-theme';
  }, [theme]);

  const login = (jwtToken, userData) => {
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Session sync completed

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      token,
      login,
      logout,
      theme,
      toggleTheme,
      notifications,
      setNotifications,
      showNotifications,
      setShowNotifications,
      showToast
    }}>
      <Router>
        <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
          <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
          
          <main style={{ flex: 1, padding: '24px 16px', maxWidth: '1280px', width: '100%', margin: '0 auto' }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PageWrapper><Landing /></PageWrapper>} />
              <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
              <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
              
              {/* Protected Routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <PageWrapper><Profile /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/voting" element={
                <ProtectedRoute>
                  <PageWrapper><Voting /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/voting/:electionId" element={
                <ProtectedRoute>
                  <PageWrapper><Voting /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/vote/:electionId" element={
                <ProtectedRoute>
                  <PageWrapper><Voting /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/candidates" element={
                <ProtectedRoute>
                  <PageWrapper><Candidates /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/candidate/:id" element={
                <ProtectedRoute>
                  <PageWrapper><CandidateDetail /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/polls" element={
                <ProtectedRoute>
                  <PageWrapper><Polls /></PageWrapper>
                </ProtectedRoute>
              } />
              {/* Navigation paths */}
              <Route path="/history" element={
                <ProtectedRoute>
                  <PageWrapper><History /></PageWrapper>
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PageWrapper><Admin /></PageWrapper>
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
        {/* Global Toast Container */}
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 10000,
          pointerEvents: 'none'
        }}>
          {toasts.map(t => (
            <div key={t.id} style={{
              pointerEvents: 'auto',
              background: 'rgba(13, 17, 23, 0.95)',
              border: `1px solid ${t.type === 'error' ? 'var(--danger)' : t.type === 'info' ? '#58a6ff' : '#3fb950'}`,
              color: '#f0f6fc',
              padding: '12px 20px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: '280px',
              backdropFilter: 'blur(8px)',
              animation: 'slideIn 0.3s ease forwards'
            }}>
              <span style={{ fontSize: '16px' }}>
                {t.type === 'error' ? '❌' : t.type === 'info' ? 'ℹ️' : '✅'}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{t.message}</span>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
        `}</style>
      </Router>
    </AppContext.Provider>
  );
}

// Subcomponents: Navbar, Sidebar, Footer
function Navbar({ isSidebarOpen, setIsSidebarOpen }) {
  const { user, logout, notifications, showNotifications, setShowNotifications, theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav style={{
      background: 'var(--nav-bg, rgba(13, 17, 23, 0.8))',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--card-border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{ background: 'none', color: 'var(--text-primary)', display: 'block' }}
          className="hamburger-btn"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '20px', color: 'var(--text-primary)' }}>
          <Landmark className="text-primary" size={24} style={{ color: 'var(--primary)' }} />
          <span>VoteSecure</span>
        </Link>
      </div>

      {/* Desktop Links */}
      {user && (
        <div className="nav-links-desktop" style={{ display: 'flex', gap: '24px' }}>
          <Link to="/profile" style={{ color: 'var(--text-muted)', fontWeight: 500 }} className="nav-link-item">Home</Link>
          <Link to="/voting" style={{ color: 'var(--text-muted)', fontWeight: 500 }} className="nav-link-item">Voting</Link>
          <Link to="/candidates" style={{ color: 'var(--text-muted)', fontWeight: 500 }} className="nav-link-item">Candidates</Link>
          <Link to="/polls" style={{ color: 'var(--text-muted)', fontWeight: 500 }} className="nav-link-item">Polls</Link>
          <Link to="/history" style={{ color: 'var(--text-muted)', fontWeight: 500 }} className="nav-link-item">Ballot Logs</Link>
          {user.role === 'ADMIN' && <Link to="/admin" style={{ color: 'var(--secondary)', fontWeight: 600 }} className="nav-link-item">Admin</Link>}
        </div>
      )}

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={toggleTheme} style={{ background: 'none', color: 'var(--text-muted)' }}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user && (
          <>
            {/* Header notifications */}

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowNotifications(!showNotifications)} style={{ background: 'none', color: 'var(--text-muted)', position: 'relative' }}>
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '0px',
                    right: '0px',
                    background: 'var(--secondary)',
                    borderRadius: '50%',
                    width: '8px',
                    height: '8px'
                  }} />
                )}
              </button>
              
              {showNotifications && (
                <div className="glass-card" style={{
                  position: 'absolute',
                  top: '32px',
                  right: 0,
                  width: '280px',
                  padding: '16px',
                  zIndex: 100,
                  maxHeight: '320px',
                  overflowY: 'auto'
                }}>
                  <h4 style={{ marginBottom: '12px', fontSize: '14px', borderBottom: '1px solid var(--card-border)', paddingBottom: '6px' }}>Notifications</h4>
                  {notifications.map(n => (
                    <div key={n.id} style={{ fontSize: '12px', padding: '8px 0', borderBottom: '1px solid var(--card-border)' }}>
                      <p style={{ color: 'var(--text-primary)' }}>{n.text}</p>
                      <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{n.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div className="user-dropdown-container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link to="/profile">
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #58a6ff, #ff7b72)',
                  color: 'white',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px'
                }}>
                  {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
              </Link>
              <button onClick={handleLogout} style={{ background: 'none', color: '#ff7b72', display: 'flex', alignItems: 'center' }} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          </>
        )}

        {!user && (
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        )}
      </div>
      
      {/* Dynamic styling for responsive navbar */}
      <style>{`
        .hamburger-btn { display: none; }
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .hamburger-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}

function Sidebar({ isOpen, setIsOpen }) {
  const { user, logout } = useApp();
  const location = useLocation();

  if (!isOpen || !user) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '57px',
      left: 0,
      bottom: 0,
      width: '260px',
      background: 'var(--sidebar-bg, #0d1117)',
      borderRight: '1px solid var(--card-border)',
      zIndex: 40,
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    }}>
      {/* Mobile User Card */}
      <div className="glass-card" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'linear-gradient(45deg, #58a6ff, #ff7b72)',
          color: 'white',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h5 style={{ fontSize: '14px', fontWeight: 600 }}>{user.name}</h5>
          <span className={`badge badge-${user.role.toLowerCase()}`} style={{ fontSize: '9px', padding: '2px 6px' }}>{user.role}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
        <SidebarLink to="/profile" icon={<UserIcon size={18} />} text="Profile Details" active={location.pathname === '/profile'} onClick={() => setIsOpen(false)} />
        <SidebarLink to="/voting" icon={<Award size={18} />} text="Voting Dashboard" active={location.pathname === '/voting'} onClick={() => setIsOpen(false)} />
        <SidebarLink to="/candidates" icon={<LayoutDashboard size={18} />} text="Candidates List" active={location.pathname.startsWith('/candidates')} onClick={() => setIsOpen(false)} />
        <SidebarLink to="/polls" icon={<BarChart3 size={18} />} text="Polling Analytics" active={location.pathname === '/polls'} onClick={() => setIsOpen(false)} />
        <SidebarLink to="/history" icon={<HistoryIcon size={18} />} text="Ballot Logs" active={location.pathname === '/history'} onClick={() => setIsOpen(false)} />
        {user.role === 'ADMIN' && (
          <SidebarLink to="/admin" icon={<ShieldAlert size={18} />} text="Admin Panel" active={location.pathname === '/admin'} onClick={() => setIsOpen(false)} />
        )}
      </div>

      <button onClick={() => { logout(); setIsOpen(false); }} className="btn btn-secondary" style={{ width: '100%', display: 'flex', gap: '8px' }}>
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </div>
  );
}

function SidebarLink({ to, icon, text, active, onClick }) {
  return (
    <Link to={to} onClick={onClick} style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      color: active ? 'var(--primary)' : 'var(--text-muted)',
      fontWeight: active ? 600 : 400,
      padding: '8px 12px',
      borderRadius: '8px',
      background: active ? 'rgba(88, 166, 255, 0.08)' : 'none'
    }}>
      {icon}
      <span>{text}</span>
    </Link>
  );
}

function Footer() {
  return (
    <footer style={{
      textAlign: 'center',
      padding: '24px',
      borderTop: '1px solid var(--card-border)',
      fontSize: '12px',
      color: 'var(--text-muted)',
      marginTop: 'auto',
      background: 'var(--sidebar-bg, #0d1117)'
    }}>
      <p>Secured by Ethereum Blockchain · IPFS Hosted</p>
      <p style={{ marginTop: '4px', opacity: 0.6 }}>© 2026 VoteSecure. All rights reserved.</p>
    </footer>
  );
}
