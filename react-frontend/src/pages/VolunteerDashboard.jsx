import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [warmModal, setWarmModal] = useState(null);

  const loadRequests = async () => {
    const res = await apiCall('misc.php?type=expense_requests');
    setRequests(Array.isArray(res) ? res : []);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiCall('misc.php?type=expense', 'POST', {
      description,
      amount: Number(amount),
    });
    setSubmitting(false);

    if (res && res.success) {
      setDescription('');
      setAmount('');
      await loadRequests();
      setWarmModal({
        title: 'Request Submitted 📝',
        message: 'Your fund request has been sent to the Admin team for approval.',
        icon: '🤝',
      });
    } else {
      setWarmModal({
        title: 'Error',
        message: res?.error || 'Could not submit expense request.',
        icon: '❌',
      });
    }
  };

  const badgeClass = (status) => {
    if (status === 'approved') return 'badge-green';
    if (status === 'rejected') return 'badge-red';
    return 'badge-yellow';
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left' }}>
          Volunteer Panel — {user?.name} 🤝
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Submit shelter care expense requests and manage pets, rescues, and adoptions.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 10 }}>
          {/* Request Funds */}
          <div className="card">
            <h3 style={{ color: 'var(--primary)', marginBottom: 8 }}>💸 Request Funds</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 18 }}>
              Need food supplies, medicine, or vet visits? Submit a request to admin.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Reason / Description</label>
                <input
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. Vet visit for Bella"
                />
              </div>
              <div className="form-group">
                <label>Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="45.00"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>

          {/* My Requests */}
          <div className="card">
            <h3 style={{ color: 'var(--primary)', marginBottom: 14 }}>📋 My Expense Requests</h3>
            {requests.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No fund requests submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {requests.map(r => (
                  <div
                    key={r.id}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: '#faf7f2',
                      border: '1px solid #f0e6d8',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>${Number(r.amount).toFixed(2)}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{r.description}</div>
                    </div>
                    <span className={`status-badge ${badgeClass(r.status)}`}>{r.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 style={{ color: 'var(--primary)', marginBottom: 14 }}>⚡ Staff Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link to="/admin/pets" className="btn btn-primary btn-full">🐶 Manage Pets</Link>
              <Link to="/admin/rescues" className="btn btn-primary btn-full">🚑 Review Rescues</Link>
              <Link to="/admin/adoptions" className="btn btn-primary btn-full">📝 Review Adoptions</Link>
              <Link to="/donate" className="btn btn-secondary btn-full">💖 Donate to Shelter</Link>
            </div>
          </div>
        </div>
      </div>

      {warmModal && (
        <WarmModal
          title={warmModal.title}
          message={warmModal.message}
          icon={warmModal.icon}
          onClose={() => setWarmModal(null)}
        />
      )}
    </div>
  );
}
