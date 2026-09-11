import React, { useState } from 'react';
import { GarminService } from '../services/garminService';

interface GarminConnectProps {
  onAuthenticated: () => void;
}

export const GarminConnect: React.FC<GarminConnectProps> = ({ onAuthenticated }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    setIsConnecting(true);
    setError('');

    try {
      const garminService = new GarminService();
      await garminService.initializeMcp();
      onAuthenticated();
    } catch (err: any) {
      setError(err.message || 'Failed to connect to Garmin');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="auth-card">
      <h3>⌚ Garmin Connect</h3>
      <p className="help-text">
        Connect to Garmin to fetch your training data automatically
      </p>

      <button
        onClick={handleConnect}
        disabled={isConnecting}
        className="auth-button"
      >
        {isConnecting ? 'Connecting...' : 'Connect to Garmin'}
      </button>

      {error && <p className="error-text">{error}</p>}

      <p className="help-text" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
        Note: Make sure you've run <code>garmin-mcp-auth</code> on the backend server first
      </p>
    </div>
  );
};
