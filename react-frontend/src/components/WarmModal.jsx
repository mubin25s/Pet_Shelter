import React from 'react';
import '../styles/modals.css';

export default function WarmModal({ title, message, icon = '🐾', onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <span className="modal-icon">{icon}</span>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-msg">{message}</p>
        <button onClick={onClose} className="btn btn-primary btn-full">Okay!</button>
      </div>
    </div>
  );
}
