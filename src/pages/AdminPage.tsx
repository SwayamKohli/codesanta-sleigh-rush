import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const AdminPage: React.FC = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [appConfig, setAppConfig] = useState({ is_maintenance: false, is_event_over: false });
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === import.meta.env.VITE_ADMIN_PASSWORD) {
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  // Fetch data
  useEffect(() => {
    if (!authenticated) return;

    const loadData = async () => {
      setLoading(true);

      // Fetch app config
    const { data: config, error: confErr } = await supabase
    .from('santa_app_config')
    .select('is_maintenance, is_event_over')
    .single();
    if (!confErr && config) setAppConfig(config);

    // Fetch teams
    const { data: teamsData, error: teamErr } = await supabase
    .from('santa_teams')
    .select('*')
    .order('created_at', { ascending: true });

    if (!teamErr && teamsData) setTeams(teamsData);

      setLoading(false);
    };

    loadData();
  }, [authenticated]);

  // Toggle config
  const toggleConfig = async (field: 'is_maintenance' | 'is_event_over') => {
    setUpdating(true);
    const newValue = !appConfig[field];
    const { error } = await supabase
      .from('santa_app_config')
      .update({ [field]: newValue })
      .eq('id', true);

    if (error) {
      alert('Failed to update');
    } else {
      setAppConfig({ ...appConfig, [field]: newValue });
    }
    setUpdating(false);
  };

  // Force unlock stage
  const forceUnlock = async (teamId: string, stage: string) => {
    if (!window.confirm(`Unlock "${stage}" for this team?`)) return;

    const { error } = await supabase
      .from('santa_teams')
      .update({ current_stage: stage })
      .eq('id', teamId);

    if (error) {
      alert('Failed to unlock');
    } else {
      alert('Stage unlocked!');
      // Refresh
      const {  data } = await supabase.from('santa_teams').select('*');
      setTeams(data || []);
    }
  };

  if (!authenticated) {
    return (
      <div style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto' }}>
        <h2>🎅 Admin Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
          />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1976d2', color: 'white' }}>
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', color: '#333', fontFamily: 'sans-serif' }}>
      <h1>🛠️ CodeSanta Admin Dashboard</h1>

      <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
        <h2>⚙️ Event Controls</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => toggleConfig('is_maintenance')}
            style={{
              padding: '0.5rem 1rem',
              background: appConfig.is_maintenance ? '#f44336' : '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
            disabled={updating}
          >
            {appConfig.is_maintenance ? 'Disable' : 'Enable'} Maintenance
          </button>
          <button
            onClick={() => toggleConfig('is_event_over')}
            style={{
              padding: '0.5rem 1rem',
              background: appConfig.is_event_over ? '#f44336' : '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
            disabled={updating}
          >
            {appConfig.is_event_over ? 'Reopen' : 'Close'} Event
          </button>
        </div>
      </div>

      <div>
        <h2>👥 Teams ({teams.length})</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ background: '#e0e0e0' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Join Code</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Stage</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Finished</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Time</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Bonus</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => (
                <tr key={team.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.5rem' }}>{team.join_code}</td>
                  <td style={{ padding: '0.5rem' }}>{team.current_stage}</td>
                  <td style={{ padding: '0.5rem' }}>{team.is_finished ? '✅' : '⏳'}</td>
                  <td style={{ padding: '0.5rem' }}>
                    {team.finish_time_seconds ? `${Math.floor(team.finish_time_seconds / 60)}m ${team.finish_time_seconds % 60}s` : '-'}
                  </td>
                  <td style={{ padding: '0.5rem' }}>+{team.bonus_points || 0}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <select
                      onChange={(e) => forceUnlock(team.id, e.target.value)}
                      style={{ padding: '0.25rem' }}
                      defaultValue=""
                    >
                      <option value="">Force Unlock</option>
                      <option value="candyhouse">Candyhouse</option>
                      <option value="snowflake">Snowflake</option>
                      <option value="barn">Barn</option>
                      <option value="hq">HQ</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <button
        onClick={() => {
          localStorage.removeItem('santa_team');
          setAuthenticated(false);
          setPassword('');
        }}
        style={{ marginTop: '2rem', background: '#9e9e9e', color: 'white', border: 'none', padding: '0.5rem 1rem' }}
      >
        Logout
      </button>
    </div>
  );
};

export default AdminPage;