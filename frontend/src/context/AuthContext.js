import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setAuthToken, setUnauthorizedHandler } from '../api/client';

const STORAGE_KEY = '@studyisfood_user';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setAuthToken(parsed?.token || null);
          setCurrentUser(parsed);
        } else {
          setAuthToken(null);
        }
      } catch (e) {
        setAuthToken(null);
      } finally {
        setBooting(false);
      }
    };
    loadSession();
  }, []);

  const persistUser = useCallback(async (user) => {
    setAuthToken(user?.token || null);
    setCurrentUser(user);
    if (user) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  }, []);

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
    if (res.data?.pendingApproval) {
      return {
        ok: true,
        pendingApproval: true,
        schoolName: res.data.schoolName,
        message: res.data.message || 'Registration submitted. Waiting for SuperAdmin approval.',
      };
    }
    if (res.data && res.data.token && res.data.schoolName) {
      await persistUser(res.data);
      return { ok: true, user: res.data };
    }
    return { ok: false, message: res.data?.message || 'Registration failed' };
  };

  const registerSuperAdmin = async (payload) => {
    const res = await api.post('/SuperAdminReg', payload);
    if (res.data && res.data.role === 'SuperAdmin') {
      await persistUser(res.data);
      return { ok: true, user: res.data };
    }
    return { ok: false, message: res.data?.message || 'SuperAdmin registration failed' };
  };

  const logout = useCallback(async () => {
    await persistUser(null);
  }, [persistUser]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      persistUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, [persistUser]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        booting,
        loginUser,
        registerAdmin,
        registerSuperAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
