import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import WarmModal from '../components/WarmModal';
import { getPetImageUrl } from '../components/PetCard';

const EMPTY_FORM = {
  id: null,
  name: '',
  type: 'Dog',
  age: '',
  gender: 'Male',
  size: 'Medium',
  neutered: true,
  good_with_kids: true,
  good_with_pets: true,
  health_status: 'green',
  vaccine_status: 'Fully Vaccinated',
  status: 'available',
  food_habit: '',
  history: '',
  description: '',
};

export default function AdminPetsPage() {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  const backPath = user?.role === 'volunteer' ? '/volunteer' : '/admin';

  const loadPets = async () => {
    setLoading(true);
    const data = await apiCall('pets.php?all=1');
    setPets(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadPets();
  }, []);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setImageFile(null);
    setGalleryFiles([]);
    setShowForm(true);
  };

  const openEdit = (pet) => {
    setForm({
      id: pet.id,
      name: pet.name || '',
      type: pet.type || 'Dog',
      age: pet.age || '',
      gender: pet.gender || 'Unknown',
      size: pet.size || 'Medium',
      neutered: pet.neutered ?? true,
      good_with_kids: pet.good_with_kids ?? true,
      good_with_pets: pet.good_with_pets ?? true,
      health_status: pet.health_status || 'green',
      vaccine_status: pet.vaccine_status || 'Fully Vaccinated',
      status: pet.status || 'available',
      food_habit: pet.food_habit || '',
      history: pet.history || '',
      description: pet.description || '',
    });
    setImageFile(null);
    setGalleryFiles([]);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (form.id) {
      fd.append('id', form.id);
      fd.append('action', 'update');
    }
    fd.append('name', form.name);
    fd.append('type', form.type);
    fd.append('age', form.age);
    fd.append('gender', form.gender);
    fd.append('size', form.size);
    fd.append('neutered', String(form.neutered));
    fd.append('good_with_kids', String(form.good_with_kids));
    fd.append('good_with_pets', String(form.good_with_pets));
    fd.append('health_status', form.health_status);
    fd.append('vaccine_status', form.vaccine_status);
    fd.append('status', form.status);
    fd.append('food_habit', form.food_habit);
    fd.append('history', form.history);
    fd.append('description', form.description);
    if (imageFile) fd.append('image', imageFile);
    for (const file of galleryFiles) {
      fd.append('gallery', file);
    }

    const res = await apiCall('pets.php', 'POST', fd);
    if (res && res.success) {
      setShowForm(false);
      await loadPets();
      setWarmModal({
        title: form.id ? 'Pet Updated 🐾' : 'Pet Added 🎉',
        message: `${form.name}'s profile has been saved.`,
        icon: '✅',
      });
    } else {
      setWarmModal({ title: 'Error', message: res?.error || 'Failed to save pet.', icon: '❌' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await apiCall(`pets.php?id=${deleteTarget.id}`, 'DELETE');
    setDeleteTarget(null);
    await loadPets();
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div>
            <Link to={backPath} style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
              ← Back to Dashboard
            </Link>
            <h1 style={{ marginTop: 6 }}>Manage Pets Catalog 🐶</h1>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add New Pet</button>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Details</th>
                  <th>Health</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pets.map(pet => (
                  <tr key={pet.id}>
                    <td>
                      <img
                        src={getPetImageUrl(pet.image)}
                        alt={pet.name}
                        onError={e => { e.target.src = '/images/dog_1.webp'; }}
                        style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover' }}
                      />
                    </td>
                    <td style={{ fontWeight: 700 }}>{pet.name}</td>
                    <td>{pet.type} • {pet.gender || 'Unknown'} • {pet.size || 'Medium'}</td>
                    <td><StatusBadge status={pet.health_status} /></td>
                    <td>
                      <span className={`status-badge ${pet.status === 'available' ? 'badge-blue' : 'badge-green'}`}>
                        {pet.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(pet)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(pet)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            className="modal-content"
            style={{ maxWidth: 640, textAlign: 'left', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ color: 'var(--primary)', marginBottom: 18 }}>
              {form.id ? `Edit ${form.name}` : 'Add New Pet'}
            </h3>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <input required value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="e.g. 2 years" />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Size</label>
                  <select value={form.size} onChange={e => setForm({ ...form, size: e.target.value })}>
                    <option value="Small">Small</option>
                    <option value="Medium">Medium</option>
                    <option value="Large">Large</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Health Status</label>
                  <select value={form.health_status} onChange={e => setForm({ ...form, health_status: e.target.value })}>
                    <option value="green">Healthy</option>
                    <option value="yellow">Needs Help</option>
                    <option value="red">Critical</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Vaccination</label>
                  <select value={form.vaccine_status} onChange={e => setForm({ ...form, vaccine_status: e.target.value })}>
                    <option value="Fully Vaccinated">Fully Vaccinated</option>
                    <option value="Partially Vaccinated">Partially Vaccinated</option>
                    <option value="Not Vaccinated">Not Vaccinated</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Availability</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="available">Available</option>
                    <option value="adopted">Adopted</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 14, fontSize: '0.9rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.neutered} onChange={e => setForm({ ...form, neutered: e.target.checked })} />
                  Spayed / Neutered
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.good_with_kids} onChange={e => setForm({ ...form, good_with_kids: e.target.checked })} />
                  Good with Kids
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.good_with_pets} onChange={e => setForm({ ...form, good_with_pets: e.target.checked })} />
                  Good with Other Pets
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Primary Photo {form.id ? '(Optional)' : ''}</label>
                  <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
                </div>
                <div className="form-group">
                  <label>Extra Gallery Photos (Up to 4)</label>
                  <input type="file" accept="image/*" multiple onChange={e => setGalleryFiles(Array.from(e.target.files || []).slice(0, 4))} />
                </div>
              </div>

              <div className="form-group">
                <label>Food Habits</label>
                <input value={form.food_habit} onChange={e => setForm({ ...form, food_habit: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Pet</button>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Pet?"
          message={`Are you sure you want to permanently remove ${deleteTarget.name} from the shelter catalog?`}
          confirmText="Yes, Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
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
