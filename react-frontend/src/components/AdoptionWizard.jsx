import React, { useState } from 'react';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import '../styles/cards.css';

export default function AdoptionWizard({ pet, onSuccess, onCancel }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState('');
  const [otherPets, setOtherPets] = useState('');
  const [financialStatus, setFinancialStatus] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nextStep = () => {
    setError('');
    if (step === 2 && !experience.trim()) {
      setError('Please share your experience with pets to continue.');
      return;
    }
    setStep(s => Math.min(3, s + 1));
  };

  const prevStep = () => {
    setError('');
    setStep(s => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!financialStatus.trim()) {
      setError('Please describe your financial readiness for pet care.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the shelter care commitment.');
      return;
    }

    setSubmitting(true);
    const res = await apiCall('adoptions.php?action=submit', 'POST', {
      pet_id: pet.id,
      experience: experience.trim(),
      other_pets: otherPets.trim() || 'None',
      financial_status: financialStatus.trim(),
    });
    setSubmitting(false);

    if (res && res.success) {
      onSuccess();
    } else {
      setError(res?.error || 'Could not submit application. Please try again.');
    }
  };

  return (
    <form className="adopt-form-container" onSubmit={handleSubmit}>
      <div className="wizard-progress">
        {[1, 2, 3].map(n => (
          <span
            key={n}
            className={`progress-dot ${step === n ? 'active' : step > n ? 'done' : ''}`}
          />
        ))}
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="wizard-container">
        <div className={`wizard-step ${step === 1 ? 'active' : step > 1 ? 'prev' : ''}`}>
          <h3>Step 1: Applicant Summary</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            You are applying to adopt <strong>{pet.name}</strong> ({pet.type}).
          </p>
          <div style={{ background: '#fff', padding: 14, borderRadius: 12, border: '1px solid #eee', fontSize: '0.9rem' }}>
            <p style={{ marginBottom: 6 }}><strong>Applicant:</strong> {user?.name}</p>
            <p style={{ marginBottom: 6 }}><strong>Email:</strong> {user?.email}</p>
            <p style={{ marginBottom: 0 }}><strong>Pet Health:</strong> {pet.health_status?.toUpperCase()}</p>
          </div>
          <div className="wizard-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
              Back
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={nextStep}>
              Continue →
            </button>
          </div>
        </div>

        <div className={`wizard-step ${step === 2 ? 'active' : step > 2 ? 'prev' : ''}`}>
          <h3>Step 2: Pet Care History</h3>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label>Previous Experience with Pets</label>
            <textarea
              rows={2}
              value={experience}
              onChange={e => setExperience(e.target.value)}
              placeholder="Have you cared for a pet before? Tell us briefly..."
            />
          </div>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label>Other Pets at Home</label>
            <input
              type="text"
              value={otherPets}
              onChange={e => setOtherPets(e.target.value)}
              placeholder="e.g., 1 cat, or None"
            />
          </div>
          <div className="wizard-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={prevStep}>
              ← Back
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={nextStep}>
              Next →
            </button>
          </div>
        </div>

        <div className={`wizard-step ${step === 3 ? 'active' : ''}`}>
          <h3>Step 3: Care &amp; Commitment</h3>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label>Financial Readiness</label>
            <textarea
              rows={2}
              value={financialStatus}
              onChange={e => setFinancialStatus(e.target.value)}
              placeholder="Confirm ability to cover food, vaccinations, and vet visits..."
            />
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              style={{ marginTop: 4 }}
            />
            <span>I promise to provide a safe, loving, and permanent home for {pet.name}.</span>
          </label>
          <div className="wizard-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={prevStep}>
              ← Back
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Application 🐾'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
