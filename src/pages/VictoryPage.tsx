import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { getStoredTeam } from '../services/auth';

const VictoryPage: React.FC = () => {
  const [teamData, setTeamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadTeamData = async () => {
      const team = getStoredTeam();
      if (!team) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('santa_teams')
        .select('name, finish_time_seconds, bonus_points, solved_bonus, total_score, is_finished')
        .eq('id', team.id)
        .single();

      if (!error && data && data.is_finished) {
        setTeamData(data);
      }
      setLoading(false);
    };

    loadTeamData();
  }, []);

  if (loading) {
    return (
      <div className="victory-wrapper">
        <div className="snow-overlay">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="snowflake">❄</div>
          ))}
        </div>
        <div className="victory-loader">
          <div className="loading-spinner"></div>
          <p>Preparing sleigh for launch...</p>
        </div>
      </div>
    );
  }

  if (!teamData) {
    return (
      <div className="victory-wrapper">
        <div className="victory-content">
          <h1>🛷 Not Quite Yet!</h1>
          <p>You haven’t completed the mission!</p>
          <button onClick={() => (window.location.href = '/map')} className="btn-primary">
            Return to Map
          </button>
        </div>
      </div>
    );
  }

  // Use stored finish_time_seconds — NO recalculation
  const totalSec = teamData.finish_time_seconds || 0;
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const timeStr = `${minutes}m ${seconds}s`;

  const bonusFromGifts = (teamData.bonus_points || 0) - (teamData.solved_bonus ? 50 : 0);
  const bonusFromRescue = teamData.solved_bonus ? 50 : 0;

  return (
    <div className="victory-wrapper">
      <div className="snow-overlay">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="snowflake"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
              opacity: Math.random() * 0.7 + 0.3,
            }}
          >
            ❄
          </div>
        ))}
      </div>

      {/* Centered Sleigh GIF — The Hero Visual */}
      <div className="sleigh-gif-container">
        <img
          src="/santa-deers-sleigh.gif"
          alt="Santa's sleigh launching with reindeer"
          className="sleigh-gif"
        />
      </div>

      <div className="victory-content">
        <h1 className="victory-title">🎉 Mission Accomplished!</h1>
        <p className="victory-subtitle">Santa’s sleigh is soaring through the night sky!</p>

        <div className="victory-stats">
          <div className="stat-card">
            <h3>Team</h3>
            <p>{teamData.name || 'Anonymous Elves'}</p>
          </div>

          <div className="stat-card">
            <h3>Time</h3>
            <p>{timeStr}</p>
          </div>

          <div className="stat-card">
            <h3>Total Score</h3>
            <p>{teamData.total_score || 0}</p>
          </div>

          <div className="stat-card">
            <h3>Accuracy</h3>
            <p>10/10</p>
          </div>

          <div className="stat-card">
            <h3>Bonus</h3>
            <p>+{teamData.bonus_points || 0}</p>
            {bonusFromGifts > 0 && <small>+{bonusFromGifts} from gifts</small>}
            {bonusFromRescue > 0 && <small>✨ +50 Reindeer Rescue!</small>}
          </div>
        </div>

        {teamData.solved_bonus && (
          <div className="golden-sleigh-badge">
            🏆 Golden Sleigh Award!
          </div>
        )}

        <button onClick={() => (window.location.href = '/map')} className="victory-btn">
          View Map
        </button>
      </div>
      
      <style>
        {`
        .victory-wrapper {
          min-height: 100vh;
          background: linear-gradient(180deg, #0c2e1c 0%, #1a3c2a 100%);
          color: white;
          font-family: 'Poppins', sans-serif;
          position: relative;
          overflow: hidden;
          padding: 2rem 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* Snow */
        .snow-overlay {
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
          text-shadow: 0 0 4px rgba(255,255,255,0.8);
        }
        @keyframes fall {
          to { transform: translateY(100vh) rotate(360deg); }
        }

        /* Sleigh GIF */
        .sleigh-gif-container {
          margin: 2rem 0;
          z-index: 2;
          display: flex;
          justify-content: center;
        }

        .sleigh-gif {
          max-height: 280px;
          width: auto;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(255, 215, 0, 0.6);
          filter: drop-shadow(0 8px 20px rgba(255, 107, 53, 0.5));
          animation: floatGif 3s ease-in-out infinite;
        }

        @keyframes floatGif {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }

        /* Content */
        .victory-content {
          text-align: center;
          z-index: 3;
          max-width: 900px;
          width: 100%;
        }
        .victory-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2rem, 6vw, 3rem);
          color: #ffd700;
          text-shadow: 0 0 15px rgba(255, 215, 0, 0.7);
          margin-bottom: 0.5rem;
        }
        .victory-subtitle {
          font-size: 1.2rem;
          opacity: 0.9;
          margin-bottom: 2rem;
        }

        .victory-stats {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 1.2rem;
          margin: 2rem 0;
        }
        .stat-card {
          background: rgba(0,0,0,0.3);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,215,0,0.2);
          padding: 1rem;
          border-radius: 12px;
          min-width: 110px;
        }
        .stat-card h3 {
          color: #ffd700;
          font-size: 1rem;
          margin: 0 0 0.5rem;
        }

        .golden-sleigh-badge {
          background: linear-gradient(45deg, #ffd700, #ff9800);
          color: #0c2e1c;
          font-weight: bold;
          padding: 0.6rem 1.8rem;
          border-radius: 50px;
          display: inline-block;
          margin: 1.5rem 0;
          font-size: 1.1rem;
          animation: badgeGlow 2s ease-in-out infinite;
          box-shadow: 0 4px 15px rgba(255, 215, 0, 0.5);
        }
        @keyframes badgeGlow {
          0%, 100% { box-shadow: 0 0 10px rgba(255,215,0,0.6); }
          50% { box-shadow: 0 0 25px rgba(255,215,0,0.9); }
        }

        .victory-btn {
          padding: 0.9rem 2.2rem;
          font-size: 1.1rem;
          font-weight: 700;
          border-radius: 50px;
          background: linear-gradient(135deg, #ffd700 0%, #ff6b35 100%);
          color: #0a1628;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(255, 215, 0, 0.5);
        }

        .victory-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(255, 215, 0, 0.7);
        }

        .victory-loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          gap: 1.5rem;
        }
        .victory-loader p {
          font-family: 'Mountains of Christmas', cursive;
          color: #ffd700;
          font-size: 1.4rem;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .victory-title { font-size: 2.2rem; }
          .stat-card { min-width: 90px; padding: 0.8rem; }
          .sleigh-gif { max-height: 220px; }
        }

        @media (max-width: 480px) {
          .victory-title { font-size: 1.8rem; }
          .victory-subtitle { font-size: 1rem; }
          .stat-card { min-width: 80px; padding: 0.7rem; font-size: 0.9rem; }
          .sleigh-gif { max-height: 180px; }
          .golden-sleigh-badge { padding: 0.5rem 1.5rem; font-size: 1rem; }
        }
      `}
      </style>
    </div>
  );
};

export default VictoryPage;