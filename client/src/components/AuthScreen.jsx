import React, { useState } from 'react';
import { Tv, Sparkles } from 'lucide-react';
import { api, setAuthToken } from '../api/client';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await api.register({ username, email, password })
          : await api.login({ identifier, password });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.demoLogin();
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
        background:
          'radial-gradient(circle at top, rgba(99,102,241,0.16), transparent 45%), var(--bg-primary)',
      }}
    >
      <div
        className="panel"
        style={{ width: '100%', maxWidth: 420, padding: 28, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div className="brand-icon">
            <Tv size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>AniTrack</h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Personal Anime, Movies &amp; TV Series Vault
            </p>
          </div>
        </div>

        <div className="pill-tabs" style={{ marginBottom: 18 }}>
          <button
            type="button"
            className={`pill ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`pill ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.16)',
              color: '#fca5a5',
              padding: '8px 12px',
              borderRadius: 8,
              marginBottom: 14,
              fontSize: '0.84rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'register' ? (
            <>
              <div className="form-field">
                <label>Username</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. otaku_alex"
                  required
                />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </>
          ) : (
            <div className="form-field">
              <label>Email or Username</label>
              <input
                className="input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="demo@anitrack.app or username"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label>Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Please wait...' : mode === 'register' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            paddingTop: 16,
            borderTop: '1px solid var(--border-color)',
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
            Want to explore right away?
          </p>
          <button
            type="button"
            className="btn"
            style={{ width: '100%' }}
            onClick={handleDemo}
            disabled={loading}
          >
            <Sparkles size={15} color="#f59e0b" /> Try Instant Demo Account
          </button>
        </div>
      </div>
    </div>
  );
}
