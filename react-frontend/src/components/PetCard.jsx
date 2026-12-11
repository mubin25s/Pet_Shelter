import React from 'react';
import StatusBadge from './StatusBadge';
import '../styles/cards.css';

export function getPetImageUrl(image) {
  if (!image) return '/images/dog_1.webp';
  if (image.startsWith('http') || image.startsWith('data:') || image.startsWith('/')) return image;
  if (image.startsWith('images/')) return '/' + image;
  if (image.startsWith('../')) return image;
  return '/backend/' + image;
}

export default function PetCard({ pet, onViewDetails, isFavorite = false, onToggleFavorite }) {
  const imgUrl = getPetImageUrl(pet.image);

  return (
    <div className="pet-card fade-in">
      <div className="pet-card-image-wrapper">
        <img
          src={imgUrl}
          alt={pet.name}
          onError={e => { e.target.src = '/images/dog_1.webp'; }}
        />
        {onToggleFavorite && (
          <button
            type="button"
            className={`pet-fav-btn ${isFavorite ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(pet);
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            {isFavorite ? '❤️' : '🤍'}
          </button>
        )}
      </div>
      <div className="pet-card-body">
        <div className="pet-card-header">
          <span className="pet-card-name">{pet.name}</span>
          <StatusBadge status={pet.health_status} />
        </div>
        <p className="pet-card-type">
          🐾 {pet.type}
          {pet.gender && pet.gender !== 'Unknown' ? ` • ${pet.gender}` : ''}
          {pet.size ? ` • ${pet.size}` : ''}
        </p>
        <p className="pet-card-desc">{pet.description || 'No description available.'}</p>
        <button
          className="btn btn-primary btn-full"
          onClick={() => onViewDetails(pet)}
        >
          View Details
        </button>
      </div>
    </div>
  );
}

export function PetCardSkeleton() {
  return (
    <div className="pet-skeleton">
      <div className="pet-skeleton-img skeleton" />
      <div className="pet-skeleton-body">
        <div className="skeleton" style={{ height: 20, width: '60%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 14, width: '40%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 14, width: '90%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 14, width: '75%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 40, borderRadius: 20, marginTop: 4 }} />
      </div>
    </div>
  );
}
