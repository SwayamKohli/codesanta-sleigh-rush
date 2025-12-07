import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { joinTeam } from '../services/auth';

const LoginPage: React.FC = () => {
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await joinTeam(joinCode.trim());
    if (result.success) {
      navigate('/map'); // Will create in Phase 1
    } else {
      setError(result.error || 'Unknown error');
    }
    setSubmitting(false);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#0c2e1c',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '2rem' }}>🛷 CodeSanta's Sleigh Rush</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '300px' }}>
        <label htmlFor="joinCode">Team Join Code (6 characters)</label>
        <input
          id="joinCode"
          type="text"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
          placeholder="e.g. ELF123"
          maxLength={6}
          style={{
            padding: '0.5rem',
            fontSize: '1.1rem',
            textTransform: 'uppercase',
            textAlign: 'center'
          }}
          required
        />
        {error && <p style={{ color: '#ff6b6b', textAlign: 'center' }}>{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: '0.6rem',
            backgroundColor: '#ffd700',
            color: '#0c2e1c',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1.1rem',
            cursor: submitting ? 'not-allowed' : 'pointer'
          }}
        >
          {submitting ? 'Joining...' : 'Enter Workshop'}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;