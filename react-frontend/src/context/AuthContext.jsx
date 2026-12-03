import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiCall } from '../api/api';

const defaultAuth = {
  user: null,
  loggedIn: false,
  loading: true,
  refreshSession: async () => {},
  logout: async () => {},
  setUser: () => {},
  setLoggedIn: () => {},
};

const AuthContext =
  globalThis.__PAWS_AUTH_CONTEXT__ ||
  (globalThis.__PAWS_AUTH_CONTEXT__ = createContext(defaultAuth));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    try {
      const res = await apiCall('auth.php?action=check_session');
      if (res && res.loggedIn) {
        setLoggedIn(true);
        setUser(res.user);
      } else {
        setLoggedIn(false);
        setUser(null);
      }
    } catch {
      setLoggedIn(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  const logout = async (onConfirm) => {
    await apiCall('auth.php?action=logout');
    setLoggedIn(false);
    setUser(null);
    if (onConfirm) onConfirm();
  };

  return (
    <AuthContext.Provider value={{ user, loggedIn, loading, refreshSession, logout, setUser, setLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
