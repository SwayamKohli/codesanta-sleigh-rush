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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === import.meta.env.VITE_ADMIN_PASSWORD) {
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  useEffect(() => {
    if (!authenticated) return;
    const loadData = async () => {
      setLoading(true);
      const { data: config, error: confErr } = await supabase
        .from('santa_app_config')
        .select('is_maintenance, is_event_over')
        .single();
      if (!confErr && config) setAppConfig(config);

      const { data: teamsData, error: teamErr } = await supabase
        .from('santa_teams')
        .select('*')
        .order('created_at', { ascending: true });
      if (!teamErr && teamsData) setTeams(teamsData);
      setLoading(false);
    };
    loadData();
  }, [authenticated]);

  const toggleConfig = async (field: 'is_maintenance' | 'is_event_over') => {
    setUpdating(true);
    const newValue = !appConfig[field];
    const { error } = await supabase
      .from('santa_app_config')
      .update({ [field]: newValue })
      .eq('id', true);
    if (error) alert('Failed to update');
    else setAppConfig({ ...appConfig, [field]: newValue });
    setUpdating(false);
  };

  const forceUnlock = async (teamId: string, stage: string) => {
    if (!window.confirm(`Unlock "${stage}" for this team?`)) return;
    const { error } = await supabase
      .from('santa_teams')
      .update({ current_stage: stage })
      .eq('id', teamId);
    if (error) alert('Failed to unlock');
    else {
      alert('Stage unlocked!');
      const { data } = await supabase.from('santa_teams').select('*');
      setTeams(data || []);
    }
  };

  // ----- New Admin Handlers -----
  const updateScore = async (teamId: string, newScore: number) => {
    const { error } = await supabase
      .from('santa_teams')
      .update({ total_score: newScore })
      .eq('id', teamId);
    if (error) alert('Failed to update score');
    else {
      const { data } = await supabase.from('santa_teams').select('*');
      setTeams(data || []);
    }
  };

  const toggleDisqualify = async (teamId: string, disqualify: boolean) => {
    const { error } = await supabase
      .from('santa_teams')
      .update({ is_disqualified: disqualify })
      .eq('id', teamId);
    if (error) alert('Failed to update status');
    else {
      const { data } = await supabase.from('santa_teams').select('*');
      setTeams(data || []);
    }
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Rank', 'Team Name', 'Join Code', 'Score', 'Time (sec)', 'Disqualified'],
      ...teams
        .filter(t => t.is_finished)
        .map((team, i) => [
          i + 1,
          team.name || 'Anonymous',
          team.join_code,
          team.total_score || 0,
          team.finish_time_seconds || 0,
          team.is_disqualified ? 'YES' : 'NO'
        ])
    ]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', 'true');
    a.setAttribute('href', url);
    a.setAttribute('download', 'codesanta_results.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  // -------------------------------

  if (!authenticated) {
    return (
      <div className="admin-login">
        <div className="card" style={{ maxWidth: '400px', margin: '3rem auto' }}>
          <h2>Admin Login</h2>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="gift-input"
            />
            {error && <p style={{ color: '#f44336', marginTop: '0.5rem' }}>{error}</p>}
            <button type="submit" className="gift-button" style={{ marginTop: '1rem' }}>
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-wrapper">
      <h1>CodeSanta Admin Dashboard</h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2>Event Controls</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => toggleConfig('is_maintenance')}
            className="btn-primary"
            style={{ background: appConfig.is_maintenance ? '#f44336' : '#4caf50' }}
            disabled={updating}
          >
            {appConfig.is_maintenance ? 'Disable' : 'Enable'} Maintenance
          </button>
          <button
            onClick={() => toggleConfig('is_event_over')}
            className="btn-primary"
            style={{ background: appConfig.is_event_over ? '#f44336' : '#ff9800' }}
            disabled={updating}
          >
            {appConfig.is_event_over ? 'Reopen' : 'Close'} Event
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Teams ({teams.length})</h2>

        <button
          onClick={exportToCSV}
          className="btn-primary"
          style={{ background: '#4caf50', marginBottom: '1rem' }}
        >
          Export Results to CSV
        </button>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
              <thead>
                <tr style={{ background: 'rgba(255,215,0,0.1)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', color: '#ffd700' }}>Join Code</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Stage</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Finished</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Time</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Bonus</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <td style={{ padding: '0.75rem' }}>{team.join_code}</td>
                    <td style={{ padding: '0.75rem' }}>{team.current_stage}</td>
                    <td style={{ padding: '0.75rem' }}>{team.is_finished ? '✅' : '⏳'}</td>
                    <td style={{ padding: '0.75rem' }}>
                      {team.finish_time_seconds
                        ? `${Math.floor(team.finish_time_seconds / 60)}m ${team.finish_time_seconds % 60}s`
                        : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>+{team.bonus_points || 0}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <select
                        onChange={(e) => forceUnlock(team.id, e.target.value)}
                        style={{ padding: '0.3rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid #ffd700', marginRight: '0.5rem' }}
                        defaultValue=""
                      >
                        <option value="">Force Unlock</option>
                        <option value="candyhouse">Candyhouse</option>
                        <option value="snowflake">Snowflake</option>
                        <option value="barn">Barn</option>
                        <option value="hq">HQ</option>
                      </select>

                      <input
                        type="number"
                        value={team.total_score || 0}
                        onChange={(e) => updateScore(team.id, parseInt(e.target.value) || 0)}
                        style={{ width: '80px', padding: '0.25rem', marginRight: '0.5rem' }}
                      />
                      <button
                        onClick={() => toggleDisqualify(team.id, !team.is_disqualified)}
                        style={{
                          background: team.is_disqualified ? '#f44336' : '#607d8b',
                          color: 'white',
                          border: 'none',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem'
                        }}
                      >
                        {team.is_disqualified ? 'Reinstate' : 'DQ'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <button
        onClick={() => {
          localStorage.removeItem('santa_team');
          setAuthenticated(false);
          setPassword('');
        }}
        className="btn-secondary"
        style={{ marginTop: '2rem' }}
      >
        Logout
      </button>

      <style>{`
        .admin-wrapper {
          padding: 2rem;
          color: white;
          font-family: 'Poppins', sans-serif;
        }
        .admin-login {
          padding: 2rem;
        }
        table {
          font-size: 0.95rem;
        }
        select {
          border-radius: 6px;
        }
      `}</style>
    </div>
  );
};

export default AdminPage;