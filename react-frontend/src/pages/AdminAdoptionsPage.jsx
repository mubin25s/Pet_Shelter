import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';

export default function AdminAdoptionsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('adoptions'); // 'adoptions' | 'visits'
  const [applications, setApplications] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warmModal, setWarmModal] = useState(null);

  const backPath = user?.role === 'volunteer' ? '/volunteer' : '/admin';

  const loadData = async () => {
    setLoading(true);
    const [apps, vis] = await Promise.all([
      apiCall('adoptions.php?action=list_pending'),
      apiCall('misc.php?type=visits'),
    ]);
    setApplications(Array.isArray(apps) ? apps : []);
    setVisits(Array.isArray(vis) ? vis : []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (app, decision) => {
    const endpoint = decision === 'approve' ? 'adoptions.php?action=approve' : 'adoptions.php?action=reject';
    const res = await apiCall(endpoint, 'POST', { id: app.id, pet_id: app.pet_id });
    if (res && res.success) {
      await loadData();
      setWarmModal({
        title: decision === 'approve' ? 'Adoption Approved! 🎉' : 'Application Rejected',
        message:
          decision === 'approve'
            ? `${app.user_name} has been approved to adopt ${app.pet_name} and notified.`
            : `Application for ${app.pet_name} has been rejected.`,
        icon: decision === 'approve' ? '🏡' : '📋',
      });
    }
  };

  const handleVisitStatus = async (visit, status) => {
    const res = await apiCall('misc.php?type=visits&action=update_status', 'POST', {
      id: visit.id,
      status,
    });
    if (res && res.success) {
      await loadData();
      setWarmModal({
        title: `Visit ${status.toUpperCase()} 📅`,
        message: `${visit.user_name}'s Meet & Greet for ${visit.pet_name} is now ${status}.`,
        icon: '🤝',
      });
    }
  };

  const badgeClass = (status) => {
    if (status === 'approved' || status === 'completed') return 'badge-green';
    if (status === 'cancelled') return 'badge-red';
    return 'badge-yellow';
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to={backPath} style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 18 }}>Adoptions &amp; Meet-and-Greets 📝</h1>

        <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
          <button
            className={`btn btn-sm ${tab === 'adoptions' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('adoptions')}
          >
            🐾 Pending Adoptions ({applications.length})
          </button>
          <button
            className={`btn btn-sm ${tab === 'visits' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('visits')}
          >
            📅 Meet &amp; Greet Visits ({visits.length})
          </button>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tab === 'adoptions' ? (
          applications.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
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
          )
        ) : visits.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-muted)' }}>No Meet &amp; Greet visits scheduled yet.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Visitor</th>
                  <th>Pet</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visits.map(v => (
                  <tr key={v.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{v.user_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{v.email}</div>
                    </td>
                    <td>{v.pet_name} ({v.pet_type})</td>
                    <td>{v.visit_date} • {v.visit_time}</td>
                    <td>
                      <span className={`status-badge ${badgeClass(v.status)}`}>{v.status}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {v.status === 'pending' && (
                          <button className="btn btn-primary btn-sm" onClick={() => handleVisitStatus(v, 'approved')}>
                            Approve
                          </button>
                        )}
                        {v.status !== 'completed' && v.status !== 'cancelled' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleVisitStatus(v, 'completed')}>
                            Complete
                          </button>
                        )}
                        {v.status !== 'cancelled' && v.status !== 'completed' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleVisitStatus(v, 'cancelled')}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
