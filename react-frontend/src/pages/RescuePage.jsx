import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import WarmModal from '../components/WarmModal';

export default function RescuePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reporterName, setReporterName] = useState(user?.name || '');
  const [reporterAddress, setReporterAddress] = useState('');
  const [location, setLocation] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('Dog');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [warmModal, setWarmModal] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setImageFile(file || null);
    setPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const fd = new FormData();
    fd.append('reporter_name', reporterName);
    fd.append('reporter_address', reporterAddress);
    fd.append('location', location);
    fd.append('name', name || 'Stray Friend');
    fd.append('type', type);
    fd.append('description', description);
    fd.append('condition_desc', condition);
    if (imageFile) fd.append('image', imageFile);

    const res = await apiCall('misc.php?type=rescue&action=report', 'POST', fd);
    setSubmitting(false);

    if (res && res.success) {
      setWarmModal({
        title: 'Warm Thank You! 💖',
        message: 'Your rescue report has been sent to our volunteers and admins. Thank you for helping save a life!',
        icon: '🚑',
        redirect: '/',
      });
    } else {
      setWarmModal({
        title: 'Error',
        message: res?.error || 'Could not submit rescue report.',
        icon: '❌',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title">Report an Animal Rescue 🚑</h1>
        <p className="section-subtitle">
          Found an injured, lost, or stray animal? Let our rescue team respond immediately.
        </p>

        <div className="auth-container" style={{ maxWidth: 740, marginTop: 10 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label>Your Name</label>
                <input required value={reporterName} onChange={e => setReporterName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Your Contact Address / Phone</label>
                <input
                  required
                  value={reporterAddress}
                  onChange={e => setReporterAddress(e.target.value)}
                  placeholder="Address or phone for follow-up"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Rescue Location (Be as specific as possible)</label>
              <input
                required
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Street landmark, area, city..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label>Temporary Name (Optional)</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Patches"
                />
              </div>
              <div className="form-group">
                <label>Animal Type</label>
                <input required value={type} onChange={e => setType(e.target.value)} placeholder="Dog, Cat, Bird..." />
              </div>
            </div>

            <div className="form-group">
              <label>Upload Photo</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {preview && (
                <img
                  src={preview}
                  alt="Rescue preview"
                  style={{ marginTop: 12, maxHeight: 180, borderRadius: 12, objectFit: 'cover' }}
                />
              )}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe the animal and surroundings..."
              />
            </div>

            <div className="form-group">
              <label>Observed Condition / Urgency</label>
              <textarea
                rows={2}
                required
                value={condition}
                onChange={e => setCondition(e.target.value)}
                placeholder="Any visible injuries, limping, dehydration, or behavior..."
              />
            </div>

            <button type="submit" className="btn btn-danger btn-full btn-lg" disabled={submitting}>
              {submitting ? 'Sending Alert...' : 'Submit Rescue Alert 🚑'}
            </button>
          </form>
        </div>
      </div>

      {warmModal && (
        <WarmModal
          title={warmModal.title}
          message={warmModal.message}
          icon={warmModal.icon}
          onClose={() => {
            const dest = warmModal.redirect;
            setWarmModal(null);
            if (dest) navigate(dest);
          }}
        />
      )}
    </div>
  );
}
