import React, { createContext, useContext, useState } from 'react';
import type { AuthState } from '../types';

interface AuthContextType extends AuthState {
  setClaudeApiKey: (key: string) => void;
  setGoogleAccessToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    claudeApiKey: localStorage.getItem('claudeApiKey'),
    googleAccessToken: localStorage.getItem('googleAccessToken'),
    isGarminAuthenticated: localStorage.getItem('garminAuthenticated') === 'true',
    isClaudeAuthenticated: !!localStorage.getItem('claudeApiKey'),
    isGoogleAuthenticated: !!localStorage.getItem('googleAccessToken'),
  });

  const setClaudeApiKey = (key: string) => {
    localStorage.setItem('claudeApiKey', key);
    setAuthState(prev => ({
      ...prev,
      claudeApiKey: key,
      isClaudeAuthenticated: true,
    }));
  };

  const setGoogleAccessToken = (token: string) => {
    localStorage.setItem('googleAccessToken', token);
    setAuthState(prev => ({
      ...prev,
      googleAccessToken: token,
      isGoogleAuthenticated: true,
    }));
  };

  const logout = () => {
    localStorage.removeItem('claudeApiKey');
    localStorage.removeItem('googleAccessToken');
    localStorage.removeItem('garminAuthenticated');
    setAuthState({
      claudeApiKey: null,
      googleAccessToken: null,
      isGarminAuthenticated: false,
      isClaudeAuthenticated: false,
      isGoogleAuthenticated: false,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        setClaudeApiKey,
        setGoogleAccessToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
