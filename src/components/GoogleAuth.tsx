import React from 'react';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useAuth } from '../contexts/AuthContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export const GoogleAuth: React.FC = () => {
  const { isGoogleAuthenticated, setGoogleAccessToken } = useAuth();

  const handleSuccess = (credentialResponse: any) => {
    if (credentialResponse.credential) {
      setGoogleAccessToken(credentialResponse.credential);
    }
  };

  if (isGoogleAuthenticated) {
    return (
      <div className="auth-card authenticated">
        <h3>Google Calendar</h3>
        <p className="status-text">✓ Authenticated</p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h3>Google Calendar Authentication</h3>
      <div className="google-auth-container">
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => {
              console.error('Google Login Failed');
            }}
          />
        </GoogleOAuthProvider>
      </div>
      <p className="help-text">
        Sign in with Google to sync your training schedule
      </p>
    </div>
  );
};
