import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';
import { getPetImageUrl } from '../components/PetCard';

export default function AdminRescuesPage() {
  const { user } = useAuth();
  const [rescues, setRescues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warmModal, setWarmModal] = useState(null);

  const backPath = user?.role === 'volunteer' ? '/volunteer' : '/admin';

  const loadRescues = async () => {
    setLoading(true);
    const data = await apiCall('misc.php?type=rescue');
    setRescues(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadRescues();
  }, []);

  const handleAction = async (rescue, action) => {
    const res = await apiCall(`misc.php?type=rescue&action=${action}`, 'POST', { id: rescue.id });
    if (res && res.success) {
      await loadRescues();
      setWarmModal({
        title:
          action === 'approve'
            ? 'Rescue Completed! 🐾'
            : action === 'in_progress'
            ? 'Team Dispatched 🚐'
            : 'Report Dismissed',
        message: res.message || 'Rescue status updated.',
        icon: action === 'approve' ? '🎉' : action === 'in_progress' ? '🚑' : '📋',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to={backPath} style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 24 }}>Reported Animal Rescues 🚑</h1>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : rescues.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 50 }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 10 }}>✅</div>
            <h3>No Pending Rescue Alerts</h3>
            <p style={{ color: 'var(--text-muted)' }}>All reported rescues have been handled.</p>
          </div>
        ) : (
          <div className="pet-grid">
            {rescues.map(r => (
              <div key={r.id} className="pet-card">
                <div className="pet-card-image-wrapper">
                  <img
                    src={getPetImageUrl(r.image)}
                    alt={r.name}
                    onError={e => { e.target.src = '/images/dog_1.webp'; }}
                  />
                </div>
                <div className="pet-card-body">
                  <div className="pet-card-header">
                    <span className="pet-card-name">{r.name || 'Stray Animal'}</span>
                    <span className={`status-badge ${r.status === 'in_progress' ? 'badge-blue' : 'badge-solid-yellow'}`}>
                      {r.status === 'in_progress' ? 'In Progress' : 'Reported'}
                    </span>
                  </div>
                  <p className="pet-card-type">🐾 {r.type} • 📍 {r.location}</p>
                  <p style={{ fontSize: '0.88rem', color: '#555', marginBottom: 8 }}>{r.description}</p>
                  {r.condition_desc && (
                    <p style={{ fontSize: '0.84rem', color: 'var(--danger)', marginBottom: 14 }}>
                      <strong>Condition:</strong> {r.condition_desc}
                    </p>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
                    {r.status !== 'in_progress' && (
                      <button
                        className="btn btn-secondary btn-sm btn-full"
                        onClick={() => handleAction(r, 'in_progress')}
                      >
                        🚐 Mark In Progress
                      </button>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => handleAction(r, 'approve')}
                      >
                        Approve &amp; Add Pet
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleAction(r, 'reject')}
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
