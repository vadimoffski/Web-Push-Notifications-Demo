import React, { useEffect, useState } from 'react';

const listeners = new Set();
let nextId = 1;

export const toast = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  show(type, message) {
    const id = nextId++;
    listeners.forEach((fn) => fn({ id, type, message }));
  },
  success(message) {
    this.show('success', message);
  },
  error(message) {
    this.show('error', message);
  },
  info(message) {
    this.show('info', message);
  },
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = toast.subscribe((t) => {
      setToasts((prev) => [...prev, t]);

      setTimeout(() => dismiss(t.id), 4000);
    });
    return unsubscribe;
  }, []);

  const dismiss = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const colors = {
    success: '#2e7d32',
    error: '#c62828',
    info: '#1565c0',
  };

  return (
    <div style={{
      position: 'fixed',
      right: 16,
      bottom: 16,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      zIndex: 10000,
    }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          style={{
            background: 'white',
            color: colors[t.type] || '#333',
            borderLeft: `6px solid ${colors[t.type] || '#333'}`,
            boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
            borderRadius: 8,
            padding: '12px 14px',
            minWidth: 260,
            cursor: 'pointer',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            {t.type === 'success' ? 'Success' : t.type === 'error' ? 'Error' : 'Info'}
          </div>
          <div style={{ lineHeight: 1.35 }}>{t.message}</div>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;


