import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';
import AdoptionWizard from './AdoptionWizard';
import { getPetImageUrl } from './PetCard';
import '../styles/modals.css';

export default function PetDetailsModal({ pet, onClose, onAdoptionSuccess }) {
  const { user, loggedIn } = useAuth();
  const navigate = useNavigate();
  const [showWizard, setShowWizard] = useState(false);

  if (!pet) return null;

  const isStaff = loggedIn && (user?.role === 'admin' || user?.role === 'volunteer');
  const imgUrl = getPetImageUrl(pet.image);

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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content pet-details-modal" onClick={e => e.stopPropagation()}>
        <button className="close-modal" onClick={onClose} aria-label="Close modal">
          ×
        </button>
        <div className="pet-details-grid">
          <div className="pet-details-image">
            <img
              src={imgUrl}
              alt={pet.name}
              onError={e => { e.target.src = '/images/dog_1.webp'; }}
            />
          </div>

          <div className="pet-details-content">
            <div className="pet-details-header">
              <div>
                <h2>{pet.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
                  🐾 {pet.type} {pet.age ? `• ${pet.age}` : ''}
                </p>
              </div>
              <StatusBadge status={pet.health_status} />
            </div>

            {showWizard ? (
              <AdoptionWizard
                pet={pet}
                onCancel={() => setShowWizard(false)}
                onSuccess={() => {
                  setShowWizard(false);
                  if (onAdoptionSuccess) onAdoptionSuccess(pet);
                }}
              />
            ) : (
              <>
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

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
                        Login to Adopt 🔒
                      </button>
                      <button className="btn btn-secondary btn-full" onClick={handleAskAboutPet}>
                        Ask About {pet.name} 💬
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn btn-primary btn-full"
                        onClick={() => setShowWizard(true)}
                      >
                        Adopt {pet.name} 🐾
                      </button>
                      <button className="btn btn-secondary btn-full" onClick={handleAskAboutPet}>
                        Get More Info 💬
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
