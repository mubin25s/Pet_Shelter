import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    pets: '-',
    adoptions: '-',
    balance: '-',
    rescues: '-',
    volunteers: '-',
  });

  useEffect(() => {
    Promise.all([
      apiCall('pets.php'),
      apiCall('adoptions.php?action=list_pending'),
      apiCall('misc.php?type=donation'),
      apiCall('misc.php?type=rescue'),
      apiCall('misc.php?type=public_volunteers'),
    ]).then(([pets, adoptions, funds, rescues, volunteers]) => {
      setStats({
        pets: Array.isArray(pets) ? pets.length : 0,
        adoptions: Array.isArray(adoptions) ? adoptions.length : 0,
        balance: funds && typeof funds.balance !== 'undefined' ? `$${Number(funds.balance).toFixed(2)}` : '$0.00',
        rescues: Array.isArray(rescues) ? rescues.length : 0,
        volunteers: Array.isArray(volunteers) ? volunteers.length : 0,
      });
    });
  }, []);

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left' }}>Admin Dashboard 🛠️</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Overview of shelter inventory, adoption pipeline, finances, rescues, and team operations.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 10 }}>
          <div className="dashboard-card">
            <h3>🐶 Available Pets</h3>
            <div className="stat-num">{stats.pets}</div>
            <Link to="/admin/pets" className="btn btn-primary btn-sm">Manage Pets</Link>
          </div>

          <div className="dashboard-card">
            <h3>📝 Pending Adoptions</h3>
            <div className="stat-num">{stats.adoptions}</div>
            <Link to="/admin/adoptions" className="btn btn-primary btn-sm">Review Applications</Link>
          </div>

          <div className="dashboard-card">
            <h3>💰 Current Balance</h3>
            <div className="stat-num">{stats.balance}</div>
            <Link to="/admin/funds" className="btn btn-primary btn-sm">Manage Funds</Link>
          </div>

          <div className="dashboard-card">
            <h3>🚑 Pending Rescues</h3>
            <div className="stat-num">{stats.rescues}</div>
            <Link to="/admin/rescues" className="btn btn-primary btn-sm">View Reports</Link>
          </div>

          <div className="dashboard-card">
            <h3>👥 Volunteers</h3>
            <div className="stat-num">{stats.volunteers}</div>
            <Link to="/admin/volunteers" className="btn btn-primary btn-sm">Manage Team</Link>
          </div>

          <div className="dashboard-card">
            <h3>🛍️ Shop Workers</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Add or remove Pet Shop staff and manage shop inventory.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/admin/workers" className="btn btn-primary btn-sm">Manage Workers</Link>
              <Link to="/worker" className="btn btn-secondary btn-sm">Shop Portal</Link>
            </div>
          </div>

          <div className="dashboard-card">
            <h3>📜 Activity Logs</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Audit all logins, donations, approvals, and shelter updates.
            </p>
            <Link to="/admin/activity" className="btn btn-primary btn-sm">View History</Link>
          </div>

          <div className="dashboard-card">
            <h3>⚙️ Site Settings</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Update contact details, shelter location, and founder story.
            </p>
            <Link to="/admin/settings" className="btn btn-primary btn-sm">Edit Settings</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
