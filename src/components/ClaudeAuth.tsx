import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const ClaudeAuth: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const { isClaudeAuthenticated, setClaudeApiKey } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setClaudeApiKey(apiKey.trim());
      setApiKey('');
    }
  };

  if (isClaudeAuthenticated) {
    return (
      <div className="auth-card authenticated">
        <h3>Claude API</h3>
        <p className="status-text">✓ Authenticated</p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h3>Claude API Authentication</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Enter Claude API Key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="api-key-input"
        />
        <button type="submit" className="auth-button">
          Connect Claude
        </button>
      </form>
      <p className="help-text">
        Get your API key from{' '}
        <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">
          Anthropic Console
        </a>
      </p>
    </div>
  );
};
