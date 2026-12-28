import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('servio_token');
    setUser(null);
  }, []);

  const restoreSession = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('servio_token');

      if (!token) {
        setUser(null);
        return;
      }

      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      await SecureStore.deleteItemAsync('servio_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const authenticate = async (endpoint, payload) => {
    const response = await api.post(endpoint, payload);
    const { access_token, user: authenticatedUser } = response.data;

    await SecureStore.setItemAsync('servio_token', access_token);
    setUser(authenticatedUser);

    return authenticatedUser;
  };

  const login = (email, password) =>
    authenticate('/auth/login', { email, password });

  const register = (payload) =>
    authenticate('/auth/register', payload);

  const updateProfile = async (payload) => {
    const response = await api.patch('/auth/me', payload);
    setUser(response.data);
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}