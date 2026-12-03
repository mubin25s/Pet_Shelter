import React, { useEffect, useState, useMemo } from 'react';
import { apiCall } from '../api/api';
import PetCard, { PetCardSkeleton } from '../components/PetCard';
import PetDetailsModal from '../components/PetDetailsModal';
import WarmModal from '../components/WarmModal';

export default function AdoptPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [healthFilter, setHealthFilter] = useState('All');
  const [selectedPet, setSelectedPet] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  const loadPets = async () => {
    setLoading(true);
    const data = await apiCall('pets.php');
    setPets(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadPets();
  }, []);

  const types = useMemo(() => {
    const unique = [...new Set(pets.map(p => p.type).filter(Boolean))];
    return ['All', ...unique];
  }, [pets]);

  const filteredPets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pets.filter(p => {
      const matchesType = typeFilter === 'All' || p.type === typeFilter;
      const matchesHealth = healthFilter === 'All' || p.health_status === healthFilter;
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.type?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      return matchesType && matchesHealth && matchesSearch;
    });
  }, [pets, search, typeFilter, healthFilter]);

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title">Find Your New Best Friend 🐾</h1>
        <p className="section-subtitle">
          Meet the adorable companions waiting for a loving home at Paws Shelter.
        </p>

        {/* Search & Filters */}
        <div
          className="card"
          style={{
            padding: 20,
            marginBottom: 30,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 14,
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="pet-search">Search Pets</label>
            <input
              id="pet-search"
              type="text"
              placeholder="Search by name, breed, or traits..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="type-filter">Animal Type</label>
            <select
              id="type-filter"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
            >
              {types.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="health-filter">Health Status</label>
            <select
              id="health-filter"
              value={healthFilter}
              onChange={e => setHealthFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="green">Healthy</option>
              <option value="yellow">Needs Help</option>
              <option value="red">Critical Care</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="pet-grid">
            {[1, 2, 3, 4, 5, 6].map(n => <PetCardSkeleton key={n} />)}
          </div>
        ) : filteredPets.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 50 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🐶</div>
            <h3 style={{ marginBottom: 8 }}>No pets match your filters</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Try clearing your search or selecting another category.
            </p>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSearch('');
                setTypeFilter('All');
                setHealthFilter('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="pet-grid">
            {filteredPets.map(pet => (
              <PetCard
                key={pet.id}
                pet={pet}
                onViewDetails={setSelectedPet}
              />
            ))}
          </div>
        )}
      </div>

      {selectedPet && (
        <PetDetailsModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onAdoptionSuccess={(pet) => {
            setSelectedPet(null);
            setWarmModal({
              title: 'Application Submitted! 🎉',
              message: `Thank you for applying to adopt ${pet.name}! Our shelter team will review your application and update your dashboard soon.`,
              icon: '🐾',
            });
          }}
        />
      )}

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
