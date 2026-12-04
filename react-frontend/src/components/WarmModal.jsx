import React from 'react';
import { createPortal } from 'react-dom';
import '../styles/modals.css';

export default function WarmModal({ title, message, icon = '🐾', onClose }) {
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <span className="modal-icon">{icon}</span>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-msg">{message}</p>
        <button onClick={onClose} className="btn btn-primary btn-full">Okay!</button>
      </div>
    </div>,
    document.body
  );
}
