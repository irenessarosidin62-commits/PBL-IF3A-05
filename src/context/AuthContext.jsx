import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { loginApi, getMeApi } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const clearStoredAuth = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('token');
};

const isJwtExpired = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000 <= Date.now();
    }
    return false;
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    clearStoredAuth();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const storedToken =
        localStorage.getItem('token') || sessionStorage.getItem('token');
      const storedUser =
        localStorage.getItem('user') || sessionStorage.getItem('user');

      if (!storedToken || !storedUser || isJwtExpired(storedToken)) {
        clearStoredAuth();
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.role === 'Admin(TU)') {
          parsed.role = 'Admin';
          const storage = localStorage.getItem('user')
            ? localStorage
            : sessionStorage;
          storage.setItem('user', JSON.stringify(parsed));
        }

        if (isMounted) {
          setUser(parsed);
        }

        // Verify token against server when reachable; on HTTP 401 log out automatically
        try {
          const fresh = await getMeApi(storedToken);
          if (isMounted && fresh?.user) {
            setUser(fresh.user);
            const storage = localStorage.getItem('token')
              ? localStorage
              : sessionStorage;
            storage.setItem('user', JSON.stringify(fresh.user));
          }
        } catch (err) {
          if (err?.status === 401 && isMounted) {
            clearStoredAuth();
            setUser(null);
          }
        }
      } catch {
        clearStoredAuth();
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initAuth();

    const handleUnauthorized = () => {
      clearStoredAuth();
      setUser(null);
    };

    window.addEventListener('siap-pbm:unauthorized', handleUnauthorized);
    return () => {
      isMounted = false;
      window.removeEventListener('siap-pbm:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (role, nip, password, rememberMe) => {
    try {
      const response = await loginApi(role, nip, password);

      setUser(response.user);

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('token', response.token);
      storage.setItem('user', JSON.stringify(response.user));

      return { success: true, role: response.user.role };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
