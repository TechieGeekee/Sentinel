import React, { createContext, useContext, useState, useCallback } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  username: string | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('sentinel-auth') === 'true';
  });
  const [username, setUsername] = useState<string | null>(() => {
    return sessionStorage.getItem('sentinel-user');
  });

  const login = useCallback((user: string, pass: string) => {
    if (user === 'admin' && pass === 'admin') {
      setIsAuthenticated(true);
      setUsername(user);
      sessionStorage.setItem('sentinel-auth', 'true');
      sessionStorage.setItem('sentinel-user', user);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setUsername(null);
    sessionStorage.removeItem('sentinel-auth');
    sessionStorage.removeItem('sentinel-user');
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, username, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
