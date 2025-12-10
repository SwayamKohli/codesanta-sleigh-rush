import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

const LeaderboardPage: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const {  data, error } = await supabase
        .from('santa_teams')
        .select('name, join_code, total_score, finish_time_seconds, is_finished')
        .eq('is_finished', true)
        .order('total_score', { ascending: false })
        .order('finish_time_seconds', { ascending: true });

      if (!error) {
        setTeams(data || []);
      }
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  // Format time
  const formatTime = (seconds: number) => {
    if (!seconds) return '—';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="leaderboard-wrapper">
      <h1>🏆 CodeSanta Leaderboard</h1>
      <p className="leaderboard-subtitle">Top teams who saved Christmas!</p>

      {loading ? (
        <div className="loading-spinner"></div>
      ) : (
        <div className="leaderboard-table">
          <div className="leaderboard-header">
            <div>Rank</div>
            <div>Team</div>
            <div>Score</div>
            <div>Time</div>
          </div>
          {teams.length === 0 ? (
            <p>No teams have finished yet.</p>
          ) : (
            teams.map((team, i) => (
              <div key={team.id} className="leaderboard-row">
                <div>{i + 1}</div>
                <div>{team.name || team.join_code}</div>
                <div>{team.total_score}</div>
                <div>{formatTime(team.finish_time_seconds)}</div>
              </div>
            ))
          )}
        </div>
      )}

      <style>{`
        .leaderboard-wrapper {
          padding: 2rem;
          max-width: 800px;
          margin: 0 auto;
          color: white;
          font-family: 'Poppins', sans-serif;
        }
        h1 {
          font-family: 'Mountains of Christmas', cursive;
          color: #ffd700;
          text-align: center;
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }
        .leaderboard-subtitle {
          text-align: center;
          opacity: 0.9;
          margin-bottom: 2rem;
        }
        .leaderboard-table {
          background: rgba(0,0,0,0.2);
          border-radius: 12px;
          overflow: hidden;
        }
        .leaderboard-header {
          display: grid;
          grid-template-columns: 1fr 2fr 1fr 1fr;
          padding: 1rem 1.5rem;
          background: rgba(255,215,0,0.1);
          font-weight: bold;
          color: #ffd700;
        }
        .leaderboard-row {
          display: grid;
          grid-template-columns: 1fr 2fr 1fr 1fr;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .leaderboard-row:last-child {
          border-bottom: none;
        }
        .loading-spinner {
          margin: 3rem auto;
        }
      `}</style>
    </div>
  );
};

export default LeaderboardPage;