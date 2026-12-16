import { createContext, useCallback, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('shareaplate_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('shareaplate_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('shareaplate_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('shareaplate_token', nextToken);
    localStorage.setItem('shareaplate_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('shareaplate_token');
    localStorage.removeItem('shareaplate_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('shareaplate_token');
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.getMe();
      if (data?.user) {
        localStorage.setItem('shareaplate_user', JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    saveSession(data.token, data.user);
    return data;
  };

  const register = async (formData) => {
    const { data } = await authAPI.register(formData);
    saveSession(data.token, data.user);
    return data;
  };

  const logout = () => {
    clearSession();
  };

  const updateUserLocal = (updatedUser) => {
    localStorage.setItem('shareaplate_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
