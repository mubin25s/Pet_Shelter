import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import WarmModal from '../components/WarmModal';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    contact_email: '',
    contact_phone: '',
    shelter_location: '',
    founder_name: '',
    about_text: '',
  });
  const [saving, setSaving] = useState(false);
  const [warmModal, setWarmModal] = useState(null);

  useEffect(() => {
    apiCall('settings.php').then(data => {
      if (data && !data.error) {
        setForm({
          contact_email: data.contact_email || '',
          contact_phone: data.contact_phone || '',
          shelter_location: data.shelter_location || '',
          founder_name: data.founder_name || '',
          about_text: data.about_text || '',
        });
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await apiCall('settings.php', 'POST', form);
    setSaving(false);
    if (res && res.success) {
      setWarmModal({
        title: 'Settings Saved ⚙️',
        message: 'Public shelter information and contact details have been updated.',
        icon: '✅',
      });
    } else {
      setWarmModal({
        title: 'Save Failed',
        message: res?.error || 'Could not update settings.',
        icon: '❌',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to="/admin" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Admin Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 24 }}>Site &amp; Shelter Settings ⚙️</h1>

        <div className="auth-container" style={{ maxWidth: 720, marginTop: 10 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Founder Name</label>
              <input
                required
                value={form.founder_name}
                onChange={e => setForm({ ...form, founder_name: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label>Contact Email</label>
                <input
                  type="email"
                  required
                  value={form.contact_email}
                  onChange={e => setForm({ ...form, contact_email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  required
                  value={form.contact_phone}
                  onChange={e => setForm({ ...form, contact_phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Shelter Location</label>
              <input
                required
                value={form.shelter_location}
                onChange={e => setForm({ ...form, shelter_location: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>About Us Story</label>
              <textarea
                rows={6}
                required
                value={form.about_text}
                onChange={e => setForm({ ...form, about_text: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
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
