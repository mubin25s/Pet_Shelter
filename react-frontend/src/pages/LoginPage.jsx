import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';
import '../styles/auth.css';

export default function LoginPage({ initialMode = 'login' }) {
  const { refreshSession } = useAuth();
  const navigate = useNavigate();

  // Portal state: 'user' | 'admin' | 'volunteer'
  const [roleTab, setRoleTab] = useState('user');
  const [staffUnlocked, setStaffUnlocked] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [secCode, setSecCode] = useState('');
  const [keyBusy, setKeyBusy] = useState(false);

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

  // Forgot Password modal state (in-website only)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotBusy, setForgotBusy] = useState(false);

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

  const verifyCode = async (e) => {
    e.preventDefault();
    setKeyBusy(true);
    const res = await apiCall('auth.php?action=verify_staff_key', 'POST', { code: secCode.trim() });
    setKeyBusy(false);

    if (res && res.success) {
      setStaffUnlocked(true);
      setShowKeyModal(false);
      setRoleTab('admin');
      setLoginError('');
    } else {
      setWarmModal({
        title: 'Access Denied',
        message: res?.error || 'Incorrect 5-digit Security Code.',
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
    } else if (demoRole === 'worker') {
      setStaffUnlocked(true);
      setRoleTab('worker');
      setEmail('worker@paws.com');
      setPassword('worker123');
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
      if (roleTab === 'worker' && actualRole !== 'worker') {
        await apiCall('auth.php?action=logout');
        setLoginError('This portal is for Pet Shop Workers only.');
        setLoginBusy(false);
        return;
      }

      await refreshSession();
      setLoginBusy(false);

      if (actualRole === 'admin') navigate('/admin');
      else if (actualRole === 'volunteer') navigate('/volunteer');
      else if (actualRole === 'worker') navigate('/worker');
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

  const openForgotModal = () => {
    setForgotStep(1);
    setForgotEmail(email || '');
    setForgotCode('');
    setForgotNewPass('');
    setDemoCodeHint('');
    setForgotError('');
    setShowForgotModal(true);
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotBusy(true);
    const res = await apiCall('auth.php?action=forgot_password', 'POST', { email: forgotEmail });
    setForgotBusy(false);
    if (res && res.success) {
      setDemoCodeHint(res.demo_code || '');
      setForgotStep(2);
    } else {
      setForgotError(res?.error || 'Could not generate reset code.');
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotBusy(true);
    const res = await apiCall('auth.php?action=reset_password', 'POST', {
      email: forgotEmail,
      code: forgotCode,
      newPassword: forgotNewPass,
    });
    setForgotBusy(false);
    if (res && res.success) {
      setShowForgotModal(false);
      setEmail(forgotEmail);
      setWarmModal({
        title: 'Password Updated! 🔐',
        message: 'Your password has been reset. You can now sign in with your new password.',
        icon: '✅',
      });
    } else {
      setForgotError(res?.error || 'Reset failed.');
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
              <div className={`staff-login-tabs ${roleTab === 'volunteer' ? 'volunteer-active' : roleTab === 'worker' ? 'worker-active' : ''}`}>
                <span className="staff-tab-pill" aria-hidden="true" />
                <button
                  type="button"
                  className={`tab-btn ${roleTab === 'admin' ? 'active' : ''}`}
                  onClick={() => handlePortalSwitch('admin')}
                >
                  Admin 🔒
                </button>
                <button
                  type="button"
                  className={`tab-btn ${roleTab === 'volunteer' ? 'active' : ''}`}
                  onClick={() => handlePortalSwitch('volunteer')}
                >
                  Volunteer 🤝
                </button>
                <button
                  type="button"
                  className={`tab-btn ${roleTab === 'worker' ? 'active' : ''}`}
                  onClick={() => handlePortalSwitch('worker')}
                >
                  Shop Worker 🛍️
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

                <div className="form-group" style={{ marginBottom: 8 }}>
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

                <div style={{ textAlign: 'right', marginBottom: 14 }}>
                  <button
                    type="button"
                    onClick={openForgotModal}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Forgot Password?
                  </button>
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
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('worker')}>
                    Fill Worker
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
          /* STAFF MODE: SLIDING ADMIN / VOLUNTEER / WORKER LOGIN CARD */
          <div className={`staff-slider-card ${roleTab === 'volunteer' ? 'volunteer-active' : roleTab === 'worker' ? 'worker-active' : 'admin-active'}`}>
            <div className="staff-slider-track">
              <div className="staff-slider-pane staff-pane-admin">
                <h2>Admin Portal 🔒</h2>
                {loginError && roleTab === 'admin' && <div className="error-msg">{loginError}</div>}
                <form onSubmit={handleLoginSubmit}>
                  <div className="form-group">
                    <label htmlFor="admin-email">Admin Email</label>
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required={roleTab === 'admin'}
                      placeholder="admin@paws.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="admin-password">Password</label>
                    <input
                      id="admin-password"
                      type="password"
                      autoComplete="current-password"
                      required={roleTab === 'admin'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={loginBusy}>
                    {loginBusy ? 'Signing In...' : 'Sign In as Admin'}
                  </button>
                </form>
                <div className="auth-demo-box">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('admin')}>
                      Fill Admin
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('volunteer')}>
                      Fill Volunteer
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('worker')}>
                      Fill Worker
                    </button>
                  </div>
                </div>
              </div>

              <div className="staff-slider-pane staff-pane-volunteer">
                <h2>Volunteer Portal 🤝</h2>
                {loginError && roleTab === 'volunteer' && <div className="error-msg">{loginError}</div>}
                <form onSubmit={handleLoginSubmit}>
                  <div className="form-group">
                    <label htmlFor="volunteer-email">Volunteer Email</label>
                    <input
                      id="volunteer-email"
                      type="email"
                      autoComplete="email"
                      required={roleTab === 'volunteer'}
                      placeholder="volunteer@paws.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="volunteer-password">Password</label>
                    <input
                      id="volunteer-password"
                      type="password"
                      autoComplete="current-password"
                      required={roleTab === 'volunteer'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={loginBusy}>
                    {loginBusy ? 'Signing In...' : 'Sign In as Volunteer'}
                  </button>
                </form>
                <div className="auth-demo-box">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('admin')}>
                      Fill Admin
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('volunteer')}>
                      Fill Volunteer
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('worker')}>
                      Fill Worker
                    </button>
                  </div>
                </div>
              </div>

              <div className="staff-slider-pane staff-pane-worker">
                <h2>Shop Worker Portal 🛍️</h2>
                <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Workers are added by Admin only (no self-registration).
                </p>
                {loginError && roleTab === 'worker' && <div className="error-msg">{loginError}</div>}
                <form onSubmit={handleLoginSubmit}>
                  <div className="form-group">
                    <label htmlFor="worker-email">Worker Email</label>
                    <input
                      id="worker-email"
                      type="email"
                      autoComplete="email"
                      required={roleTab === 'worker'}
                      placeholder="worker@paws.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="worker-password">Password</label>
                    <input
                      id="worker-password"
                      type="password"
                      autoComplete="current-password"
                      required={roleTab === 'worker'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={loginBusy}>
                    {loginBusy ? 'Signing In...' : 'Sign In as Worker'}
                  </button>
                </form>
                <div className="auth-demo-box">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('admin')}>
                      Fill Admin
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('volunteer')}>
                      Fill Volunteer
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('worker')}>
                      Fill Worker
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Key Modal (Portaled, server-side verified) */}
      {showKeyModal && createPortal(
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
              <button type="submit" className="btn btn-primary btn-full" style={{ marginBottom: 8 }} disabled={keyBusy}>
                {keyBusy ? 'Verifying...' : 'Verify Code'}
              </button>
              <button type="button" className="btn btn-ghost btn-full" onClick={() => setShowKeyModal(false)}>
                Cancel
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Forgot Password Modal (Portaled, in-website) */}
      {showForgotModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowForgotModal(false)}>
          <div className="modal-content" style={{ maxWidth: 420, textAlign: 'left' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: 'var(--primary)', marginBottom: 8 }}>🔑 Reset Your Password</h3>
            {forgotError && <div className="error-msg">{forgotError}</div>}

            {forgotStep === 1 ? (
              <form onSubmit={handleRequestReset}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Enter your registered email address to generate a 6-digit verification code.
                </p>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowForgotModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={forgotBusy}>
                    {forgotBusy ? 'Sending...' : 'Send Code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset}>
                {demoCodeHint && (
                  <div className="success-msg" style={{ marginBottom: 14 }}>
                    Verification Code: <strong>{demoCodeHint}</strong>
                  </div>
                )}
                <div className="form-group">
                  <label>6-Digit Verification Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={forgotCode}
                    onChange={e => setForgotCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={forgotNewPass}
                    onChange={e => setForgotNewPass(e.target.value)}
                    placeholder="Min 6 characters"
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setForgotStep(1)}>
                    ← Back
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={forgotBusy}>
                    {forgotBusy ? 'Updating...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body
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
