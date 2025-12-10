import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Clock, Star, Award, Crown, Sparkles } from 'lucide-react';
import { supabase } from '../services/supabase';

const LeaderboardPage: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventOver, setEventOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      // 1. Check if event is over
      const { data: config, error: confErr } = await supabase
        .from('santa_app_config')
        .select('is_event_over')
        .single();

      if (confErr || !config?.is_event_over) {
        setEventOver(false);
        setError('Leaderboard will be available after the event ends.');
        setLoading(false);
        return;
      }

      setEventOver(true);

      // 2. Fetch finished, non-disqualified teams
      const { data, error: teamErr } = await supabase
        .from('santa_teams')
        .select('id, name, join_code, total_score, finish_time_seconds')
        .eq('is_finished', true)
        .eq('is_disqualified', false)
        .order('total_score', { ascending: false })
        .order('finish_time_seconds', { ascending: true });

      if (teamErr) {
        setError('Failed to load leaderboard');
      } else {
        setTeams(data || []);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  const formatTime = (seconds: number) => {
    if (!seconds) return '—';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="rank-icon crown" size={28} />;
    if (rank === 2) return <Medal className="rank-icon silver" size={24} />;
    if (rank === 3) return <Medal className="rank-icon bronze" size={24} />;
    return null;
  };

  if (!eventOver && !loading) {
    return (
      <div className="leaderboard-container">
        <div className="snow-effect">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="snowflake"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${5 + Math.random() * 10}s`,
                opacity: Math.random() * 0.6 + 0.4,
              }}
            >
              ❄
            </div>
          ))}
        </div>

        <div className="locked-state">
          <div className="locked-icon">🔒</div>
          <h1 className="locked-title">Leaderboard Locked</h1>
          <p className="locked-message">{error}</p>
          <button
            onClick={() => (window.location.href = '/')}
            className="return-button"
          >
            <Star size={18} />
            Return to Workshop
          </button>
        </div>

        <style>{`
          .leaderboard-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #0a1628 0%, #1a2f4a 50%, #0a1628 100%);
            color: white;
            padding: 2rem 1rem;
            position: relative;
            overflow: hidden;
            font-family: 'Poppins', sans-serif;
          }

          .snow-effect {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            pointer-events: none;
            z-index: 1;
          }

          .snowflake {
            position: absolute;
            top: -10px;
            color: white;
            font-size: 1.2em;
            animation: fall linear infinite;
            text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
          }

          @keyframes fall {
            to { transform: translateY(100vh) rotate(360deg); }
          }

          .locked-state {
            text-align: center;
            padding: 4rem 2rem;
            position: relative;
            z-index: 10;
            max-width: 600px;
            margin: 4rem auto;
          }

          .locked-icon {
            font-size: 5rem;
            margin-bottom: 1rem;
            animation: lockShake 2s ease-in-out infinite;
          }

          @keyframes lockShake {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(-5deg); }
            75% { transform: rotate(5deg); }
          }

          .locked-title {
            font-family: 'Mountains of Christmas', cursive;
            font-size: 2.5rem;
            color: #ffd700;
            margin: 1rem 0;
          }

          .locked-message {
            color: #a8d8ea;
            font-size: 1.2rem;
            margin: 1rem 0 2rem;
          }

          .return-button {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
            color: #0a1628;
            border: none;
            padding: 0.75rem 2rem;
            border-radius: 50px;
            font-weight: 700;
            font-size: 1rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
          }

          .return-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 6px 20px rgba(255, 215, 0, 0.6);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <div className="snow-effect">
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className="snowflake"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
              opacity: Math.random() * 0.6 + 0.4,
            }}
          >
            ❄
          </div>
        ))}
      </div>

      <div className="leaderboard-header-section">
        <div className="trophy-icon-wrapper">
          <Trophy className="main-trophy" size={64} />
          <Sparkles className="sparkle sparkle-1" size={24} />
          <Sparkles className="sparkle sparkle-2" size={20} />
        </div>
        <h1 className="leaderboard-title">🎄 CodeSanta Champions 🎄</h1>
        <p className="leaderboard-subtitle">Hall of Fame - Heroes Who Saved Christmas!</p>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading champions...</p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {teams.length > 0 && teams.length >= 3 && (
            <div className="podium-section">
              {teams.slice(0, 3).map((team, idx) => {
                const rank = idx + 1;
                return (
                  <div key={team.id} className={`podium-place podium-${rank}`}>
                    <div className="podium-card">
                      <div className="podium-rank-badge">{getRankIcon(rank)}</div>
                      <div className="podium-content">
                        <div className="podium-team-name">{team.name || team.join_code}</div>
                        <div className="podium-score">
                          <Star className="score-star" size={16} />
                          {team.total_score}
                        </div>
                        <div className="podium-time">
                          <Clock size={14} />
                          {formatTime(team.finish_time_seconds)}
                        </div>
                      </div>
                    </div>
                    <div className={`podium-stand podium-stand-${rank}`}>
                      <div className="stand-rank">#{rank}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Rest of Leaderboard */}
          <div className="leaderboard-main">
            <div className="leaderboard-card">
              <div className="table-header">
                <div className="col-rank">Rank</div>
                <div className="col-team">Team Name</div>
                <div className="col-score">Score</div>
                <div className="col-time">Time</div>
              </div>

              {teams.length === 0 ? (
                <div className="empty-state">
                  <Award size={48} />
                  <p>No teams have finished yet.</p>
                  <p className="empty-subtitle">Be the first to save Christmas!</p>
                </div>
              ) : teams.length > 3 ? (
                <div className="table-body">
                  {teams.slice(3).map((team, idx) => {
                    const rank = idx + 4;
                    return (
                      <div key={team.id} className="table-row">
                        <div className="col-rank">
                          <div className="rank-badge">#{rank}</div>
                        </div>
                        <div className="col-team">
                          <div className="team-info">
                            <span className="team-name">{team.name || team.join_code}</span>
                            <span className="team-code">{team.join_code}</span>
                          </div>
                        </div>
                        <div className="col-score">
                          <div className="score-badge">
                            <Star size={14} />
                            {team.total_score}
                          </div>
                        </div>
                        <div className="col-time">
                          <div className="time-badge">
                            <Clock size={14} />
                            {formatTime(team.finish_time_seconds)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          {/* Stats Footer */}
          {teams.length > 0 && (
            <div className="stats-footer">
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-value">{teams.length}</div>
                <div className="stat-label">Teams Finished</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚡</div>
                <div className="stat-value">{formatTime(teams[0]?.finish_time_seconds || 0)}</div>
                <div className="stat-label">Fastest Time</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-value">{teams[0]?.total_score || 0}</div>
                <div className="stat-label">Highest Score</div>
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        .leaderboard-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a1628 0%, #1a2f4a 50%, #0a1628 100%);
          color: white;
          padding: 2rem 1rem;
          position: relative;
          overflow: hidden;
          font-family: 'Poppins', sans-serif;
        }

        /* ... (paste ALL CSS from friend's mock here, unchanged) ... */
        /* ⬇️ COPY-PASTE THE ENTIRE CSS BLOCK FROM YOUR FRIEND'S MOCK BELOW ⬇️ */

        .snow-effect {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          z-index: 1;
        }

        .snowflake {
          position: absolute;
          top: -10px;
          color: white;
          font-size: 1.2em;
          animation: fall linear infinite;
          text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
        }

        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
          }
        }

        .leaderboard-header-section {
          text-align: center;
          position: relative;
          z-index: 10;
          margin-bottom: 3rem;
        }

        .trophy-icon-wrapper {
          position: relative;
          display: inline-block;
          margin-bottom: 1rem;
        }

        .main-trophy {
          color: #ffd700;
          filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.6));
          animation: trophyFloat 3s ease-in-out infinite;
        }

        @keyframes trophyFloat {
          0%, 100% { transform: translateY(0px) rotate(-5deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }

        .sparkle {
          position: absolute;
          color: #ffd700;
          animation: sparkleRotate 2s linear infinite;
        }

        .sparkle-1 {
          top: -10px;
          right: -10px;
          animation-delay: 0s;
        }

        .sparkle-2 {
          bottom: -5px;
          left: -5px;
          animation-delay: 1s;
        }

        @keyframes sparkleRotate {
          from { transform: rotate(0deg); opacity: 1; }
          50% { opacity: 0.4; }
          to { transform: rotate(360deg); opacity: 1; }
        }

        .leaderboard-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2.5rem, 6vw, 4rem);
          color: #ffd700;
          margin: 0;
          text-shadow: 
            2px 2px 4px rgba(0, 0, 0, 0.8),
            0 0 30px rgba(255, 215, 0, 0.6),
            0 0 50px rgba(255, 215, 0, 0.4);
          animation: titleGlow 3s ease-in-out infinite;
        }

        @keyframes titleGlow {
          0%, 100% { 
            text-shadow: 
              2px 2px 4px rgba(0, 0, 0, 0.8),
              0 0 30px rgba(255, 215, 0, 0.6),
              0 0 50px rgba(255, 215, 0, 0.4);
          }
          50% { 
            text-shadow: 
              2px 2px 4px rgba(0, 0, 0, 0.8),
              0 0 40px rgba(255, 215, 0, 0.8),
              0 0 60px rgba(255, 215, 0, 0.6);
          }
        }

        .leaderboard-subtitle {
          font-size: clamp(1rem, 2.5vw, 1.3rem);
          color: #a8d8ea;
          margin: 0.5rem 0 0;
          text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
        }

        .podium-section {
          display: flex;
          justify-content: center;
          align-items: flex-end;
          gap: 1.5rem;
          max-width: 1000px;
          margin: 0 auto 4rem;
          position: relative;
          z-index: 10;
          flex-wrap: wrap;
        }

        .podium-place {
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: podiumSlideUp 0.6s ease-out;
        }

        .podium-1 { order: 2; animation-delay: 0.2s; }
        .podium-2 { order: 1; animation-delay: 0s; }
        .podium-3 { order: 3; animation-delay: 0.4s; }

        @keyframes podiumSlideUp {
          from { opacity: 0; transform: translateY(50px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .podium-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 20px;
          padding: 1.5rem;
          width: 200px;
          position: relative;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: all 0.3s ease;
        }

        .podium-1 .podium-card {
          border-color: #ffd700;
          box-shadow: 0 8px 32px rgba(255, 215, 0, 0.4);
          transform: scale(1.1);
        }

        .podium-2 .podium-card {
          border-color: #c0c0c0;
          box-shadow: 0 8px 32px rgba(192, 192, 192, 0.3);
        }

        .podium-3 .podium-card {
          border-color: #cd7f32;
          box-shadow: 0 8px 32px rgba(205, 127, 50, 0.3);
        }

        .podium-card:hover {
          transform: translateY(-5px) scale(1.05);
        }

        .podium-1 .podium-card:hover {
          transform: translateY(-5px) scale(1.15);
        }

        .podium-rank-badge {
          position: absolute;
          top: -20px;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.8);
          border: 3px solid;
        }

        .podium-1 .podium-rank-badge {
          border-color: #ffd700;
          box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
        }

        .podium-2 .podium-rank-badge {
          border-color: #c0c0c0;
          box-shadow: 0 0 15px rgba(192, 192, 192, 0.5);
        }

        .podium-3 .podium-rank-badge {
          border-color: #cd7f32;
          box-shadow: 0 0 15px rgba(205, 127, 50, 0.5);
        }

        .rank-icon {
          animation: iconBounce 2s ease-in-out infinite;
        }

        .crown { color: #ffd700; }
        .silver { color: #c0c0c0; }
        .bronze { color: #cd7f32; }

        @keyframes iconBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .podium-content {
          text-align: center;
          margin-top: 2rem;
        }

        .podium-team-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: #ffd700;
          margin-bottom: 0.5rem;
          word-break: break-word;
        }

        .podium-score {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-size: 1.3rem;
          font-weight: 700;
          color: white;
          margin: 0.5rem 0;
        }

        .score-star { color: #ffd700; }

        .podium-time {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.3rem;
          font-size: 0.9rem;
          color: #a8d8ea;
          margin-top: 0.3rem;
        }

        .podium-stand {
          width: 150px;
          border-radius: 12px 12px 0 0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 1rem;
          position: relative;
          overflow: hidden;
        }

        .podium-stand::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%);
        }

        .podium-stand-1 {
          height: 120px;
          background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
          box-shadow: 0 8px 20px rgba(255, 215, 0, 0.4);
        }

        .podium-stand-2 {
          height: 90px;
          background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
          box-shadow: 0 8px 20px rgba(192, 192, 192, 0.3);
        }

        .podium-stand-3 {
          height: 70px;
          background: linear-gradient(135deg, #cd7f32 0%, #e89a5a 100%);
          box-shadow: 0 8px 20px rgba(205, 127, 50, 0.3);
        }

        .stand-rank {
          font-size: 2rem;
          font-weight: 900;
          color: rgba(0, 0, 0, 0.3);
          z-index: 1;
        }

        .leaderboard-main {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 10;
        }

        .leaderboard-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .table-header {
          display: grid;
          grid-template-columns: 80px 1fr 150px 150px;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
          background: linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(255, 215, 0, 0.05) 100%);
          font-weight: 700;
          color: #ffd700;
          font-size: 0.95rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .table-body {
          max-height: 600px;
          overflow-y: auto;
        }

        .table-body::-webkit-scrollbar {
          width: 8px;
        }

        .table-body::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.2);
        }

        .table-body::-webkit-scrollbar-thumb {
          background: rgba(255, 215, 0, 0.3);
          border-radius: 4px;
        }

        .table-body::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 215, 0, 0.5);
        }

        .table-row {
          display: grid;
          grid-template-columns: 80px 1fr 150px 150px;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
          animation: rowFadeIn 0.4s ease-out;
        }

        @keyframes rowFadeIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .table-row:hover {
          background: rgba(255, 255, 255, 0.05);
          border-left: 3px solid #ffd700;
        }

        .table-row:last-child { border-bottom: none; }

        .col-rank { display: flex; align-items: center; }
        .rank-badge {
          background: rgba(255, 215, 0, 0.2);
          border: 1px solid rgba(255, 215, 0, 0.3);
          padding: 0.4rem 0.8rem;
          border-radius: 8px;
          font-weight: 700;
          color: #ffd700;
          font-size: 1rem;
        }

        .col-team { display: flex; align-items: center; }
        .team-info { display: flex; flex-direction: column; gap: 0.25rem; }
        .team-name { font-weight: 600; font-size: 1.05rem; color: white; }
        .team-code { font-size: 0.85rem; color: rgba(255, 255, 255, 0.5); font-family: 'Courier New', monospace; }

        .col-score { display: flex; align-items: center; }
        .score-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 215, 0, 0.15);
          border: 1px solid rgba(255, 215, 0, 0.3);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 700;
          color: white;
        }
        .score-badge svg { color: #ffd700; }

        .col-time { display: flex; align-items: center; }
        .time-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(168, 216, 234, 0.15);
          border: 1px solid rgba(168, 216, 234, 0.3);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          color: #a8d8ea;
          font-weight: 600;
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: rgba(255, 255, 255, 0.6);
        }
        .empty-state svg {
          color: #ffd700;
          margin-bottom: 1rem;
          opacity: 0.6;
        }
        .empty-state p { margin: 0.5rem 0; font-size: 1.1rem; }
        .empty-subtitle { font-size: 0.95rem; color: rgba(255, 255, 255, 0.4); }

        .stats-footer {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          max-width: 1200px;
          margin: 3rem auto 0;
          position: relative;
          z-index: 10;
        }

        .stat-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 16px;
          padding: 1.5rem;
          text-align: center;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        }

        .stat-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 215, 0, 0.4);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }

        .stat-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
        .stat-value {
          font-size: 2rem;
          font-weight: 900;
          color: #ffd700;
          margin: 0.5rem 0;
          text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
        }
        .stat-label {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .loading-container {
          text-align: center;
          padding: 4rem 2rem;
          position: relative;
          z-index: 10;
        }

        .loading-spinner {
          display: inline-block;
          width: 60px;
          height: 60px;
          border: 5px solid rgba(255, 215, 0, 0.3);
          border-top-color: #ffd700;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-text { color: #a8d8ea; font-size: 1.1rem; margin-top: 1rem; }

        /* Responsive */
        @media (max-width: 968px) {
          .table-header, .table-row { grid-template-columns: 60px 1fr 120px 120px; gap: 0.75rem; padding: 1rem; }
          .podium-section { gap: 1rem; }
          .podium-card { width: 160px; padding: 1.25rem; }
          .podium-stand { width: 120px; }
          .podium-stand-1 { height: 100px; }
          .podium-stand-2 { height: 75px; }
          .podium-stand-3 { height: 60px; }
        }

        @media (max-width: 768px) {
          .leaderboard-container { padding: 1.5rem 0.75rem; }
          .leaderboard-title { font-size: 2rem; }
          .leaderboard-subtitle { font-size: 1rem; }
          .table-header { font-size: 0.8rem; padding: 1rem 0.75rem; }
          .table-row { padding: 1rem 0.75rem; }
          .table-header, .table-row { grid-template-columns: 50px 1fr 100px 100px; gap: 0.5rem; }
          .team-name { font-size: 0.95rem; }
          .team-code { font-size: 0.75rem; }
          .score-badge, .time-badge { padding: 0.4rem 0.75rem; font-size: 0.9rem; }
          .stats-footer { grid-template-columns: 1fr; gap: 1rem; }
          .podium-section { flex-direction: column; align-items: center; }
          .podium-1, .podium-2, .podium-3 { order: 0; }
          .podium-card { width: 100%; max-width: 300px; }
          .podium-stand { width: 100%; max-width: 250px; }
        }

        @media (max-width: 480px) {
          .table-header, .table-row { grid-template-columns: 45px 1fr 80px 80px; font-size: 0.85rem; }
          .rank-badge { padding: 0.3rem 0.6rem; font-size: 0.85rem; }
          .score-badge, .time-badge { padding: 0.35rem 0.5rem; font-size: 0.8rem; }
          .score-badge svg, .time-badge svg { width: 12px; height: 12px; }
          .col-score .score-badge, .col-time .time-badge { gap: 0.25rem; }
          .podium-team-name { font-size: 0.95rem; }
          .podium-score { font-size: 1.1rem; }
          .locked-icon { font-size: 4rem; }
          .locked-title { font-size: 2rem; }
          .locked-message { font-size: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default LeaderboardPage;