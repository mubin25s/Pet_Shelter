import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => setShowLogoutConfirm(true);
  const confirmLogout = () => {
    logout(() => navigate('/'));
    setShowLogoutConfirm(false);
  };

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === 'admin') return { to: '/admin', label: 'Admin Panel' };
    if (user.role === 'volunteer') return { to: '/volunteer', label: 'Volunteer Panel' };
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

              <Link to="/donate" className={`nav-link ${isActive('/donate') ? 'active' : ''}`}>Donate</Link>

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
