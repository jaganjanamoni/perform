import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';
import { authStorage } from '../utils/authStorage';

interface User {
  id: number;
  username: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const storedUser = authStorage.getUser();
    const token = authStorage.getToken();
    if (storedUser && token) {
      setUser(storedUser);
      setIsAuthenticated(true);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const data = await api.login(username, password);

    if (data.success) {
      setUser(data.user);
      setIsAuthenticated(true);
      authStorage.setUser(data.user);
      return;
    }

    throw new Error(data.error || 'Login failed');
  };

  const logout = () => {
    api.logout().catch(() => undefined);
    setUser(null);
    setIsAuthenticated(false);
    authStorage.clearAll();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
