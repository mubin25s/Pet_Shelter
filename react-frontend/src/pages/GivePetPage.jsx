import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import WarmModal from '../components/WarmModal';

export default function GivePetPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState('Dog');
  const [age, setAge] = useState('');
  const [description, setDescription] = useState('');
  const [history, setHistory] = useState('');
  const [foodHabit, setFoodHabit] = useState('');
  const [healthStatus, setHealthStatus] = useState('green');
  const [vaccineStatus, setVaccineStatus] = useState('Fully Vaccinated');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [warmModal, setWarmModal] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setImageFile(file || null);
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const fd = new FormData();
    fd.append('name', name);
    fd.append('type', type);
    fd.append('age', age || 'Unknown');
    fd.append('description', description);
    fd.append('history', history);
    fd.append('food_habit', foodHabit);
    fd.append('health_status', healthStatus);
    fd.append('vaccine_status', vaccineStatus);
    if (imageFile) fd.append('image', imageFile);

    const res = await apiCall('pets.php', 'POST', fd);
    setSubmitting(false);

    if (res && res.success) {
      setWarmModal({
        title: 'Thank You! 💖',
        message: `${name}'s profile has been listed in our adoption catalog. We will help find them a loving new home!`,
        icon: '🏡',
        redirect: '/adopt',
      });
    } else {
      setWarmModal({
        title: 'Submission Failed',
        message: res?.error || 'Could not submit pet profile.',
        icon: '❌',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title">Give a Pet for Adoption 🏡</h1>
        <p className="section-subtitle">
          Share your pet&rsquo;s story and care routine so we can match them with the right loving family.
        </p>

        <div className="auth-container" style={{ maxWidth: 740, marginTop: 10 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label>Pet Name</label>
                <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Max" />
              </div>
              <div className="form-group">
                <label>Animal Type</label>
                <input required value={type} onChange={e => setType(e.target.value)} placeholder="Dog, Cat, Rabbit..." />
              </div>
              <div className="form-group">
                <label>Approximate Age</label>
                <input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 2 years" />
              </div>
            </div>

            <div className="form-group">
              <label>Upload Pet Photo</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  style={{ marginTop: 12, maxHeight: 180, borderRadius: 12, objectFit: 'cover' }}
                />
              )}
            </div>

            <div className="form-group">
              <label>Personality &amp; Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Tell us about your pet's personality, favorite toys, and habits..."
              />
            </div>

            <div className="form-group">
              <label>Background / Rehoming History</label>
              <textarea
                rows={2}
                required
                value={history}
                onChange={e => setHistory(e.target.value)}
                placeholder="Why are you rehoming your pet?"
              />
            </div>

            <div className="form-group">
              <label>Food Habits</label>
              <input
                required
                value={foodHabit}
                onChange={e => setFoodHabit(e.target.value)}
                placeholder="What do they eat and how often?"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label>Health Status</label>
                <select value={healthStatus} onChange={e => setHealthStatus(e.target.value)}>
                  <option value="green">Healthy (Green)</option>
                  <option value="yellow">Needs Help / Minor Issues (Yellow)</option>
                  <option value="red">Critical / Special Care (Red)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Vaccination Status</label>
                <select value={vaccineStatus} onChange={e => setVaccineStatus(e.target.value)}>
                  <option value="Fully Vaccinated">Fully Vaccinated</option>
                  <option value="Partially Vaccinated">Partially Vaccinated</option>
                  <option value="Not Vaccinated">Not Vaccinated</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={submitting}>
              {submitting ? 'Submitting Profile...' : 'Submit Pet Profile 🐾'}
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
