import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
  const { user } = useAuth();
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiCall('adoptions.php?action=list_mine').then(res => {
      setAdoptions(Array.isArray(res) ? res : []);
      setLoading(false);
    });
  }, []);

  const badgeClass = (status) => {
    if (status === 'approved') return 'badge-green';
    if (status === 'rejected') return 'badge-red';
    return 'badge-yellow';
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left' }}>
          Welcome Back, {user?.name}! 🐾
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Manage your adoption applications, donate, or help rescue animals in need.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 10, marginBottom: 45 }}>
          <div className="dashboard-card">
            <h3>🐶 Adopt a Friend</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Browse our vaccinated pets waiting for a forever home.
            </p>
            <Link to="/adopt" className="btn btn-primary btn-sm">Browse Pets</Link>
          </div>
          <div className="dashboard-card">
            <h3>🏡 Give for Adoption</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Need to rehome a pet? List their profile with our shelter.
            </p>
            <Link to="/give-pet" className="btn btn-primary btn-sm">Start Process</Link>
          </div>
          <div className="dashboard-card">
            <h3>🚑 Report Rescue</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Spotted an injured or stray animal? Alert our rescue team.
            </p>
            <Link to="/rescue" className="btn btn-primary btn-sm">Report Now</Link>
          </div>
          <div className="dashboard-card">
            <h3>💖 Donate</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Support food, medicine, and shelter care for rescued pets.
            </p>
            <Link to="/donate" className="btn btn-primary btn-sm">Donate Funds</Link>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 18, color: 'var(--primary)' }}>📋 My Adoption Applications</h2>
          {loading ? (
            <div className="loading-center">
              <div className="spinner" />
            </div>
          ) : adoptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: 14 }}>You haven&rsquo;t submitted any adoption applications yet.</p>
              <Link to="/adopt" className="btn btn-primary btn-sm">Explore Adoptable Pets</Link>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Pet</th>
                    <th>Type</th>
                    <th>Submitted</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {adoptions.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 700 }}>{a.pet_name}</td>
                      <td>{a.pet_type}</td>
                      <td>{new Date(a.submission_date).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge ${badgeClass(a.adoption_status)}`}>
                          {a.adoption_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
