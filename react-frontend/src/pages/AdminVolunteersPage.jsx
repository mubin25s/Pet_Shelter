import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import ConfirmModal from '../components/ConfirmModal';
import WarmModal from '../components/WarmModal';

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Not Specified');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  const loadVolunteers = async () => {
    const data = await apiCall('misc.php?type=public_volunteers');
    setVolunteers(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    loadVolunteers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await apiCall('misc.php?type=create_volunteer', 'POST', {
      name,
      email,
      password,
      age: Number(age) || 22,
      gender,
    });
    if (res && res.success) {
      setName('');
      setEmail('');
      setPassword('');
      setAge('');
      await loadVolunteers();
      setWarmModal({ title: 'Volunteer Added! 🤝', message: `${name} has joined the team.`, icon: '🎉' });
    } else {
      setWarmModal({ title: 'Error', message: res?.error || 'Could not add volunteer.', icon: '❌' });
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    await apiCall('misc.php?type=remove_volunteer', 'POST', { id: removeTarget.id });
    setRemoveTarget(null);
    await loadVolunteers();
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to="/admin" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Admin Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 24 }}>Manage Volunteer Team 👥</h1>

        <div className="card" style={{ marginBottom: 30 }}>
          <h2 style={{ color: 'var(--primary)', marginBottom: 16 }}>➕ Register New Volunteer</h2>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div className="form-group">
                <label>Full Name</label>
                <input required value={name} onChange={e => setName(e.target.value)} placeholder="Volunteer Name" />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="volunteer@paws.com" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Initial password" />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input type="number" min="16" max="99" value={age} onChange={e => setAge(e.target.value)} placeholder="24" />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select value={gender} onChange={e => setGender(e.target.value)}>
                  <option value="Not Specified">Not Specified</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Add Volunteer</button>
          </form>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map(v => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 700 }}>{v.name}</td>
                  <td>{v.email}</td>
                  <td>{v.age || '-'}</td>
                  <td>{v.gender || '-'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setRemoveTarget(v)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {removeTarget && (
        <ConfirmModal
          title="Remove Volunteer?"
          message={`Remove ${removeTarget.name} from the shelter volunteer roster?`}
          confirmText="Yes, Remove"
          onConfirm={handleRemove}
          onCancel={() => setRemoveTarget(null)}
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
