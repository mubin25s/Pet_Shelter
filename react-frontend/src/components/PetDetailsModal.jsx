import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiCall } from '../api/api';
import StatusBadge from './StatusBadge';
import AdoptionWizard from './AdoptionWizard';
import { getPetImageUrl } from './PetCard';
import '../styles/modals.css';

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'];

export default function PetDetailsModal({ pet, onClose, onAdoptionSuccess, onVisitSuccess }) {
  const { user, loggedIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('details'); // 'details' | 'adopt' | 'visit'
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState(TIME_SLOTS[0]);
  const [visitNotes, setVisitNotes] = useState('');
  const [visitBusy, setVisitBusy] = useState(false);
  const [visitError, setVisitError] = useState('');

  const galleryImages = useMemo(() => {
    if (!pet) return [];
    const list = Array.isArray(pet.gallery) && pet.gallery.length > 0 ? pet.gallery : [pet.image];
    return [...new Set(list.filter(Boolean).map(getPetImageUrl))];
  }, [pet]);

  const [activePhoto, setActivePhoto] = useState(0);

  if (!pet) return null;

  const isStaff = loggedIn && (user?.role === 'admin' || user?.role === 'volunteer');
  const currentImg = galleryImages[activePhoto] || getPetImageUrl(pet.image);

  const handleAskAboutPet = () => {
    if (!loggedIn) {
      onClose();
      navigate('/login');
      return;
    }
    window.dispatchEvent(
      new CustomEvent('paws:open-chat', {
        detail: {
          prefill: `Hi! I'd like to ask more about ${pet.name} (${pet.type}).`,
        },
      })
    );
    onClose();
  };

  const handleBookVisit = async (e) => {
    e.preventDefault();
    setVisitError('');
    if (!visitDate) {
      setVisitError('Please select a visit date.');
      return;
    }
    setVisitBusy(true);
    const res = await apiCall('misc.php?type=visits&action=book', 'POST', {
      pet_id: pet.id,
      visit_date: visitDate,
      visit_time: visitTime,
      notes: visitNotes.trim(),
    });
    setVisitBusy(false);

    if (res && res.success) {
      showToast(`Meet & Greet requested for ${pet.name}!`, '📅');
      if (onVisitSuccess) onVisitSuccess(pet, visitDate, visitTime);
      else onClose();
    } else {
      setVisitError(res?.error || 'Could not schedule visit.');
    }
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content pet-details-modal" onClick={e => e.stopPropagation()}>
        <button className="close-modal" onClick={onClose} aria-label="Close modal">
          ×
        </button>
        <div className="pet-details-grid">
          <div className="pet-details-image" style={{ display: 'flex', flexDirection: 'column' }}>
            <img
              src={currentImg}
              alt={pet.name}
              style={{ flex: 1 }}
              onError={e => { e.target.src = '/images/dog_1.webp'; }}
            />
            {galleryImages.length > 1 && (
              <div className="pet-gallery-strip">
                {galleryImages.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${pet.name} ${idx + 1}`}
                    className={`pet-gallery-thumb ${activePhoto === idx ? 'active' : ''}`}
                    onClick={() => setActivePhoto(idx)}
                    onError={e => { e.target.src = '/images/dog_1.webp'; }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="pet-details-content">
            <div className="pet-details-header">
              <div>
                <h2>{pet.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
                  🐾 {pet.type}
                  {pet.age ? ` • ${pet.age}` : ''}
                  {pet.gender && pet.gender !== 'Unknown' ? ` • ${pet.gender}` : ''}
                  {pet.size ? ` • ${pet.size}` : ''}
                </p>
              </div>
              <StatusBadge status={pet.health_status} />
            </div>

            {mode === 'adopt' ? (
              <AdoptionWizard
                pet={pet}
                onCancel={() => setMode('details')}
                onSuccess={() => {
                  setMode('details');
                  if (onAdoptionSuccess) onAdoptionSuccess(pet);
                }}
              />
            ) : mode === 'visit' ? (
              <form className="adopt-form-container" onSubmit={handleBookVisit}>
                <h3 style={{ color: 'var(--primary)', marginBottom: 12 }}>📅 Schedule Meet &amp; Greet</h3>
                {visitError && <div className="error-msg">{visitError}</div>}
                <div className="form-group">
                  <label>Preferred Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={visitDate}
                    onChange={e => setVisitDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Time Slot</label>
                  <select value={visitTime} onChange={e => setVisitTime(e.target.value)}>
                    {TIME_SLOTS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Notes (Optional)</label>
                  <input
                    type="text"
                    value={visitNotes}
                    onChange={e => setVisitNotes(e.target.value)}
                    placeholder="Coming with family or any questions..."
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('details')}>
                    ← Back
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }} disabled={visitBusy}>
                    {visitBusy ? 'Booking...' : 'Confirm Visit Request'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                  <span className={`status-badge ${pet.neutered ? 'badge-green' : 'badge-yellow'}`}>
                    {pet.neutered ? '✓ Spayed/Neutered' : 'Not Neutered'}
                  </span>
                  {pet.good_with_kids && <span className="status-badge badge-blue">👶 Kid-Friendly</span>}
                  {pet.good_with_pets && <span className="status-badge badge-blue">🐕 Pet-Friendly</span>}
                </div>

                <div className="pet-details-info">
                  <p>
                    <strong>Vaccination:</strong>
                    <span>{pet.vaccine_status || 'Unknown'}</span>
                  </p>
                  {pet.food_habit && (
                    <p>
                      <strong>Food Habits:</strong>
                      <span>{pet.food_habit}</span>
                    </p>
                  )}
                  {pet.history && (
                    <p>
                      <strong>History:</strong>
                      <span>{pet.history}</span>
                    </p>
                  )}
                  <p style={{ alignItems: 'flex-start' }}>
                    <strong>About:</strong>
                    <span>{pet.description || 'A lovely companion looking for a warm home.'}</span>
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {isStaff ? (
                    <button
                      className="btn btn-primary btn-full"
                      onClick={() => {
                        onClose();
                        navigate('/admin/pets');
                      }}
                    >
                      Manage in Staff Panel 🛠️
                    </button>
                  ) : !loggedIn ? (
                    <>
                      <button
                        className="btn btn-primary btn-full"
                        onClick={() => {
                          onClose();
                          navigate('/login');
                        }}
                      >
                        Login to Adopt or Book Visit 🔒
                      </button>
                      <button className="btn btn-secondary btn-full" onClick={handleAskAboutPet}>
                        Ask About {pet.name} 💬
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn btn-primary btn-full"
                        onClick={() => setMode('adopt')}
                      >
                        Adopt {pet.name} 🐾
                      </button>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setMode('visit')}>
                          📅 Meet &amp; Greet
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={handleAskAboutPet}>
                          💬 Ask Staff
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
