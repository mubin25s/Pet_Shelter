import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';

export default function AdminAdoptionsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warmModal, setWarmModal] = useState(null);

  const backPath = user?.role === 'volunteer' ? '/volunteer' : '/admin';

  const loadApplications = async () => {
    setLoading(true);
    const data = await apiCall('adoptions.php?action=list_pending');
    setApplications(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleAction = async (app, decision) => {
    const endpoint = decision === 'approve' ? 'adoptions.php?action=approve' : 'adoptions.php?action=reject';
    const res = await apiCall(endpoint, 'POST', { id: app.id, pet_id: app.pet_id });
    if (res && res.success) {
      await loadApplications();
      setWarmModal({
        title: decision === 'approve' ? 'Adoption Approved! 🎉' : 'Application Rejected',
        message:
          decision === 'approve'
            ? `${app.user_name} has been approved to adopt ${app.pet_name}.`
            : `Application for ${app.pet_name} has been rejected.`,
        icon: decision === 'approve' ? '🏡' : '📋',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to={backPath} style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 24 }}>Pending Adoption Applications 📝</h1>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : applications.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 50 }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 10 }}>🎉</div>
            <h3>All caught up!</h3>
            <p style={{ color: 'var(--text-muted)' }}>No pending adoption requests right now.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {applications.map(app => (
              <div key={app.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                  <div>
                    <h3 style={{ color: 'var(--primary)', fontSize: '1.3rem' }}>
                      {app.pet_name} <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.95rem' }}>({app.pet_type})</span>
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      Applicant: <strong>{app.user_name}</strong> ({app.email}) •{' '}
                      {new Date(app.submission_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleAction(app, 'approve')}>
                      Approve ✅
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleAction(app, 'reject')}>
                      Reject ❌
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, fontSize: '0.92rem' }}>
                  <div style={{ background: '#faf7f2', padding: 12, borderRadius: 10 }}>
                    <strong>Experience:</strong>
                    <p style={{ color: 'var(--text-muted)' }}>{app.experience}</p>
                  </div>
                  <div style={{ background: '#faf7f2', padding: 12, borderRadius: 10 }}>
                    <strong>Other Pets:</strong>
                    <p style={{ color: 'var(--text-muted)' }}>{app.other_pets}</p>
                  </div>
                  <div style={{ background: '#faf7f2', padding: 12, borderRadius: 10 }}>
                    <strong>Financial Readiness:</strong>
                    <p style={{ color: 'var(--text-muted)' }}>{app.financial_status}</p>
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
