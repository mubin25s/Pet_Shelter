import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useToast } from '../context/ToastContext';
import WarmModal from '../components/WarmModal';

export default function AdminFundsPage() {
  const { showToast } = useToast();
  const [funds, setFunds] = useState({
    balance: 0,
    total_donations: 0,
    total_expenses: 0,
    donations: [],
    expenses: [],
  });
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [search, setSearch] = useState('');
  const [warmModal, setWarmModal] = useState(null);

  const loadFunds = async () => {
    const res = await apiCall('misc.php?type=donation');
    if (res && typeof res.balance !== 'undefined') setFunds(res);
  };

  useEffect(() => {
    loadFunds();
  }, []);

  const handleRecordExpense = async (e) => {
    e.preventDefault();
    const res = await apiCall('misc.php?type=expense', 'POST', {
      description: desc,
      amount: Number(amount),
    });
    if (res && res.success) {
      setDesc('');
      setAmount('');
      await loadFunds();
      setWarmModal({ title: 'Expense Recorded', message: 'Direct shelter expense added to ledger.', icon: '💰' });
    }
  };

  const handleExpenseAction = async (id, status) => {
    await apiCall('misc.php?type=expense_action', 'POST', { id, status });
    await loadFunds();
    showToast(`Expense ${status}.`, status === 'approved' ? '✅' : '📋');
  };

  const filteredDonations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return funds.donations;
    return funds.donations.filter(
      d =>
        d.donor_name?.toLowerCase().includes(q) ||
        d.payment_method?.toLowerCase().includes(q)
    );
  }, [funds.donations, search]);

  const exportCsv = () => {
    const header = 'Donor,Method,Amount,Date\n';
    const rows = filteredDonations
      .map(d => `"${d.donor_name}","${d.payment_method}",${d.amount},"${new Date(d.donation_date).toISOString()}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paws-shelter-donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Donation ledger exported to CSV!', '📄');
  };

  const pendingRequests = funds.expenses.filter(e => e.status === 'pending');

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <Link to="/admin" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Admin Dashboard
        </Link>
        <h1 style={{ marginTop: 6, marginBottom: 20 }}>Shelter Funds &amp; Financial Audit 💰</h1>

        <div className="dashboard-grid" style={{ marginTop: 10, marginBottom: 24 }}>
          <div className="dashboard-card">
            <h3>Total Donations</h3>
            <div className="stat-num">${Number(funds.total_donations).toFixed(2)}</div>
          </div>
          <div className="dashboard-card">
            <h3>Approved Expenses</h3>
            <div className="stat-num">${Number(funds.total_expenses).toFixed(2)}</div>
          </div>
          <div className="dashboard-card">
            <h3>Net Balance</h3>
            <div className="stat-num">${Number(funds.balance).toFixed(2)}</div>
          </div>
        </div>

        {pendingRequests.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ color: 'var(--primary)', marginBottom: 14 }}>⏳ Pending Volunteer Expense Requests</h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Volunteer</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingRequests.map(exp => (
                    <tr key={exp.id}>
                      <td style={{ fontWeight: 600 }}>{exp.requester_name}</td>
                      <td>{exp.description}</td>
                      <td style={{ fontWeight: 700 }}>${Number(exp.amount).toFixed(2)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleExpenseAction(exp.id, 'approved')}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleExpenseAction(exp.id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ color: 'var(--primary)', marginBottom: 14 }}>➕ Record Direct Expense</h2>
          <form
            onSubmit={handleRecordExpense}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Expense Description</label>
              <input required value={desc} onChange={e => setDesc(e.target.value)} placeholder="Food bulk order, medicines..." />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Amount ($)</label>
              <input type="number" step="0.01" min="1" required value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">Record</button>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <h2 style={{ color: 'var(--primary)' }}>💖 Donation Ledger</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search donor or method..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 10, border: '1.5px solid #e0e0e0' }}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={exportCsv}>
                📄 Export CSV
              </button>
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredDonations.map(d => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 600 }}>{d.donor_name}</td>
                    <td>{d.payment_method}</td>
                    <td style={{ fontWeight: 700, color: '#27ae60' }}>+${Number(d.amount).toFixed(2)}</td>
                    <td>{new Date(d.donation_date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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
