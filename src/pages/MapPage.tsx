import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTeamProgress } from '../hooks/useTeamProgress';

const MapPage: React.FC = () => {
  const { team, loading, error, refetch } = useTeamProgress();
  const navigate = useNavigate();

  const [giftCode, setGiftCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // BONUS BUTTON STATE
  const [showBonus, setShowBonus] = useState(false);

  useEffect(() => {
    if (team && team.unlocked_bonus && !team.solved_bonus) {
      setShowBonus(true);
    }
  }, [team]);

  const handleRedeem = async () => {
    const teamData = JSON.parse(localStorage.getItem('santa_team') || 'null');
    if (!teamData || !giftCode.trim()) {
      setRedeemFeedback({ type: 'error', message: 'No team or code provided' });
      return;
    }

    setRedeeming(true);
    setRedeemFeedback(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/redeem-gift-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          teamId: teamData.id,
          code: giftCode.trim()
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setRedeemFeedback({ type: 'success', message: `+${result.points} bonus points! 🎉` });
        setGiftCode('');
        if (refetch) await refetch();
      } else {
        setRedeemFeedback({ type: 'error', message: result.error || 'Invalid gift code' });
      }
    } catch (err) {
      console.error('Redeem error:', err);
      setRedeemFeedback({ type: 'error', message: 'Network error. Try again.' });
    } finally {
      setRedeeming(false);
    }
  };

  if (loading)
    return (
      <div className="map-container">
        <div className="map-loader">Loading Santa's Workshop...</div>
      </div>
    );

  if (error || !team)
    return (
      <div className="map-container">
        <div className="map-error">Error: {error || 'Team data unavailable'}</div>
        <button onClick={() => (window.location.href = '/login')} className="map-btn">
          Rejoin Workshop
        </button>
      </div>
    );

  const stages = [
    { id: 'candyhouse', name: 'Candyhouse Cottage' },
    { id: 'snowflake', name: 'Snowflake Workshop' },
    { id: 'barn', name: 'Reindeer Training Barn' },
    { id: 'hq', name: "Santa's Headquarters" },
  ];

  const getStageState = (stageId: string) => {
    if (stageId === team.current_stage) return 'active';
    const currentIndex = stages.findIndex((s) => s.id === team.current_stage);
    const stageIndex = stages.findIndex((s) => s.id === stageId);
    if (stageIndex < currentIndex) return 'completed';
    if (stageId === 'hq' && team.current_stage === 'barn') return 'unlocked';
    return 'locked';
  };

  const handleStageClick = (stageId: string) => {
    const state = getStageState(stageId);
    if (state === 'active' || state === 'unlocked') navigate(`/problem/${stageId}/1`);
  };

  return (
    <div className="map-container">
      <h1 className="map-title">🛷 CodeSanta's Sleigh Rush</h1>
      <p className="map-subtitle">Fix the Grinch's mischief and launch the sleigh!</p>

      {/* 🎁 Gift Code Section */}
      <div className="gift-code-section">
        <input
          type="text"
          value={giftCode}
          onChange={(e) => setGiftCode(e.target.value.toUpperCase().slice(0, 10))}
          placeholder="Enter Gift Code (e.g. SHINY123)"
          className="gift-code-input"
          disabled={redeeming}
        />
        <button onClick={handleRedeem} disabled={redeeming || !giftCode} className="gift-code-btn">
          {redeeming ? 'Redeeming...' : '🎁 Redeem'}
        </button>
        {redeemFeedback && (
          <div className={`gift-feedback ${redeemFeedback.type}`}>{redeemFeedback.message}</div>
        )}
      </div>

      {/* ⭐ BONUS BUTTON BELOW MAP */}
      {showBonus && (
        <div className="bonus-section">
          <button onClick={() => navigate('/problem/bonus/1')} className="bonus-btn">
            🦌 Secret Bonus: Reindeer Rescue!
          </button>
        </div>
      )}

      {/* Map Stages */}
      <div className="map-path">
        {stages.map((stage) => {
          const state = getStageState(stage.id);
          return (
            <div
              key={stage.id}
              className={`map-node map-node--${state}`}
              onClick={() => handleStageClick(stage.id)}
            >
              <div className="map-node-content">
                <div className="map-node-icon">
                  {stage.id === 'candyhouse' && '🍬'}
                  {stage.id === 'snowflake' && '❄️'}
                  {stage.id === 'barn' && '🦌'}
                  {stage.id === 'hq' && '🎅'}
                </div>
                <div className="map-node-label">{stage.name}</div>
              </div>
              {(state === 'completed' || state === 'unlocked') && <div className="map-node-glow"></div>}
            </div>
          );
        })}
      </div>

      <style>{`
        /* Container Styling */
        .map-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0c2e1c 0%, #1a3c2a 100%);
          color: white;
          padding: 1.5rem;
          font-family: 'Segoe UI', system-ui, sans-serif;
        }

        .map-title {
          text-align: center;
          font-size: 2.2rem;
          margin: 1rem 0 0.5rem;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }

        .map-subtitle {
          text-align: center;
          opacity: 0.9;
          margin-bottom: 2rem;
        }

        /* 🎁 Gift Code Styles */
        .gift-code-section {
          display: flex;
          gap: 0.5rem;
          max-width: 500px;
          margin: 0 auto 2rem;
        }

        .gift-code-input {
          flex: 1;
          padding: 0.6rem;
          border: 2px solid #4caf50;
          border-radius: 4px;
          background: #0d251a;
          color: white;
          font-size: 1rem;
        }

        .gift-code-btn {
          padding: 0.6rem 1rem;
          background: #ffd700;
          color: #0c2e1c;
          border: none;
          border-radius: 4px;
          font-weight: bold;
          cursor: pointer;
        }

        .gift-feedback {
          margin-top: 0.5rem;
          padding: 0.4rem;
          border-radius: 4px;
          font-size: 0.9rem;
        }

        .gift-feedback.success { background: rgba(46, 125, 50, 0.3); color: #a5d6a7; }
        .gift-feedback.error { background: rgba(211, 47, 47, 0.3); color: #ffcdd2; }

        /* ⭐ BONUS BUTTON */
        .bonus-section {
          text-align: center;
          margin-top: 2rem;
        }

        .bonus-btn {
          background: linear-gradient(45deg, #ff9800, #ff5722);
          color: white;
          border: none;
          padding: 0.8rem 1.5rem;
          border-radius: 50px;
          font-weight: bold;
          font-size: 1.1rem;
          cursor: pointer;
          animation: bonusPulse 2s infinite;
        }

        @keyframes bonusPulse {
          0% { box-shadow: 0 0 10px #ffcc80; }
          100% { box-shadow: 0 0 25px #ff9800; }
        }

        /* Map Path */
        .map-path {
          display: flex;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 1.5rem;
          max-width: 900px;
          margin: 0 auto;
        }

        .map-node {
          width: 140px;
          height: 140px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: not-allowed;
          position: relative;
          transition: transform 0.2s, filter 0.2s;
        }

        .map-node--locked {
          background: #3a3a3a;
          color: #666;
        }

        .map-node--completed {
          background: #2e7d32;
          color: white;
          cursor: pointer;
        }

        .map-node--active {
          background: #ffd700;
          color: #0c2e1c;
          cursor: pointer;
          transform: scale(1.05);
          box-shadow: 0 0 15px rgba(255, 215, 0, 0.6);
        }

        .map-node--unlocked {
          background: #1976d2;
          color: white;
          cursor: pointer;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 10px #90caf9; }
          100% { box-shadow: 0 0 25px #1976d2, 0 0 35px #1976d2; }
        }

        .map-node:hover:not(.map-node--locked) {
          filter: brightness(1.1);
        }

        .map-node-content {
          text-align: center;
          z-index: 2;
        }

        .map-node-icon {
          font-size: 2rem;
          margin-bottom: 0.3rem;
        }

        .map-node-label {
          font-size: 0.75rem;
          font-weight: 600;
        }

        .map-node-glow {
          position: absolute;
          top: -8px;
          left: -8px;
          right: -8px;
          bottom: -8px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(46, 125, 50, 0.4) 0%, transparent 70%);
          z-index: 1;
          animation: glow 3s infinite alternate;
        }

        @keyframes glow {
          0% { opacity: 0.6; }
          100% { opacity: 1; }
        }

        /* Loader & Error */
        .map-loader, .map-error {
          text-align: center;
          padding: 2rem;
        }

        .map-btn {
          background: #ffd700;
          color: #0c2e1c;
          border: none;
          padding: 0.5rem 1.5rem;
          border-radius: 4px;
          font-weight: bold;
          cursor: pointer;
          display: block;
          margin: 1rem auto;
        }
      `}</style>
    </div>
  );
};

export default MapPage;