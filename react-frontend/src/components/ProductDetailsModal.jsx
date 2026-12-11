import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/modals.css';

export default function ProductDetailsModal({ product, onClose, onAddToCart }) {
  const { loggedIn, user } = useAuth();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const isShopStaff = loggedIn && (user?.role === 'worker' || user?.role === 'admin');
  const maxQty = Math.max(1, Number(product.stock) || 1);
  const imgSrc = product.image || '/images/dog_1.webp';

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content pet-details-modal" onClick={e => e.stopPropagation()}>
        <button className="close-modal" onClick={onClose} aria-label="Close product details">
          ×
        </button>

        <div className="pet-details-grid">
          <div className="pet-details-image">
            <img
              src={imgSrc}
              alt={product.name}
              onError={e => { e.target.src = '/images/dog_1.webp'; }}
            />
          </div>

          <div className="pet-details-content">
            <div className="pet-details-header">
              <div>
                <h2>{product.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
                  {product.icon || '🛍️'} {product.category}
                </p>
              </div>
              <span className={`status-badge ${product.stock > 0 ? 'badge-green' : 'badge-red'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="pet-details-info">
              <p>
                <strong>Suitable For:</strong>
                <span>{product.pet_type || 'All Pets'}</span>
              </p>
              <p>
                <strong>Price:</strong>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                  ${Number(product.price).toFixed(2)}
                </span>
              </p>
              <p style={{ alignItems: 'flex-start' }}>
                <strong>Details:</strong>
                <span>{product.description || 'Quality pet care product from Paws Pet Shop.'}</span>
              </p>
            </div>

            {isShopStaff ? (
              <div style={{ marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={() => {
                    onClose();
                    navigate(`/worker?edit=${product.id}`);
                  }}
                >
                  Edit Product in Shop Panel 🛠️
                </button>
              </div>
            ) : product.stock > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <strong style={{ fontSize: '0.9rem' }}>Quantity:</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <strong style={{ minWidth: 24, textAlign: 'center' }}>{qty}</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setQty(q => Math.min(maxQty, q + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                >
                  Add {qty} to Cart — ${(Number(product.price) * qty).toFixed(2)} 🛒
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-ghost btn-full" disabled>
                Currently Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
