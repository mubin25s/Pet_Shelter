import React from 'react';

function getStatusStyle(status) {
  if (status === 'yellow') return { bg: '#ffc107', text: '#333', label: 'Needs Help' };
  if (status === 'red') return { bg: '#dc3545', text: 'white', label: 'Critical' };
  return { bg: '#28a745', text: 'white', label: 'Healthy' };
}

export default function StatusBadge({ status, solid = true }) {
  const s = getStatusStyle(status);

  if (solid) {
    return (
      <span
        className="status-badge"
        style={{ background: s.bg, color: s.text }}
      >
        {s.label}
      </span>
    );
  }

  const classMap = { green: 'badge-green', yellow: 'badge-yellow', red: 'badge-red' };
  return (
    <span className={`status-badge ${classMap[status] || 'badge-green'}`}>
      {s.label}
    </span>
  );
}

export { getStatusStyle };
