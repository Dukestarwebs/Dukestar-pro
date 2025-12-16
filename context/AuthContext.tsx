
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User } from '../types';
import { api } from '../services/mockApi';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  signup: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  addToWatchlist: (movieId: string) => Promise<void>;
  removeFromWatchlist: (movieId: string) => Promise<void>;
  updateDisplayName: (newDisplayName: string) => Promise<void>;
  downloadMovie: (movieId: string) => Promise<void>;
  deleteDownload: (movieId: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.authenticate(email, pass);
      if (result && 'error' in result) {
        setError(result.error);
        setLoading(false);
        return false;
      } else if (result) {
        setUser(result as User);
        setLoading(false);
        return true;
      } else {
        setError('Login failed. Please check your credentials.');
        setLoading(false);
        return false;
      }
    } catch (err) {
      setError('An error occurred during login.');
      setLoading(false);
      return false;
    }
  };

  const signup = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.signup(email, pass);
      if (result && 'error' in result) {
        setError(result.error);
        setLoading(false);
        return false;
      } else {
        setUser(result as User);
        setLoading(false);
        return true;
      }
    } catch (err) {
      setError('An error occurred during signup.');
      setLoading(false);
      return false;
    }
  };

  const addToWatchlist = async (movieId: string) => {
    if (!user) return;
    try {
        const updatedUser = await api.addToWatchlist(user.userId, movieId);
        if (updatedUser) setUser(updatedUser);
    } catch (err) {
        console.error("Failed to add to watchlist", err);
    }
  }

  const removeFromWatchlist = async (movieId: string) => {
    if (!user) return;
    try {
        const updatedUser = await api.removeFromWatchlist(user.userId, movieId);
        if (updatedUser) setUser(updatedUser);
    } catch (err) {
        console.error("Failed to remove from watchlist", err);
    }
  }

  // Placeholder functions for deleted download functionality to prevent breakage if referenced
  // FIX: Prefix unused parameters
  const downloadMovie = async (_movieId: string) => {}
  const deleteDownload = async (_movieId: string) => {}

  const updateDisplayName = async (newDisplayName: string) => {
    if (!user) return;
    try {
        const updatedUser = await api.updateDisplayName(user.userId, newDisplayName);
        if (updatedUser) {
            setUser(updatedUser);
        }
    } catch (err) {
        console.error("Failed to update display name", err);
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, addToWatchlist, removeFromWatchlist, updateDisplayName, downloadMovie, deleteDownload, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
