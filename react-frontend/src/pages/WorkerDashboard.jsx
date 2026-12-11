import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import WarmModal from '../components/WarmModal';

const CATEGORIES = [
  'Food & Nutrition',
  'Feeding & Hydration',
  'Bedding & Habitat',
  'Walk, Safety & Recovery',
  'Litter, Waste & Hygiene',
  'Toys & Enrichment',
  'Grooming & Health',
  'Aquarium & Aquatic',
];

const EMPTY_PRODUCT = {
  id: null,
  name: '',
  category: CATEGORIES[0],
  pet_type: 'Dogs & Cats',
  price: '12.99',
  stock: '25',
  icon: '🛍️',
  image: '',
  description: '',
};

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState('inventory'); // 'inventory' | 'orders'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [warmModal, setWarmModal] = useState(null);

  const loadData = async () => {
    setLoading(true);
    const [prods, ords] = await Promise.all([
      apiCall('shop.php?action=list_products'),
      apiCall('shop.php?action=all_orders'),
    ]);
    setProducts(Array.isArray(prods) ? prods : []);
    setOrders(Array.isArray(ords) ? ords : []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && products.length > 0) {
      const target = products.find(p => String(p.id) === String(editId));
      if (target) {
        openEdit(target);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, products, setSearchParams]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      p => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const totalRevenue = useMemo(
    () => orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total_amount || 0), 0),
    [orders]
  );

  const openAdd = () => {
    setForm(EMPTY_PRODUCT);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      pet_type: p.pet_type || 'All Pets',
      price: String(p.price),
      stock: String(p.stock),
      icon: p.icon || '🛍️',
      image: p.image || '',
      description: p.description || '',
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (form.id) fd.append('id', form.id);
    fd.append('name', form.name);
    fd.append('category', form.category);
    fd.append('pet_type', form.pet_type);
    fd.append('price', form.price);
    fd.append('stock', form.stock);
    fd.append('icon', form.icon);
    fd.append('description', form.description);
    if (imageFile) fd.append('image', imageFile);
    else if (form.image) fd.append('image', form.image);

    const res = await apiCall('shop.php?action=save_product', 'POST', fd);
    if (res && res.success) {
      setShowForm(false);
      await loadData();
      setWarmModal({
        title: form.id ? 'Product Updated 🛍️' : 'Product Added 🎉',
        message: `${form.name} has been saved to the Pet Shop catalog.`,
        icon: '✅',
      });
    } else {
      setWarmModal({ title: 'Error', message: res?.error || 'Could not save product.', icon: '❌' });
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    await apiCall('shop.php?action=delete_product', 'POST', { id: deleteTarget.id });
    setDeleteTarget(null);
    await loadData();
    showToast('Product removed from Pet Shop.', '🗑️');
  };

  const handleOrderStatus = async (order, status) => {
    const res = await apiCall('shop.php?action=update_order_status', 'POST', {
      id: order.id,
      status,
    });
    if (res && res.success) {
      await loadData();
      showToast(`Order marked ${status} & customer notified!`, '📦');
    }
  };

  const badgeClass = (status) => {
    if (status === 'delivered') return 'badge-green';
    if (status === 'cancelled') return 'badge-red';
    if (status === 'shipped' || status === 'packed') return 'badge-blue';
    return 'badge-yellow';
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <h1 className="section-title" style={{ textAlign: 'left' }}>
          Pet Shop Worker Portal — {user?.name} 🛍️
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
          Manage Pet Shop inventory, stock levels, and customer accessory orders.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 10, marginBottom: 24 }}>
          <div className="dashboard-card">
            <h3>📦 Shop Products</h3>
            <div className="stat-num">{products.length}</div>
          </div>
          <div className="dashboard-card">
            <h3>🧾 Total Orders</h3>
            <div className="stat-num">{orders.length}</div>
          </div>
          <div className="dashboard-card">
            <h3>💵 Shop Revenue</h3>
            <div className="stat-num">${totalRevenue.toFixed(2)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn btn-sm ${tab === 'inventory' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTab('inventory')}
            >
              🛍️ Inventory ({products.length})
            </button>
            <button
              className={`btn btn-sm ${tab === 'orders' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTab('orders')}
            >
              📦 Customer Orders ({orders.length})
            </button>
          </div>

          {tab === 'inventory' && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 10, border: '1.5px solid #e0e0e0' }}
              />
              <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Product</button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tab === 'inventory' ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>For</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.icon} {p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.pet_type}</td>
                    <td style={{ fontWeight: 700 }}>${Number(p.price).toFixed(2)}</td>
                    <td>
                      <span className={`status-badge ${p.stock < 5 ? 'badge-red' : 'badge-green'}`}>
                        {p.stock} left
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : orders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-muted)' }}>No Pet Shop orders placed yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map(o => (
              <div key={o.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
                  <div>
                    <h3 style={{ color: 'var(--primary)' }}>
                      Order from {o.customer_name} — ${Number(o.total_amount).toFixed(2)}
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      📍 {o.shipping_address} {o.phone ? `• 📞 ${o.phone}` : ''} • 💳 {o.payment_method}
                    </p>
                  </div>
                  <span className={`status-badge ${badgeClass(o.status)}`}>{o.status}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {(o.items || []).map((item, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: '#faf7f2',
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: '0.85rem',
                        border: '1px solid #eee',
                      }}
                    >
                      {item.icon} {item.name} × {item.quantity}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['packed', 'shipped', 'delivered', 'cancelled'].map(st => (
                    <button
                      key={st}
                      type="button"
                      disabled={o.status === st}
                      className={`btn btn-sm ${st === 'cancelled' ? 'btn-danger' : 'btn-secondary'}`}
                      onClick={() => handleOrderStatus(o, st)}
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && createPortal(
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" style={{ maxWidth: 540, textAlign: 'left' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: 'var(--primary)', marginBottom: 16 }}>
              {form.id ? `Edit ${form.name}` : 'Add Pet Shop Product'}
            </h3>
            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>For Pet Type</label>
                  <input value={form.pet_type} onChange={e => setForm({ ...form, pet_type: e.target.value })} placeholder="Dogs, Cats, Birds..." />
                </div>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input type="number" step="0.01" min="0.5" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input type="number" min="0" required value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Icon Emoji</label>
                  <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} maxLength={4} />
                </div>
                <div className="form-group">
                  <label>Upload Product Photo</label>
                  <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Product</button>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Product?"
          message={`Remove ${deleteTarget.name} from the Pet Shop catalog?`}
          confirmText="Yes, Delete"
          onConfirm={handleDeleteProduct}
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
