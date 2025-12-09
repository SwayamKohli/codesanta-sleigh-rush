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

      const {  data, error } = await supabase
        .from('santa_teams')
        .select('name, finish_time_seconds, bonus_points, solved_bonus, is_finished')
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
      <div className="victory-container">
        <div className="victory-loader">Preparing sleigh for launch...</div>
      </div>
    );
  }

  if (!teamData) {
    return (
      <div className="victory-container">
        <div className="victory-error">You haven't completed the mission yet!</div>
        <button onClick={() => window.location.href = '/map'} className="victory-btn">
          Return to Map
        </button>
      </div>
    );
  }

  // Format time: 1245 sec → "20m 45s"
  const totalSec = teamData.finish_time_seconds || 0;
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const timeStr = `${minutes}m ${seconds}s`;

  const totalProblems = 10;
  const bonusFromGifts = (teamData.bonus_points || 0) - (teamData.solved_bonus ? 50 : 0);
  const bonusFromRescue = teamData.solved_bonus ? 50 : 0;

  return (
    <div className="victory-container">
      <div className="victory-header">
        <h1>🎉 Mission Accomplished!</h1>
        <p>Santa's sleigh is ready for Christmas Eve!</p>
      </div>

      <div className="sleigh-animation">
        <div className="sleigh">🛷</div>
        <div className="stars">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="star" style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`
            }}></div>
          ))}
        </div>
      </div>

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
          <h3>Accuracy</h3>
          <p>10/{totalProblems}</p>
        </div>
        <div className="stat-card">
          <h3>Bonus Points</h3>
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

      <button onClick={() => window.location.href = '/map'} className="victory-btn">
        View Map
      </button>

      <style>{`
        .victory-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0c2e1c 0%, #1a3c2a 100%);
          color: white;
          padding: 1.5rem;
          font-family: 'Segoe UI', system-ui, sans-serif;
          text-align: center;
        }
        .victory-header h1 {
          font-size: 2.5rem;
          margin: 1rem 0 0.5rem;
          color: #ffd700;
        }
        .sleigh-animation {
          position: relative;
          height: 200px;
          margin: 2rem 0;
        }
        .sleigh {
          font-size: 4rem;
          animation: fly 8s infinite ease-in-out;
        }
        @keyframes fly {
          0%, 100% { transform: translateX(-100px) translateY(0); }
          50% { transform: translateX(calc(100vw - 200px)) translateY(-20px); }
        }
        .stars {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .star {
          position: absolute;
          width: 4px;
          height: 4px;
          background: white;
          border-radius: 50%;
          animation: twinkle 3s infinite;
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        .victory-stats {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin: 2rem 0;
        }
        .stat-card {
          background: rgba(0,0,0,0.3);
          padding: 1rem;
          border-radius: 10px;
          min-width: 120px;
        }
        .stat-card h3 {
          margin: 0 0 0.5rem;
          color: #ffd700;
          font-size: 1rem;
        }
        .golden-sleigh-badge {
          background: linear-gradient(45deg, #ffd700, #ff9800);
          color: #0c2e1c;
          font-weight: bold;
          padding: 0.5rem 1.5rem;
          border-radius: 50px;
          display: inline-block;
          margin: 1rem 0;
          animation: pulse 2s infinite;
        }
        .victory-btn {
          background: #ffd700;
          color: #0c2e1c;
          border: none;
          padding: 0.8rem 2rem;
          border-radius: 50px;
          font-weight: bold;
          font-size: 1.1rem;
          cursor: pointer;
          margin-top: 1rem;
        }
        .victory-loader, .victory-error {
          padding: 2rem;
        }
      `}</style>
    </div>
  );
};

export default VictoryPage;