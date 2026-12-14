import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';

const STORAGE_KEY = '@brightsprout_user';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setCurrentUser(JSON.parse(raw));
        }
      } catch (e) {
        // ignore storage errors
      } finally {
        setBooting(false);
      }
    };
    loadSession();
  }, []);

  const persistUser = async (user) => {
    setCurrentUser(user);
    if (user) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  };

  const loginUser = async (role, payload) => {
    const endpoint = `/${role}Login`;
    const res = await api.post(endpoint, payload);
    if (res.data && res.data.role) {
      await persistUser(res.data);
      return { ok: true, user: res.data };
    }
    return { ok: false, message: res.data?.message || 'Login failed' };
  };

  const registerAdmin = async (payload) => {
    const res = await api.post('/AdminReg', { ...payload, role: 'Admin' });
    if (res.data && res.data.schoolName) {
      await persistUser(res.data);
      return { ok: true, user: res.data };
    }
    return { ok: false, message: res.data?.message || 'Registration failed' };
  };

  const logout = async () => {
    await persistUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        booting,
        loginUser,
        registerAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
