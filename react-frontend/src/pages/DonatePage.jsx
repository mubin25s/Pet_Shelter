import React, { useEffect, useState } from 'react';
import { apiCall } from '../api/api';
import WarmModal from '../components/WarmModal';

const PRESET_AMOUNTS = [10, 25, 50, 100];

export default function DonatePage() {
  const [amount, setAmount] = useState('25');
  const [savedMethods, setSavedMethods] = useState([]);
  const [shelterStats, setShelterStats] = useState(null);

  const [activeModal, setActiveModal] = useState(null); // 'select' | 'paypal' | 'card' | 'wallet' | 'save-prompt'
  const [pendingPayment, setPendingPayment] = useState(null);

  // Payment form inputs
  const [paypalEmail, setPaypalEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletProvider, setWalletProvider] = useState('bKash');
  const [walletAccount, setWalletAccount] = useState('');
  const [walletPhone, setWalletPhone] = useState('');

  const [warmModal, setWarmModal] = useState(null);

  const loadData = async () => {
    const [methods, stats] = await Promise.all([
      apiCall('misc.php?type=payment_methods'),
      apiCall('misc.php?type=donation'),
    ]);
    if (Array.isArray(methods)) setSavedMethods(methods);
    if (stats && typeof stats.balance !== 'undefined') setShelterStats(stats);
  };

  useEffect(() => {
    loadData();
  }, []);

  const numericAmount = Number(amount);

  const startCheckout = (e) => {
    e.preventDefault();
    if (!numericAmount || numericAmount <= 0) {
      setWarmModal({ title: 'Invalid Amount', message: 'Please enter a donation amount greater than $0.', icon: '⚠️' });
      return;
    }
    setActiveModal('select');
  };

  const completeDonation = async (methodLabel, saveObj = null) => {
    const res = await apiCall('misc.php?type=donation', 'POST', {
      amount: numericAmount,
      payment_method: methodLabel,
    });

    if (saveObj) {
      await apiCall('misc.php?type=payment_methods', 'POST', saveObj);
    }

    setActiveModal(null);
    setPendingPayment(null);

    if (res && res.success) {
      await loadData();
      setWarmModal({
        title: 'Thank You for Your Generosity! 💖',
        message: `Your donation of $${numericAmount.toFixed(2)} via ${methodLabel} helps feed, vaccinate, and shelter animals in need.`,
        icon: '🐾',
      });
    } else {
      setWarmModal({
        title: 'Donation Failed',
        message: res?.error || 'Could not process your donation.',
        icon: '❌',
      });
    }
  };

  const handlePayMethodSubmit = (e, type, provider, displayInfo) => {
    e.preventDefault();
    setPendingPayment({ type, provider, display_info: displayInfo, label: provider });
    setActiveModal('save-prompt');
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title">Support Paws Shelter 💖</h1>
        <p className="section-subtitle">
          100% of your contribution goes directly toward pet food, vaccinations, and rescue care.
        </p>

        {shelterStats && (
          <div className="dashboard-grid" style={{ marginTop: 10, marginBottom: 35 }}>
            <div className="dashboard-card">
              <h3>Total Raised</h3>
              <div className="stat-num">${Number(shelterStats.total_donations).toFixed(2)}</div>
            </div>
            <div className="dashboard-card">
              <h3>Care Expenses</h3>
              <div className="stat-num">${Number(shelterStats.total_expenses).toFixed(2)}</div>
            </div>
            <div className="dashboard-card">
              <h3>Current Shelter Fund</h3>
              <div className="stat-num">${Number(shelterStats.balance).toFixed(2)}</div>
            </div>
          </div>
        )}

        <div className="auth-container" style={{ maxWidth: 560, marginTop: 10 }}>
          <h2>Make a Donation</h2>

          <form onSubmit={startCheckout}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
              {PRESET_AMOUNTS.map(val => (
                <button
                  key={val}
                  type="button"
                  className={Number(amount) === val ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                  onClick={() => setAmount(String(val))}
                >
                  ${val}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label htmlFor="donate-amount">Custom Amount (USD)</label>
              <input
                id="donate-amount"
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Enter amount..."
              />
            </div>

            {savedMethods.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                  Saved Payment Methods (1-Click Donate)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {savedMethods.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      className="btn btn-secondary btn-full"
                      style={{ justifyContent: 'space-between' }}
                      onClick={() => completeDonation(`${m.provider} (${m.display_info})`)}
                    >
                      <span>💳 {m.provider} — {m.display_info}</span>
                      <span>Donate ${numericAmount > 0 ? numericAmount.toFixed(2) : '0.00'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-full btn-lg">
              Choose Payment Method →
            </button>
          </form>
        </div>
      </div>

      {/* Payment Method Selection Modal */}
      {activeModal === 'select' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: 'var(--primary)', marginBottom: 6 }}>Select Payment Method</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Donating <strong>${numericAmount.toFixed(2)}</strong>
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveModal('paypal')}>
                🅿️ PayPal
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveModal('card')}>
                💳 Credit / Debit
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setWalletProvider('bKash'); setActiveModal('wallet'); }}
              >
                📱 bKash
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setWalletProvider('Nagad'); setActiveModal('wallet'); }}
              >
                📲 Nagad
              </button>
            </div>
            <button type="button" className="btn btn-ghost btn-full" onClick={() => setActiveModal(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* PayPal Modal */}
      {activeModal === 'paypal' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" style={{ maxWidth: 440, textAlign: 'left' }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: 8 }}>🅿️</div>
            <h3 style={{ textAlign: 'center', marginBottom: 18 }}>Pay with PayPal</h3>
            <form onSubmit={e => handlePayMethodSubmit(e, 'paypal', 'PayPal', paypalEmail || 'paypal@user.com')}>
              <div className="form-group">
                <label>PayPal Email</label>
                <input
                  type="email"
                  required
                  value={paypalEmail}
                  onChange={e => setPaypalEmail(e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" required placeholder="••••••••" />
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                Pay ${numericAmount.toFixed(2)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Card Modal */}
      {activeModal === 'card' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" style={{ maxWidth: 460, textAlign: 'left' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ textAlign: 'center', marginBottom: 18 }}>💳 Pay with Card</h3>
            <form
              onSubmit={e => {
                const digits = cardNumber.replace(/\D/g, '').slice(-4) || '4242';
                handlePayMethodSubmit(e, 'card', 'Card', `•••• •••• •••• ${digits}`);
              }}
            >
              <div className="form-group">
                <label>Card Number</label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  value={cardNumber}
                  onChange={e => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Expiry</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={cardExpiry}
                    onChange={e => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                  />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={cardCvv}
                    onChange={e => setCardCvv(e.target.value)}
                    placeholder="123"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                Pay ${numericAmount.toFixed(2)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Digital Wallet Modal */}
      {activeModal === 'wallet' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" style={{ maxWidth: 450, textAlign: 'left' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ textAlign: 'center', marginBottom: 18 }}>📱 Pay with {walletProvider}</h3>
            <form
              onSubmit={e =>
                handlePayMethodSubmit(
                  e,
                  'wallet',
                  walletProvider,
                  walletPhone || walletAccount || 'Linked Wallet'
                )
              }
            >
              <div className="form-group">
                <label>Linked Account / Reference</label>
                <input
                  type="text"
                  required
                  value={walletAccount}
                  onChange={e => setWalletAccount(e.target.value)}
                  placeholder="Account ID"
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  required
                  value={walletPhone}
                  onChange={e => setWalletPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                Confirm ${numericAmount.toFixed(2)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Save Payment Method Prompt */}
      {activeModal === 'save-prompt' && pendingPayment && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <span className="modal-icon">💳</span>
            <h3 style={{ color: 'var(--primary)', marginBottom: 10 }}>Save Payment Method?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
              Save <strong>{pendingPayment.provider} ({pendingPayment.display_info})</strong> for faster donations next time?
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => completeDonation(pendingPayment.label, pendingPayment)}
              >
                Yes, Save It
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ flex: 1 }}
                onClick={() => completeDonation(pendingPayment.label, null)}
              >
                No, Thanks
              </button>
            </div>
          </div>
        </div>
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
