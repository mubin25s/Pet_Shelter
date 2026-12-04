import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import WarmModal from '../components/WarmModal';
import ProductDetailsModal from '../components/ProductDetailsModal';

export default function PetShopPage() {
  const { loggedIn, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isShopStaff = loggedIn && (user?.role === 'worker' || user?.role === 'admin');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [petFilter, setPetFilter] = useState('All');

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('paws_shop_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [checkingOut, setCheckingOut] = useState(false);
  const [warmModal, setWarmModal] = useState(null);

  const loadProducts = async () => {
    setLoading(true);
    const data = await apiCall('shop.php?action=list_products');
    setProducts(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('paws_shop_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (user) {
      if (!shippingAddress && user.address) setShippingAddress(user.address);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user, shippingAddress, phone]);

  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
    return ['All', ...cats];
  }, [products]);

  const petTypes = useMemo(() => {
    const types = [...new Set(products.map(p => p.pet_type).filter(Boolean))];
    return ['All', ...types];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(p => {
      const mCat = selectedCategory === 'All' || p.category === selectedCategory;
      const mPet = petFilter === 'All' || p.pet_type === petFilter;
      const mSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      return mCat && mPet && mSearch;
    });
  }, [products, selectedCategory, petFilter, search]);

  const groupedProducts = useMemo(() => {
    const groups = new Map();
    for (const p of filteredProducts) {
      if (!groups.has(p.category)) groups.set(p.category, []);
      groups.get(p.category).push(p);
    }
    return Array.from(groups.entries());
  }, [filteredProducts]);

  const cartCount = useMemo(() => cart.reduce((s, item) => s + item.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((s, item) => s + item.price * item.quantity, 0),
    [cart]
  );

  const addToCart = (product, qty = 1) => {
    if (product.stock <= 0) {
      showToast(`${product.name} is currently out of stock.`, '⚠️');
      return;
    }
    const addAmount = Math.max(1, Number(qty) || 1);
    setCart(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i =>
          i.product_id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + addAmount) }
            : i
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          icon: product.icon,
          quantity: Math.min(product.stock, addAmount),
        },
      ];
    });
    showToast(`Added ${addAmount > 1 ? `${addAmount}× ` : ''}${product.name} to cart!`, '🛍️');
  };

  const updateQty = (productId, delta) => {
    setCart(prev =>
      prev
        .map(item =>
          item.product_id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!loggedIn) {
      setShowCart(false);
      setWarmModal({
        title: 'Sign In to Checkout 🔒',
        message: 'Please sign in to your Paws Shelter account to complete your Pet Shop order.',
        icon: '🛍️',
        redirect: '/login',
      });
      return;
    }
    setCheckingOut(true);
    const res = await apiCall('shop.php?action=checkout', 'POST', {
      items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      shipping_address: shippingAddress,
      phone,
      payment_method: paymentMethod,
    });
    setCheckingOut(false);

    if (res && res.success) {
      setCart([]);
      setShowCart(false);
      await loadProducts();
      setWarmModal({
        title: 'Order Placed! 🎉',
        message: `Your Pet Shop order ($${Number(res.order?.total_amount || cartTotal).toFixed(2)}) has been confirmed. Track it anytime in your Dashboard!`,
        icon: '📦',
      });
    } else {
      setWarmModal({
        title: 'Checkout Error',
        message: res?.error || 'Could not complete checkout.',
        icon: '❌',
      });
    }
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        {/* Header + Cart Trigger */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
          <div>
            <h1 className="section-title" style={{ textAlign: 'left', marginBottom: 4 }}>
              Paws Pet Shop 🛍️
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem' }}>
              Everything your adopted or family pet needs — organized by category.
            </p>
          </div>
          {isShopStaff ? (
            <button className="btn btn-primary" onClick={() => navigate('/worker')}>
              🛠️ Manage Shop Panel
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => setShowCart(true)}>
              🛒 View Cart ({cartCount}) • ${cartTotal.toFixed(2)}
            </button>
          )}
        </div>

        {/* Compact Single-Row Search & Filters */}
        <div
          className="card"
          style={{
            padding: 16,
            marginBottom: 22,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="shop-search">Search Accessories &amp; Supplies</label>
            <input
              id="shop-search"
              type="text"
              placeholder="Food, litter, e-collar, aquarium, toys..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="shop-category-filter">Category</label>
            <select
              id="shop-category-filter"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="shop-pet-filter">Pet Type</label>
            <select id="shop-pet-filter" value={petFilter} onChange={e => setPetFilter(e.target.value)}>
              {petTypes.map(t => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Pet Types' : t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : groupedProducts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🛍️</div>
            <h3>No products match your filter</h3>
            <button
              className="btn btn-primary btn-sm"
              style={{ marginTop: 12 }}
              onClick={() => {
                setSelectedCategory('All');
                setPetFilter('All');
                setSearch('');
              }}
            >
              Reset Shop Filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {groupedProducts.map(([categoryName, items]) => (
              <section key={categoryName}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 style={{ color: 'var(--primary)', fontSize: '1.4rem' }}>{categoryName}</h2>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {items.length} items
                  </span>
                </div>

                <div className="pet-grid" style={{ padding: 0 }}>
                  {items.map(product => (
                    <div
                      key={product.id}
                      className="pet-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedProduct(product)}
                    >
                      <div className="pet-card-image-wrapper" style={{ height: 175 }}>
                        <img
                          src={product.image || '/images/dog_1.webp'}
                          alt={product.name}
                          onError={e => { e.target.src = '/images/dog_1.webp'; }}
                        />
                        <span
                          className={`status-badge ${product.stock > 0 ? 'badge-green' : 'badge-red'}`}
                          style={{ position: 'absolute', top: 10, right: 10, background: product.stock > 0 ? '#28a745' : '#dc3545', color: '#fff' }}
                        >
                          {product.stock > 0 ? `${product.stock} left` : 'Out'}
                        </span>
                      </div>
                      <div className="pet-card-body">
                        <div className="pet-card-header">
                          <span className="pet-card-name" style={{ fontSize: '1.1rem' }}>{product.name}</span>
                        </div>
                        <p className="pet-card-type">
                          {product.icon || '🛍️'} {product.pet_type}
                        </p>
                        <p className="pet-card-desc">{product.description}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
                          <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>
                            ${Number(product.price).toFixed(2)}
                          </strong>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProduct(product);
                              }}
                            >
                              Details
                            </button>
                            {isShopStaff ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/worker?edit=${product.id}`);
                                }}
                              >
                                Edit 🛠️
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={product.stock <= 0}
                                className="btn btn-primary btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToCart(product, 1);
                                }}
                              >
                                Add +
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Cart & Checkout Modal (Portaled, no browser popups) */}
      {showCart && createPortal(
        <div className="modal-overlay" onClick={() => setShowCart(false)}>
          <div
            className="modal-content"
            style={{ maxWidth: 560, textAlign: 'left', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <button className="close-modal" onClick={() => setShowCart(false)} aria-label="Close cart">
              ×
            </button>
            <h2 style={{ color: 'var(--primary)', marginBottom: 14 }}>🛒 Your Pet Shop Cart</h2>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                <p style={{ marginBottom: 14 }}>Your cart is empty.</p>
                <button className="btn btn-primary btn-sm" onClick={() => setShowCart(false)}>
                  Browse Pet Supplies
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                  {cart.map(item => (
                    <div
                      key={item.product_id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 12,
                        background: '#faf7f2',
                        border: '1px solid #f0e6d8',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                          {item.icon} {item.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          ${Number(item.price).toFixed(2)} each
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateQty(item.product_id, -1)}>
                          −
                        </button>
                        <strong>{item.quantity}</strong>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateQty(item.product_id, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, marginBottom: 16 }}>
                  <span>Total:</span>
                  <span style={{ color: 'var(--primary)' }}>${cartTotal.toFixed(2)}</span>
                </div>

                <form onSubmit={handleCheckout}>
                  <div className="form-group">
                    <label>Delivery Address</label>
                    <input
                      required
                      value={shippingAddress}
                      onChange={e => setShippingAddress(e.target.value)}
                      placeholder="House, Road, Area, City..."
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+880..."
                      />
                    </div>
                    <div className="form-group">
                      <label>Payment Method</label>
                      <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                        <option value="Card">Credit / Debit Card</option>
                        <option value="bKash">bKash</option>
                        <option value="Nagad">Nagad</option>
                        <option value="Cash on Delivery">Cash on Delivery</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={checkingOut}>
                    {checkingOut ? 'Placing Order...' : `Place Order ($${cartTotal.toFixed(2)})`}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>,
        document.body
      )}

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {warmModal && (
        <WarmModal
          title={warmModal.title}
          message={warmModal.message}
          icon={warmModal.icon}
          onClose={() => {
            const dest = warmModal.redirect;
            setWarmModal(null);
            if (dest) navigate(dest);
          }}
        />
      )}
    </div>
  );
}
