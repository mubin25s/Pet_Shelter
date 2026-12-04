import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PetCard from '../components/PetCard';
import PetDetailsModal from '../components/PetDetailsModal';
import ConfirmModal from '../components/ConfirmModal';
import WarmModal from '../components/WarmModal';

export default function UserDashboard() {
  const { user, refreshSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('adoptions'); // 'adoptions' | 'favorites' | 'visits' | 'rescues' | 'orders' | 'profile'
  const [adoptions, setAdoptions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [visits, setVisits] = useState([]);
  const [rescues, setRescues] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState(null);
  const [adoptedPromptPet, setAdoptedPromptPet] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  // Profile & password state
  const [profName, setProfName] = useState(user?.name || '');
  const [profPhone, setProfPhone] = useState(user?.phone || '');
  const [profAddress, setProfAddress] = useState(user?.address || '');
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const loadAll = async () => {
    setLoading(true);
    const [ad, fav, vis, resq, ord] = await Promise.all([
      apiCall('adoptions.php?action=list_mine'),
      apiCall('misc.php?type=favorites'),
      apiCall('misc.php?type=visits'),
      apiCall('misc.php?type=my_rescues'),
      apiCall('shop.php?action=my_orders'),
    ]);
    setAdoptions(Array.isArray(ad) ? ad : []);
    setFavorites(Array.isArray(fav?.pets) ? fav.pets : []);
    setVisits(Array.isArray(vis) ? vis : []);
    setRescues(Array.isArray(resq) ? resq : []);
    setOrders(Array.isArray(ord) ? ord : []);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (user) {
      setProfName(user.name || '');
      setProfPhone(user.phone || '');
      setProfAddress(user.address || '');
    }
  }, [user]);

  const badgeClass = (status) => {
    if (status === 'approved' || status === 'rescued' || status === 'completed') return 'badge-green';
    if (status === 'rejected' || status === 'cancelled') return 'badge-red';
    if (status === 'in_progress') return 'badge-blue';
    return 'badge-yellow';
  };

  const handleUnfavorite = async (pet) => {
    const res = await apiCall('misc.php?type=favorites', 'POST', { pet_id: pet.id });
    if (res && res.success) {
      setFavorites(prev => prev.filter(p => p.id !== pet.id));
      showToast(`Removed ${pet.name} from favorites.`, '🤍');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await apiCall('auth.php?action=update_profile', 'POST', {
      name: profName,
      phone: profPhone,
      address: profAddress,
    });
    if (res && res.success) {
      await refreshSession();
      setWarmModal({ title: 'Profile Saved! ✨', message: 'Your contact details have been updated.', icon: '✅' });
    } else {
      setWarmModal({ title: 'Update Failed', message: res?.error || 'Could not update profile.', icon: '❌' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const res = await apiCall('auth.php?action=change_password', 'POST', {
      currentPassword: curPass,
      newPassword: newPass,
    });
    if (res && res.success) {
      setCurPass('');
      setNewPass('');
      setWarmModal({ title: 'Password Changed 🔐', message: 'Your account password has been updated.', icon: '✅' });
    } else {
      setWarmModal({ title: 'Error', message: res?.error || 'Could not change password.', icon: '❌' });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left' }}>
          Welcome Back, {user?.name}! 🐾
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
          Manage your adoptions, saved favorites, shelter visits, rescue reports, and profile.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 10, marginBottom: 24 }}>
          <div className="dashboard-card">
            <h3>🐶 Adopt a Friend</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Browse vaccinated pets waiting for a forever home.
            </p>
            <Link to="/adopt" className="btn btn-primary btn-sm">Browse Pets</Link>
          </div>
          <div className="dashboard-card">
            <h3>🏡 Give for Adoption</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Need to rehome a pet? List their profile with our shelter.
            </p>
            <Link to="/give-pet" className="btn btn-primary btn-sm">Start Process</Link>
          </div>
          <div className="dashboard-card">
            <h3>🚑 Report Rescue</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Spotted an injured or stray animal? Alert our rescue team.
            </p>
            <Link to="/rescue" className="btn btn-primary btn-sm">Report Now</Link>
          </div>
          <div className="dashboard-card">
            <h3>💖 Donate</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Support food, medicine, and shelter care for rescued pets.
            </p>
            <Link to="/donate" className="btn btn-primary btn-sm">Donate Funds</Link>
          </div>
        </div>

        {/* Dashboard Section Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          <button
            className={`btn btn-sm ${activeTab === 'adoptions' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('adoptions')}
          >
            📋 Adoptions ({adoptions.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'favorites' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('favorites')}
          >
            ❤️ Favorites ({favorites.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'visits' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('visits')}
          >
            📅 Meet &amp; Greets ({visits.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'rescues' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('rescues')}
          >
            🚑 My Rescues ({rescues.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'orders' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('orders')}
          >
            🛍️ Shop Orders ({orders.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'profile' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 Profile &amp; Security
          </button>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <>
            {activeTab === 'adoptions' && (
              <div className="card">
                <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>📋 My Adoption Applications</h2>
                {adoptions.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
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
            )}

            {activeTab === 'favorites' && (
              <div className="card">
                <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>❤️ Saved Favorite Pets</h2>
                {favorites.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    <p style={{ marginBottom: 14 }}>No favorite pets saved yet. Tap the heart icon on any pet in the catalog!</p>
                    <Link to="/adopt" className="btn btn-primary btn-sm">Browse Pets</Link>
                  </div>
                ) : (
                  <div className="pet-grid">
                    {favorites.map(pet => (
                      <PetCard
                        key={pet.id}
                        pet={pet}
                        isFavorite
                        onToggleFavorite={handleUnfavorite}
                        onViewDetails={setSelectedPet}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'visits' && (
              <div className="card">
                <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>📅 My Meet &amp; Greet Visits</h2>
                {visits.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    <p style={{ marginBottom: 14 }}>No shelter visits booked yet. Open any pet&rsquo;s details to schedule one!</p>
                    <Link to="/adopt" className="btn btn-primary btn-sm">Find a Pet to Meet</Link>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Pet</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visits.map(v => (
                          <tr key={v.id}>
                            <td style={{ fontWeight: 700 }}>{v.pet_name} ({v.pet_type})</td>
                            <td>{v.visit_date}</td>
                            <td>{v.visit_time}</td>
                            <td>
                              <span className={`status-badge ${badgeClass(v.status)}`}>{v.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'rescues' && (
              <div className="card">
                <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>🚑 My Reported Rescues</h2>
                {rescues.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    <p style={{ marginBottom: 14 }}>You haven&rsquo;t reported any rescue alerts yet.</p>
                    <Link to="/rescue" className="btn btn-primary btn-sm">Report a Rescue</Link>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Animal</th>
                          <th>Location</th>
                          <th>Reported</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rescues.map(r => (
                          <tr key={r.id}>
                            <td style={{ fontWeight: 700 }}>{r.name} ({r.type})</td>
                            <td>{r.location}</td>
                            <td>{new Date(r.report_date).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-badge ${badgeClass(r.status)}`}>
                                {r.status.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="card">
                <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>🛍️ My Pet Shop Orders</h2>
                {orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    <p style={{ marginBottom: 14 }}>No Pet Shop orders placed yet.</p>
                    <Link to="/petshop" className="btn btn-primary btn-sm">Visit Pet Shop</Link>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map(o => (
                          <tr key={o.id}>
                            <td>
                              {(o.items || []).map(i => `${i.icon || ''} ${i.name} ×${i.quantity}`).join(', ')}
                            </td>
                            <td style={{ fontWeight: 700 }}>${Number(o.total_amount).toFixed(2)}</td>
                            <td>{new Date(o.created_at).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-badge ${badgeClass(o.status)}`}>{o.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="dashboard-grid" style={{ marginTop: 0 }}>
                <div className="card">
                  <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>👤 Profile Details</h2>
                  <form onSubmit={handleSaveProfile}>
                    <div className="form-group">
                      <label>Full Name</label>
                      <input required value={profName} onChange={e => setProfName(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input value={profPhone} onChange={e => setProfPhone(e.target.value)} placeholder="+880..." />
                    </div>
                    <div className="form-group">
                      <label>Address</label>
                      <input value={profAddress} onChange={e => setProfAddress(e.target.value)} placeholder="City, Area..." />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full">Save Profile</button>
                  </form>
                </div>

                <div className="card">
                  <h2 style={{ marginBottom: 16, color: 'var(--primary)' }}>🔐 Change Password</h2>
                  <form onSubmit={handleChangePassword}>
                    <div className="form-group">
                      <label>Current Password</label>
                      <input type="password" required value={curPass} onChange={e => setCurPass(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input type="password" required minLength={6} value={newPass} onChange={e => setNewPass(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-secondary btn-full">Update Password</button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {selectedPet && (
        <PetDetailsModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onAdoptionSuccess={(pet) => {
            setSelectedPet(null);
            loadAll();
            setAdoptedPromptPet(pet);
          }}
          onVisitSuccess={(pet, date, time) => {
            setSelectedPet(null);
            loadAll();
            setWarmModal({
              title: 'Meet & Greet Booked! 📅',
              message: `Requested visit with ${pet.name} on ${date} at ${time}.`,
              icon: '🤝',
            });
          }}
        />
      )}

      {adoptedPromptPet && (
        <ConfirmModal
          title={`Buy Accessories for ${adoptedPromptPet.name}? 🛍️`}
          message={`Your adoption application for ${adoptedPromptPet.name} is submitted! Do you want to visit the Pet Shop for food, bowls, beds, collars, or toys?`}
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
