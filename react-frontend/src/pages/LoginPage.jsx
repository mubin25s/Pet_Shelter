import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';
import '../styles/auth.css';

const ADMIN_PASSKEY = '10017';

export default function LoginPage({ initialMode = 'login' }) {
  const { refreshSession } = useAuth();
  const navigate = useNavigate();

  // Portal state: 'user' | 'admin' | 'volunteer'
  const [roleTab, setRoleTab] = useState('user');
  const [staffUnlocked, setStaffUnlocked] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [secCode, setSecCode] = useState('');

  // Sliding user auth mode: false = Sign In, true = Register
  const [isRegisterMode, setIsRegisterMode] = useState(initialMode === 'register');

  // Sign In form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [userNotFound, setUserNotFound] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);

  const [warmModal, setWarmModal] = useState(null);

  useEffect(() => {
    setIsRegisterMode(initialMode === 'register');
    if (initialMode === 'register') {
      setStaffUnlocked(false);
      setRoleTab('user');
    }
  }, [initialMode]);

  const handlePortalSwitch = (target) => {
    setLoginError('');
    setRegError('');
    setUserNotFound(false);
    if (target === 'staff' && !staffUnlocked) {
      setSecCode('');
      setShowKeyModal(true);
      return;
    }
    setRoleTab(target);
  };

  const toggleUserSlide = (toRegister) => {
    setLoginError('');
    setRegError('');
    setUserNotFound(false);
    setIsRegisterMode(toRegister);
  };

  const verifyCode = (e) => {
    e.preventDefault();
    if (secCode.trim() === ADMIN_PASSKEY) {
      setStaffUnlocked(true);
      setShowKeyModal(false);
      setRoleTab('admin');
      setLoginError('');
    } else {
      setWarmModal({
        title: 'Access Denied',
        message: 'Incorrect 5-digit Security Code. (Staff code: 10017)',
        icon: '⛔',
      });
    }
  };

  const fillDemo = (demoRole) => {
    setLoginError('');
    setUserNotFound(false);
    if (demoRole === 'user') {
      setStaffUnlocked(false);
      setRoleTab('user');
      setIsRegisterMode(false);
      setEmail('user@paws.com');
      setPassword('user123');
    } else if (demoRole === 'volunteer') {
      setStaffUnlocked(true);
      setRoleTab('volunteer');
      setEmail('volunteer@paws.com');
      setPassword('volunteer123');
    } else if (demoRole === 'admin') {
      setStaffUnlocked(true);
      setRoleTab('admin');
      setEmail('admin@paws.com');
      setPassword('admin123');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setUserNotFound(false);
    setLoginBusy(true);

    const res = await apiCall('auth.php?action=login', 'POST', { email, password });

    if (res && res.success) {
      const actualRole = res.role;

      if (roleTab === 'user' && actualRole !== 'user') {
        await apiCall('auth.php?action=logout');
        setLoginError('Admins and Volunteers must log in through the Admin / Staff portal.');
        setLoginBusy(false);
        return;
      }
      if (roleTab === 'admin' && actualRole !== 'admin') {
        await apiCall('auth.php?action=logout');
        setLoginError('This portal is for Administrators only.');
        setLoginBusy(false);
        return;
      }
      if (roleTab === 'volunteer' && actualRole !== 'volunteer') {
        await apiCall('auth.php?action=logout');
        setLoginError('This portal is for Volunteers only.');
        setLoginBusy(false);
        return;
      }

      await refreshSession();
      setLoginBusy(false);

      if (actualRole === 'admin') navigate('/admin');
      else if (actualRole === 'volunteer') navigate('/volunteer');
      else navigate('/dashboard');
    } else {
      setLoginBusy(false);
      setLoginError(res?.error || 'Login failed.');
      if (res?.code === 'USER_NOT_FOUND') {
        setUserNotFound(true);
      }
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');

    if (regPassword !== regConfirm) {
      setRegError('Passwords do not match.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters.');
      return;
    }

    setRegBusy(true);
    const res = await apiCall('auth.php?action=register', 'POST', {
      name: regName,
      email: regEmail,
      password: regPassword,
    });
    setRegBusy(false);

    if (res && res.success) {
      const createdEmail = regEmail;
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirm('');
      setEmail(createdEmail);
      setPassword('');
      setWarmModal({
        title: 'Welcome to the Family! 🎉',
        message: 'Your account has been saved to MongoDB! Sign in now to explore Paws Shelter.',
        icon: '🐾',
        afterClose: () => toggleUserSlide(false),
      });
    } else {
      setRegError(res?.error || 'Registration failed.');
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        {/* Top Portal Switcher (User vs Staff) */}
        <div className="auth-portal-switcher">
          {!staffUnlocked ? (
            <div className="login-tabs" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`tab-btn ${roleTab === 'user' ? 'active' : ''}`}
                onClick={() => handlePortalSwitch('user')}
              >
                User Access 🐾
              </button>
              <button
                type="button"
                className="tab-btn"
                onClick={() => handlePortalSwitch('staff')}
              >
                Admin / Staff 🔒
              </button>
            </div>
          ) : (
            <div>
              <div className="login-tabs" style={{ marginBottom: 10 }}>
                <button
                  type="button"
                  className={`tab-btn ${roleTab === 'admin' ? 'active' : ''}`}
                  onClick={() => handlePortalSwitch('admin')}
                >
                  Admin Portal
                </button>
                <button
                  type="button"
                  className={`tab-btn ${roleTab === 'volunteer' ? 'active' : ''}`}
                  onClick={() => handlePortalSwitch('volunteer')}
                >
                  Volunteer Portal
                </button>
              </div>
              <div style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setStaffUnlocked(false);
                    setRoleTab('user');
                    setLoginError('');
                  }}
                >
                  ← Return to User Login / Register
                </button>
              </div>
            </div>
          )}
        </div>

        {/* USER MODE: SLIDING LOGIN / REGISTER CARD */}
        {!staffUnlocked ? (
          <div className={`auth-slider-shell ${isRegisterMode ? 'register-active' : ''}`}>
            {/* Mobile-only tab bar */}
            <div className="auth-mobile-switch">
              <div className="login-tabs" style={{ width: '100%', marginBottom: 0 }}>
                <button
                  type="button"
                  className={`tab-btn ${!isRegisterMode ? 'active' : ''}`}
                  onClick={() => toggleUserSlide(false)}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={`tab-btn ${isRegisterMode ? 'active' : ''}`}
                  onClick={() => toggleUserSlide(true)}
                >
                  Create Account
                </button>
              </div>
            </div>

            {/* SIGN IN PANEL (Left) */}
            <div className="auth-form-panel auth-signin-panel">
              <h2>Welcome Back! 🐾</h2>
              <p className="auth-form-subtitle">Sign in to adopt, donate, or chat with our shelter team.</p>

              {loginError && (
                <div className="error-msg">
                  <div>{loginError}</div>
                  {userNotFound && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: 8 }}
                      onClick={() => toggleUserSlide(true)}
                    >
                      Register Now →
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={loginBusy}>
                  {loginBusy ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="auth-demo-box">
                <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 8, textAlign: 'center' }}>
                  Quick Demo Login (Staff Key: 10017)
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('user')}>
                    Fill User
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('volunteer')}>
                    Fill Volunteer
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('admin')}>
                    Fill Admin
                  </button>
                </div>
              </div>
            </div>

            {/* REGISTER PANEL (Right) */}
            <div className="auth-form-panel auth-signup-panel">
              <h2>Create Account ✨</h2>
              <p className="auth-form-subtitle">Join Paws Shelter and help give pets a loving home.</p>

              {regError && <div className="error-msg">{regError}</div>}

              <form onSubmit={handleRegisterSubmit}>
                <div className="form-group">
                  <label htmlFor="reg-name">Full Name</label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Jane Doe"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="jane@example.com"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-group">
                    <label htmlFor="reg-password">Password</label>
                    <input
                      id="reg-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      placeholder="Min 6 chars"
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="reg-confirm">Confirm</label>
                    <input
                      id="reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      required
                      placeholder="Repeat"
                      value={regConfirm}
                      onChange={e => setRegConfirm(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={regBusy}>
                  {regBusy ? 'Creating Account...' : 'Create Account 🐾'}
                </button>
              </form>
            </div>

            {/* ANIMATED SLIDING OVERLAY */}
            <div className="auth-overlay-container">
              <div className="auth-overlay-track">
                <div className="auth-overlay-side auth-overlay-left">
                  <span className="auth-overlay-badge">🐶</span>
                  <h3>Already Have an Account?</h3>
                  <p>
                    Welcome back! Sign in to track your adoptions, message our staff, and continue supporting shelter pets.
                  </p>
                  <button
                    type="button"
                    className="auth-overlay-btn"
                    onClick={() => toggleUserSlide(false)}
                  >
                    ← Sign In
                  </button>
                </div>

                <div className="auth-overlay-side auth-overlay-right">
                  <span className="auth-overlay-badge">🐾</span>
                  <h3>Hello, Pet Lover!</h3>
                  <p>
                    New to Paws Shelter? Create your free account to adopt companions, report rescues, and make donations.
                  </p>
                  <button
                    type="button"
                    className="auth-overlay-btn"
                    onClick={() => toggleUserSlide(true)}
                  >
                    Create Account →
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STAFF MODE: ADMIN / VOLUNTEER LOGIN CARD */
          <div className="auth-container" style={{ marginTop: 12 }}>
            <h2>
              {roleTab === 'admin' ? 'Admin Portal 🔒' : 'Volunteer Portal 🤝'}
            </h2>

            {loginError && <div className="error-msg">{loginError}</div>}

            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label htmlFor="staff-email">Staff Email</label>
                <input
                  id="staff-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="staff@paws.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="staff-password">Password</label>
                <input
                  id="staff-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loginBusy}>
                {loginBusy ? 'Signing In...' : 'Sign In to Staff Portal'}
              </button>
            </form>

            <div className="auth-demo-box">
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('admin')}>
                  Fill Admin
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('volunteer')}>
                  Fill Volunteer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Key Modal */}
      {showKeyModal && (
        <div className="modal-overlay" onClick={() => setShowKeyModal(false)}>
          <div className="modal-content" style={{ maxWidth: 340 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 8, color: 'var(--primary)' }}>🔐 Staff Access</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
              Enter the 5-digit security code to unlock Admin &amp; Volunteer portals.
            </p>
            <form onSubmit={verifyCode}>
              <input
                type="password"
                maxLength={5}
                value={secCode}
                onChange={e => setSecCode(e.target.value)}
                placeholder="•••••"
                autoFocus
                style={{
                  width: '100%',
                  padding: 12,
                  textAlign: 'center',
                  letterSpacing: 8,
                  fontSize: '1.2rem',
                  borderRadius: 12,
                  border: '2px solid #eee',
                  marginBottom: 14,
                }}
              />
              <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: 8 }}>
                Verify Code
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-full"
                onClick={() => setShowKeyModal(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {warmModal && (
        <WarmModal
          title={warmModal.title}
          message={warmModal.message}
          icon={warmModal.icon}
          onClose={() => {
            const cb = warmModal.afterClose;
            setWarmModal(null);
            if (cb) cb();
          }}
        />
      )}
    </div>
  );
}
