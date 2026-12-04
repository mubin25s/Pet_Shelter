import React from 'react';
import { createPortal } from 'react-dom';
import '../styles/modals.css';

export default function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Yes',
  cancelText = 'Cancel',
}) {
  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content confirm-modal" onClick={e => e.stopPropagation()}>
        <h3 style={{ marginBottom: 10, fontSize: '1.4rem' }}>{title}</h3>
        <p style={{ color: '#666', marginBottom: 0 }}>{message}</p>
        <div className="confirm-actions">
          <button onClick={onConfirm} className="btn btn-primary">{confirmText}</button>
          <button
            onClick={onCancel}
            className="btn btn-ghost"
            style={{ background: '#eee', border: 'none', color: '#555' }}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
