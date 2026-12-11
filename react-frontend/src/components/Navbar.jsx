import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../api/api';
import ConfirmModal from './ConfirmModal';
import '../styles/navbar.css';

export default function Navbar() {
  const { loggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    if (!loggedIn) return;
    const res = await apiCall('misc.php?type=notifications');
    if (res && Array.isArray(res.notifications)) {
      setNotifications(res.notifications);
      setUnreadCount(res.unread_count || 0);
    }
  }, [loggedIn]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!loggedIn) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    loadNotifications();
    const timer = setInterval(loadNotifications, 8000);
    return () => clearInterval(timer);
  }, [loggedIn, loadNotifications]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => setShowLogoutConfirm(true);
  const confirmLogout = () => {
    logout(() => navigate('/'));
    setShowLogoutConfirm(false);
  };

  const handleMarkAllRead = async () => {
    await apiCall('misc.php?type=notifications&action=mark_read', 'POST', {});
    await loadNotifications();
  };

  const handleNotifClick = async (n) => {
    if (!n.is_read) {
      await apiCall('misc.php?type=notifications&action=mark_read', 'POST', { id: n.id });
      await loadNotifications();
    }
    setNotifOpen(false);
    if (n.link) navigate(n.link);
  };

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === 'admin') return { to: '/admin', label: 'Admin Panel' };
    if (user.role === 'volunteer') return { to: '/volunteer', label: 'Volunteer Panel' };
    if (user.role === 'worker') return { to: '/worker', label: 'Shop Panel' };
    return { to: '/dashboard', label: 'Dashboard' };
  };

  const dashLink = getDashboardLink();

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="navbar-inner">
            <div className="logo" onClick={() => navigate('/')}>🐾 Paws Shelter</div>

            <button
              className="nav-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <span style={{ transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }}/>
              <span style={{ opacity: menuOpen ? 0 : 1 }}/>
              <span style={{ transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }}/>
            </button>

            <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
              <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
              <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>About Us</Link>

              {/* Adoption Dropdown */}
              <div
                className="dropdown"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <button
                  type="button"
                  className="nav-link dropdown-toggle"
                  onClick={() => setDropdownOpen(prev => !prev)}
                >
                  Adoption
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                <div className={`dropdown-menu ${dropdownOpen ? 'mobile-open' : ''}`}>
                  <Link to="/adopt" className="dropdown-item" onClick={() => setDropdownOpen(false)}>🐾 Adopt a Pet</Link>
                  <Link to="/give-pet" className="dropdown-item" onClick={() => setDropdownOpen(false)}>🏡 Give a Pet</Link>
                  <Link to="/rescue" className="dropdown-item" onClick={() => setDropdownOpen(false)}>🚑 Report a Rescue</Link>
                </div>
              </div>

              <Link to="/petshop" className={`nav-link ${isActive('/petshop') ? 'active' : ''}`}>🛍️ Pet Shop</Link>
              <Link to="/donate" className={`nav-link ${isActive('/donate') ? 'active' : ''}`}>Donate</Link>

              {loggedIn && (
                <div className="notif-wrapper">
                  <button
                    type="button"
                    className="notif-bell-btn"
                    onClick={() => setNotifOpen(o => !o)}
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    🔔
                    {unreadCount > 0 && <span className="notif-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                  </button>

                  {notifOpen && (
                    <div className="notif-dropdown">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, padding: '0 4px' }}>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Notifications</strong>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: 16 }}>
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map(n => (
                          <div
                            key={n.id}
                            className={`notif-item ${!n.is_read ? 'unread' : ''}`}
                            onClick={() => handleNotifClick(n)}
                          >
                            <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 2 }}>{n.title}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {loggedIn && dashLink && (
                <Link to={dashLink.to} className="btn btn-primary btn-sm">
                  {dashLink.label}
                </Link>
              )}

              {loggedIn ? (
                <button className="nav-link" onClick={handleLogout}>Logout</button>
              ) : (
                <Link to="/login" className="btn btn-primary btn-sm">Login / Register</Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showLogoutConfirm && (
        <ConfirmModal
          title="Log Out?"
          message="Are you sure you want to log out of your account?"
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
          confirmText="Yes, Logout"
          cancelText="Cancel"
        />
      )}
    </>
  );
}
