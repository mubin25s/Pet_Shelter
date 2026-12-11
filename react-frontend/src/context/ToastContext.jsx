import React, { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';

const ToastContext =
  globalThis.__PAWS_TOAST_CONTEXT__ ||
  (globalThis.__PAWS_TOAST_CONTEXT__ = createContext({ showToast: () => {} }));

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, icon = '🐾', duration = 3200) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, icon }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {createPortal(
        <div className="warm-toast-stack" aria-live="polite">
          {toasts.map(t => (
            <div key={t.id} className="warm-toast scale-in">
              <span className="warm-toast-icon">{t.icon}</span>
              <span>{t.message}</span>
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
