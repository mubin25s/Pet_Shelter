import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PetCard, { PetCardSkeleton, getPetImageUrl } from '../components/PetCard';
import PetDetailsModal from '../components/PetDetailsModal';
import ConfirmModal from '../components/ConfirmModal';
import WarmModal from '../components/WarmModal';

export default function AdoptPage() {
  const { loggedIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [pets, setPets] = useState([]);
  const [adoptedPets, setAdoptedPets] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [healthFilter, setHealthFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [sizeFilter, setSizeFilter] = useState('All');
  const [onlyKids, setOnlyKids] = useState(false);
  const [onlyPets, setOnlyPets] = useState(false);
  const [onlyFavs, setOnlyFavs] = useState(false);

  const [selectedPet, setSelectedPet] = useState(null);
  const [adoptedPromptPet, setAdoptedPromptPet] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  const loadPets = async () => {
    setLoading(true);
    const [avail, adopted, favRes] = await Promise.all([
      apiCall('pets.php'),
      apiCall('pets.php?adopted=1'),
      loggedIn ? apiCall('misc.php?type=favorites') : Promise.resolve(null),
    ]);
    setPets(Array.isArray(avail) ? avail : []);
    setAdoptedPets(Array.isArray(adopted) ? adopted : []);
    if (favRes && Array.isArray(favRes.favorites)) {
      setFavoriteIds(favRes.favorites);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPets();
  }, [loggedIn]);

  const handleToggleFavorite = async (pet) => {
    if (!loggedIn) {
      setWarmModal({
        title: 'Sign In to Save Favorites ❤️',
        message: 'Log in to your Paws Shelter account to save your favorite companions.',
        icon: '🐾',
      });
      return;
    }
    const res = await apiCall('misc.php?type=favorites', 'POST', { pet_id: pet.id });
    if (res && res.success) {
      setFavoriteIds(res.favorites || []);
      showToast(
        res.favorited ? `Saved ${pet.name} to favorites!` : `Removed ${pet.name} from favorites.`,
        res.favorited ? '❤️' : '🤍'
      );
    }
  };

  const types = useMemo(() => {
    const unique = [...new Set(pets.map(p => p.type).filter(Boolean))];
    return ['All', ...unique];
  }, [pets]);

  const filteredPets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pets.filter(p => {
      const matchesType = typeFilter === 'All' || p.type === typeFilter;
      const matchesHealth = healthFilter === 'All' || p.health_status === healthFilter;
      const matchesGender = genderFilter === 'All' || (p.gender || 'Unknown') === genderFilter;
      const matchesSize = sizeFilter === 'All' || (p.size || 'Medium') === sizeFilter;
      const matchesKids = !onlyKids || Boolean(p.good_with_kids);
      const matchesPets = !onlyPets || Boolean(p.good_with_pets);
      const matchesFavs = !onlyFavs || favoriteIds.includes(p.id);
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.type?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      return (
        matchesType &&
        matchesHealth &&
        matchesGender &&
        matchesSize &&
        matchesKids &&
        matchesPets &&
        matchesFavs &&
        matchesSearch
      );
    });
  }, [pets, search, typeFilter, healthFilter, genderFilter, sizeFilter, onlyKids, onlyPets, onlyFavs, favoriteIds]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setHealthFilter('All');
    setGenderFilter('All');
    setSizeFilter('All');
    setOnlyKids(false);
    setOnlyPets(false);
    setOnlyFavs(false);
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title">Find Your New Best Friend 🐾</h1>
        <p className="section-subtitle">
          Meet the adorable companions waiting for a loving home at Paws Shelter.
        </p>

        {/* Search & Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 22 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 12,
              marginBottom: 12,
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="pet-search">Search Pets</label>
              <input
                id="pet-search"
                type="text"
                placeholder="Name, breed, traits..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="type-filter">Animal Type</label>
              <select id="type-filter" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                {types.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="gender-filter">Gender</label>
              <select id="gender-filter" value={genderFilter} onChange={e => setGenderFilter(e.target.value)}>
                <option value="All">Any Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="size-filter">Size</label>
              <select id="size-filter" value={sizeFilter} onChange={e => setSizeFilter(e.target.value)}>
                <option value="All">Any Size</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="health-filter">Health Status</label>
              <select id="health-filter" value={healthFilter} onChange={e => setHealthFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="green">Healthy</option>
                <option value="yellow">Needs Help</option>
                <option value="red">Critical Care</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${onlyKids ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setOnlyKids(v => !v)}
            >
              👶 Good with Kids
            </button>
            <button
              type="button"
              className={`btn btn-sm ${onlyPets ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setOnlyPets(v => !v)}
            >
              🐕 Good with Other Pets
            </button>
            {loggedIn && (
              <button
                type="button"
                className={`btn btn-sm ${onlyFavs ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setOnlyFavs(v => !v)}
              >
                ❤️ Saved Favorites ({favoriteIds.length})
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="pet-grid">
            {[1, 2, 3, 4, 5, 6].map(n => <PetCardSkeleton key={n} />)}
          </div>
        ) : filteredPets.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🐶</div>
            <h3 style={{ marginBottom: 8 }}>No pets match your filters</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Try clearing your search or selecting another category.
            </p>
            <button className="btn btn-primary btn-sm" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="pet-grid">
            {filteredPets.map(pet => (
              <PetCard
                key={pet.id}
                pet={pet}
                isFavorite={favoriteIds.includes(pet.id)}
                onToggleFavorite={handleToggleFavorite}
                onViewDetails={setSelectedPet}
              />
            ))}
          </div>
        )}

        {/* Happy Tails (Adopted Showcase) */}
        {adoptedPets.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <h2 className="section-title">Happy Tails — Recently Adopted 🏡</h2>
            <p className="section-subtitle">
              Companions who found their forever families through Paws Shelter.
            </p>
            <div className="featured-pets" style={{ marginBottom: 10 }}>
              {adoptedPets.slice(0, 4).map(pet => (
                <div key={pet.id} className="featured-card">
                  <img
                    src={getPetImageUrl(pet.image)}
                    alt={pet.name}
                    onError={e => { e.target.src = '/images/dog_1.webp'; }}
                  />
                  <h3>{pet.name}</h3>
                  <span className="status-badge badge-green" style={{ marginBottom: 8 }}>Adopted ❤️</span>
                  <p>{pet.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedPet && (
        <PetDetailsModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onAdoptionSuccess={(pet) => {
            setSelectedPet(null);
            setAdoptedPromptPet(pet);
          }}
          onVisitSuccess={(pet, date, time) => {
            setSelectedPet(null);
            setWarmModal({
              title: 'Meet & Greet Requested! 📅',
              message: `Your visit to meet ${pet.name} on ${date} at ${time} has been sent to our shelter team.`,
              icon: '🤝',
            });
          }}
        />
      )}

      {adoptedPromptPet && (
        <ConfirmModal
          title={`Adopted ${adoptedPromptPet.name}? Buy Accessories! 🛍️`}
          message={`Your adoption application for ${adoptedPromptPet.name} is submitted! Do you want to buy some accessories (food, bowl, bed, collar, litter, toys) in our Pet Shop?`}
          confirmText="Yes, Visit Pet Shop 🛍️"
          cancelText="No, Thanks"
          onConfirm={() => {
            setAdoptedPromptPet(null);
            navigate('/petshop');
          }}
          onCancel={() => setAdoptedPromptPet(null)}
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
