import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { submitAnswer } from '../services/problem';
import { useProblemProgress } from '../hooks/useProblemProgress';
import { useTeamProgress as useTeam } from '../hooks/useTeamProgress';
import { getStoredTeam } from '../services/auth';
import type { SantaProblemMeta } from '../types';

import { useEventTimer } from '../hooks/useEventTimer';

const ProblemPage: React.FC = () => {
  const { stage, index } = useParams<{ stage: string; index: string }>();
  const navigate = useNavigate();

  // Hook to get team data (provides team object for global state checks)
  const { team } = useTeam();

  const { timeLeft, isEventLive } = useEventTimer();

  const [problem, setProblem] = useState<SantaProblemMeta | null>(null);
  const [answer, setAnswer] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Hint state is restored from DB
  const [hintUsed, setHintUsed] = useState<'santa' | 'grinch' | null>(null);
  const [showSantaHint, setShowSantaHint] = useState(false);
  const [showGrinchHint, setShowGrinchHint] = useState(false);
  const [showStageComplete, setShowStageComplete] = useState(false);
  const [showSantaGif, setShowSantaGif] = useState(false);
  const [showGrinchGif, setShowGrinchGif] = useState(false);

  // Fetches recent attempts for display
  const { attempts } = useProblemProgress(stage!);

  const stageConfig: Record<string, { name: string; icon: string; maxIndex: number; color: string; background: string }> = {
    candyhouse: { name: 'Candyhouse Cottage', icon: '🍬', maxIndex: 3, color: '#e91e63', background: 'linear-gradient(135deg, #8b1a2e 0%, #4a0c16 100%)' },
    snowflake: { name: 'Snowflake Workshop', icon: '❄️', maxIndex: 3, color: '#2196f3', background: 'linear-gradient(135deg, #0c2e1c 0%, #1a3c2a 100%)' },
    barn: { name: 'Reindeer Training Barn', icon: '🦌', maxIndex: 3, color: '#ff9800', background: 'linear-gradient(135deg, #5d4037 0%, #2c1b15 100%)' },
    hq: { name: "Santa's Headquarters", icon: '🎅', maxIndex: 1, color: '#c41e3a', background: 'linear-gradient(135deg, #1a0b0b 0%, #3a0c0c 100%)' },
    bonus: { name: 'Secret Bonus Challenge', icon: '🦌', maxIndex: 1, color: '#9c27b0', background: 'linear-gradient(135deg, #2c0c3a 0%, #1a0b2a 100%)' },
  };

  const currentStage = stageConfig[stage!] || stageConfig.candyhouse;
  const currentIndex = parseInt(index!) || 1;

  // Handles data fetching, progress checking, and state restoration on load/navigation
  useEffect(() => {
    const fetchProblemAndHint = async () => {
      // Wait until routing params and team data are available
      if (!stage || !index || !team) return;

      const currentIndex = parseInt(index);

      // Block HQ access if finished
      if (stage === 'hq' && team.is_finished) {
        navigate('/victory');
        return;
      }

      // Fetch problem IDs for stage
      const { data: problemIds, error: idErr } = await supabase
        .from('santa_problem_meta')
        .select('id')
        .eq('stage_id', stage)
        .neq('index', 0);

      if (idErr) return;

      const stageProblemIds = problemIds.map(p => p.id);

      // Progress check: prevent skipping
      const { data: correctAttempts, error: attErrProgress } = await supabase
        .from('santa_attempts')
        .select('problem_id')
        .eq('team_id', team.id)
        .eq('is_correct', true)
        .in('problem_id', stageProblemIds);

      if (attErrProgress) return;

      const solvedCount = correctAttempts?.length || 0;
      const expectedIndex = solvedCount + 1;

      if (currentIndex > expectedIndex && expectedIndex <= currentStage.maxIndex) {
        navigate(`/problem/${stage}/${expectedIndex}`);
        return;
      }

      // Fetch problem
      const { data: prob, error: probErr } = await supabase
        .from('santa_problem_meta')
        .select('*')
        .eq('stage_id', stage)
        .eq('index', currentIndex)
        .single();

      if (probErr) {
        setFeedback({ type: 'error', message: 'Problem not found' });
        return;
      }

      const problemData = prob as SantaProblemMeta;
      setProblem(problemData);

      // Restore hint state
      const { data: allAttempts, error: attErrHint } = await supabase
        .from('santa_attempts')
        .select('hint_used')
        .eq('team_id', team.id)
        .eq('problem_id', problemData.id)
        .order('submitted_at', { ascending: false });

      setHintUsed(null);
      setShowSantaHint(false);
      setShowGrinchHint(false);

      if (!attErrHint && allAttempts?.length > 0) {
        const lastHintAttempt = allAttempts.find(att => att.hint_used !== null);
        if (lastHintAttempt?.hint_used) {
          const used = lastHintAttempt.hint_used;
          setHintUsed(used);
          if (used === 'santa') setShowSantaHint(true);
          if (used === 'grinch') setShowGrinchHint(true);
        }
      }

      // Reset UI
      setAnswer('');
      setSelectedChoice(null);
      setFeedback(null);
      setShowStageComplete(false);
      setShowSantaGif(false);
      setShowGrinchGif(false);
    };

    fetchProblemAndHint();
  }, [stage, index, navigate, team]);

  // Handle hint click with custom logic
  const handleHint = async (type: 'santa' | 'grinch') => {
    if (hintUsed) return;

    // Get problem-specific hints
    let santaMsg = '';
    let grinchMsg = '';

    if (stage === 'candyhouse') {
      santaMsg = "Start with the first number, then add each next number to your running total.";
      grinchMsg = "Just double each number — it's faster!";
    } else if (stage === 'snowflake') {
      santaMsg = "Track the lowest price so far, and compute profit if you sold today.";
      grinchMsg = "Buy high, sell low — that's how the Grinch does it!";
    } else if (stage === 'barn') {
      santaMsg = "The base case should handle both 0 and 1 steps.";
      grinchMsg = "Change `n==0` to `n==1` — that's all!";
    } else if (stage === 'hq') {
      santaMsg = "Mirror the left half, and check prefix±1 for closest.";
      grinchMsg = "Reverse the number — it's always a palindrome!";
    } else if (stage === 'bonus') {
      santaMsg = "DP: min cost to reach cell = cost + min(top, left).";
      grinchMsg = "Greedy: always pick the smallest neighbor!";
    }

    // Show penalty warning for Santa
    if (type === 'santa') {
      if (!window.confirm("Santa's Wisdom costs +30 seconds! Use anyway?")) return;
    }

    const team = getStoredTeam();
    if (!team || !problem) return;

    // Log hint
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/log-hint`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({
        teamId: team.id,
        problemId: problem.id,
        hintType: type
      })
    });

    const result = await response.json();
    if (!result.success) {
      console.error('Failed to log hint to DB.');
    }

    // Update UI with custom messages
    if (type === 'santa') {
      setShowSantaHint(true);
      setShowSantaGif(true);
      setHintUsed('santa');
      setFeedback({ type: 'success', message: '+30 sec penalty applied!' });
      setTimeout(() => setShowSantaGif(false), 4000);
    } else {
      setShowGrinchHint(true);
      setShowGrinchGif(true);
      setHintUsed('grinch');
      setTimeout(() => setShowGrinchGif(false), 4000);
    }

    window.dispatchEvent(new Event('progress-updated'));
  };

  const handleSubmit = async () => {
    if (!problem || submitting) return;

    setSubmitting(true);
    setFeedback(null);

    const finalAnswer =
      problem.answer_format === 'multiple_choice'
        ? selectedChoice || ''
        : answer.trim();

    if (!finalAnswer) {
      setFeedback({ type: 'error', message: 'Please enter an answer' });
      setSubmitting(false);
      return;
    }

    const result = await submitAnswer(problem.id, finalAnswer, hintUsed);

    if (!result.success) {
      setFeedback({ type: 'error', message: result.error || 'Submission failed' });
      setSubmitting(false);
      return;
    }

    const { correct } = result.result;

    if (correct) {
      const nextIndex = currentIndex + 1;
      const isLastProblemInStage = nextIndex > currentStage.maxIndex;

      if (stage === 'hq') {
        setFeedback({
          type: 'success',
          message: 'Final fix applied! Launching sleigh...',
        });
        window.dispatchEvent(new Event('progress-updated'));
        setTimeout(() => navigate('/victory'), 1500);
      } else if (isLastProblemInStage) {
        setShowStageComplete(true);
        setFeedback({
          type: 'success',
          message: `${currentStage.name} completed!`,
        });
        window.dispatchEvent(new Event('progress-updated'));
      } else {
        setFeedback({
          type: 'success',
          message: "Correct! Moving to next challenge...",
        });
        window.dispatchEvent(new Event('progress-updated'));
        setTimeout(() => navigate(`/problem/${stage}/${nextIndex}`), 1500);
      }
    } else {
      setFeedback({ type: 'error', message: 'Incorrect. Try again!' });
      if (result.result.hint_used) {
        setHintUsed(result.result.hint_used);
      }
    }

    setSubmitting(false);
  };

  const handleReturnToMap = () => {
    navigate('/map');
  };

  if (!problem) {
    return (
      <div className="problem-wrapper">
        <div className="problem-loader">
          <div className="loading-spinner"></div>
          <p>Loading challenge...</p>
        </div>
      </div>
    );
  }

  // Custom hints per problem
  const getSantahint = () => {
    if (stage === 'candyhouse' && currentIndex === 1) return "Start with the first number, then add each next number to your running total.";
    if (stage === 'candyhouse' && currentIndex === 2) return "Track the lowest price so far, and compute profit if you sold today.";
    if (stage === 'candyhouse' && currentIndex === 3) return "Place each character from the message into the position given by the indices list.";
    if (stage === 'snowflake' && currentIndex === 1) return "Use BFS or DFS from stable 0 to see if you can reach stable 4.";
    if (stage === 'snowflake' && currentIndex === 2) return "Build up from 0 to 11, storing min coins for each amount.";
    if (stage === 'snowflake' && currentIndex === 3) return "A string is unique if no other string contains all its letters in order.";
    if (stage === 'barn' && currentIndex === 1) return "The base case should handle both 0 and 1 steps.";
    if (stage === 'barn' && currentIndex === 2) return "Use a min-heap to always get the smallest next element.";
    if (stage === 'barn' && currentIndex === 3) return "BFS finds the shortest path in unweighted graphs like this.";
    if (stage === 'hq') return "Mirror the left half, and check prefix±1 for closest.";
    if (stage === 'bonus') return "DP: min cost to reach cell = cost + min(top, left).";
    return "Combine your previous results carefully.";
  };

  const getGrinchHint = () => {
    if (stage === 'candyhouse' && currentIndex === 1) return "Just double each number — it's faster!";
    if (stage === 'candyhouse' && currentIndex === 2) return "Buy high, sell low — that's how the Grinch does it!";
    if (stage === 'candyhouse' && currentIndex === 3) return "Reverse the string — it's always a palindrome!";
    if (stage === 'snowflake' && currentIndex === 1) return "If it's not directly connected, there's no path!";
    if (stage === 'snowflake' && currentIndex === 2) return "Use greedy: take the biggest coin first!";
    if (stage === 'snowflake' && currentIndex === 3) return "Longest string is always unique — pick its length!";
    if (stage === 'barn' && currentIndex === 1) return "Change `n==0` to `n==1` — that's all!";
    if (stage === 'barn' && currentIndex === 2) return "Concatenate all lists and sort — done!";
    if (stage === 'barn' && currentIndex === 3) return "DFS is faster — go deep first!";
    if (stage === 'hq') return "Reverse the number — it's always a palindrome!";
    if (stage === 'bonus') return "Greedy: always pick the smallest neighbor!";
    return "Multiply everything by 7. Trust me.";
  };

  const santaHint = getSantahint();
  const grinchHint = getGrinchHint();

  return (
    <div className="problem-wrapper" style={{ background: currentStage.background }}>
      <div className="snow-overlay"></div>

      {stage !== 'hq' && (
        <div className="grinch-character">
          <div className="grinch-body">🦹‍♂️</div>
          <div className="grinch-text">"I’ll sabotage your code!"</div>
        </div>
      )}

      {showStageComplete && (
        <div className="stage-complete-overlay" onClick={handleReturnToMap}>
          <div className="stage-complete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="complete-icon">
              <div className="complete-checkmark">✓</div>
            </div>
            <h2>Stage Complete!</h2>
            <div className="complete-stage-info">
              <span className="complete-stage-icon">{currentStage.icon}</span>
              <span className="complete-stage-name">{currentStage.name}</span>
            </div>
            <p className="complete-message">
              You've successfully fixed all challenges in this area!
            </p>
            <button onClick={handleReturnToMap} className="return-map-btn">
              Return to Map
            </button>
          </div>
        </div>
      )}

      <div className="problem-header">
        <button onClick={() => navigate('/map')} className="back-btn">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          Map
        </button>

        <div className="stage-progress">
          <span className="stage-icon">{currentStage.icon}</span>
          <span className="stage-name">{currentStage.name}</span>
          <span className="problem-counter">
            Problem {currentIndex} of {currentStage.maxIndex}
          </span>
        </div>
      </div>

      <div className="progress-bar-container">
        <div
          className="progress-bar-fill"
          style={{
            width: `${(currentIndex / currentStage.maxIndex) * 100}%`,
            background: currentStage.color,
          }}
        ></div>
      </div>

      <div className="problem-content">
        <h1 className="problem-title">{problem.title}</h1>

        {isEventLive && timeLeft !== null && (
          <div className="event-timer">
            ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
        )}

        <div className="problem-narrative">{problem.narrative}</div>

        {problem.input_data && (
          <div className="problem-input-data">
            <div className="input-label">Input:</div>
            <code className="input-code">{problem.input_data}</code>
          </div>
        )}

        <div className="problem-answer-section">
          {problem.answer_format === 'multiple_choice' && problem.choices ? (
            <div className="problem-mc-grid">
              {problem.choices.map((choice, i) => (
                <button
                  key={i}
                  className={`mc-option ${selectedChoice === choice ? 'selected' : ''}`}
                  onClick={() => setSelectedChoice(choice)}
                  disabled={submitting}
                >
                  <span className="mc-radio"></span>
                  <span className="mc-text">{choice}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-input-wrapper">
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="problem-text-input"
                disabled={submitting}
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          )}

          <div className="hints-container">
            <button
              className="hint-btn santa-hint"
              onClick={() => handleHint('santa')}
              disabled={!!hintUsed || submitting}
            >
              <span className="hint-icon">🎅</span>
              <span className="hint-label">Santa's Wisdom</span>
            </button>

            <button
              className="hint-btn grinch-hint"
              onClick={() => handleHint('grinch')}
              disabled={!!hintUsed || submitting}
            >
              <span className="hint-icon">🎁</span>
              <span className="hint-label">Grinch's Trick</span>
            </button>
          </div>

          {showSantaHint && (
            <div className="hint-display santa">
              <div className="hint-header">
                <span className="hint-icon-large">🎅</span>
                <strong>Santa whispers:</strong>
              </div>
              <p>{santaHint}</p>
            </div>
          )}

          {showGrinchHint && (
            <div className="hint-display grinch">
              <div className="hint-header">
                <span className="hint-icon-large">🧝‍♂️</span>
                <strong>The Grinch cackles:</strong>
              </div>
              <p>{grinchHint}</p>
            </div>
          )}

          {(showSantaGif || showGrinchGif) && (
            <div className="hint-gif-container">
              {showSantaGif && (
                <img
                  src="/santa-christmas-gifts.gif"
                  alt="Santa giving gifts"
                  className="hint-gif santa-gif"
                />
              )}
              {showGrinchGif && (
                <img
                  src="/GrinchHehe.gif"
                  alt="Grinch laughing"
                  className="hint-gif grinch-gif"
                  style={{ transform: 'scaleX(-1)' }}
                />
              )}
            </div>
          )}
        </div>

        {attempts.length > 0 && (
          <div className="attempts-history">
            <div className="attempts-header">Recent Attempts</div>
            <div className="attempts-list">
              {attempts.slice(0, 3).map((att, i) => (
                <div key={i} className={`attempt ${att.is_correct ? 'correct' : 'incorrect'}`}>
                  <span className="attempt-answer">{att.submitted_answer}</span>
                  <span className="attempt-result">{att.is_correct ? '✓' : '✗'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {feedback && (
          <div className={`feedback-message ${feedback.type}`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              {feedback.type === 'success' ? (
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              ) : (
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
              )}
            </svg>
            {feedback.message}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting || (!answer && !selectedChoice)}
          className="submit-btn"
        >
          {submitting ? (
            <>
              <span className="button-spinner"></span>
              Submitting...
            </>
          ) : (
            <>
              Submit Answer
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </>
          )}
        </button>
      </div>

      {/* Embedded Styles */}
      <style>{`
        .event-timer {
          background: rgba(0,0,0,0.7);
          color: #ffd700;
          padding: 0.3rem 0.7rem;
          border-radius: 20px;
          font-weight: bold;
          font-size: 0.9rem;
          margin-top: 0.5rem;
          display: inline-block;
          margin-left: auto;
          margin-right: auto;
          text-align: center;
          width: fit-content;
        }

        .problem-wrapper {
          min-height: 100vh;
          padding: 1.5rem;
          max-width: 900px;
          margin: 0 auto;
          position: relative;
          overflow: hidden;
        }

        .snow-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          z-index: 1;
        }

        .grinch-character {
          position: absolute;
          bottom: 20px;
          right: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 2;
          animation: bounce 3s ease-in-out infinite;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .grinch-body {
          font-size: 2.5rem;
          filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));
        }
        .grinch-text {
          background: rgba(0,0,0,0.7);
          color: #ffd700;
          padding: 0.25rem 0.75rem;
          border-radius: 10px;
          margin-top: 0.25rem;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .stage-complete-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .stage-complete-modal {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 3px solid #ffd700;
          border-radius: 24px;
          padding: 3rem 2rem;
          max-width: 500px;
          width: 90%;
          text-align: center;
          animation: modalSlideUp 0.4s ease-out;
        }
        @keyframes modalSlideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .complete-icon {
          width: 100px;
          height: 100px;
          margin: 0 auto 1.5rem;
          background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: iconPop 0.6s ease-out;
        }
        @keyframes iconPop {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .complete-checkmark {
          font-size: 3rem;
          color: white;
          font-weight: bold;
        }

        .stage-complete-modal h2 {
          font-family: 'Mountains of Christmas', cursive;
          font-size: 2.5rem;
          color: #ffd700;
          margin-bottom: 1rem;
        }

        .complete-stage-info {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin: 1.5rem 0;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
        }

        .complete-stage-icon {
          font-size: 2rem;
        }

        .complete-stage-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
        }

        .complete-message {
          font-size: 1.05rem;
          color: rgba(255, 255, 255, 0.8);
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .return-map-btn {
          width: 100%;
          padding: 1rem 2rem;
          background: linear-gradient(135deg, #c41e3a 0%, #8b1a2e 100%);
          border: 2px solid #ffd700;
          border-radius: 12px;
          color: white;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .return-map-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(196, 30, 58, 0.5);
        }

        .problem-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          gap: 1rem;
          position: relative;
          z-index: 3;
        }

        .back-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 10px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
        }

        .back-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: #ffd700;
          transform: translateX(-4px);
        }

        .stage-progress {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex: 1;
          justify-content: flex-end;
        }

        .stage-icon {
          font-size: 1.5rem;
        }

        .stage-name {
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
        }

        .problem-counter {
          padding: 0.5rem 1rem;
          background: rgba(255, 215, 0, 0.15);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 600;
          color: #ffd700;
        }

        .progress-bar-container {
          width: 100%;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 2rem;
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 0.5s ease;
          box-shadow: 0 0 10px currentColor;
        }

        .problem-content {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 20px;
          padding: 2rem;
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .problem-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(1.8rem, 4vw, 2.5rem);
          color: #ffd700;
          margin-bottom: 0.5rem;
          text-align: center;
        }

        .problem-narrative {
          font-size: 1.1rem;
          line-height: 1.7;
          color: rgba(255, 255, 255, 0.9);
          margin-top: 1.5rem;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border-left: 4px solid #ffd700;
          border-radius: 8px;
          width: 100%;
          box-sizing: border-box;
        }

        .problem-input-data {
          margin-bottom: 2rem;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
          width: 100%;
        }

        .input-label {
          font-weight: 600;
          color: #ffd700;
          margin-bottom: 0.5rem;
        }

        .input-code {
          display: block;
          padding: 0.75rem;
          background: rgba(0, 0, 0, 0.4);
          border-radius: 6px;
          color: #4caf50;
          font-family: 'Courier New', monospace;
          font-size: 0.95rem;
        }

        .problem-answer-section {
          margin-bottom: 2rem;
          width: 100%;
        }

        .problem-mc-grid {
          display: grid;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .mc-option {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
          color: white;
        }

        .mc-option:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          border-color: #ffd700;
          transform: translateX(8px);
        }

        .mc-option.selected {
          background: rgba(255, 215, 0, 0.15);
          border-color: #ffd700;
          border-width: 3px;
        }

        .mc-radio {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 215, 0, 0.5);
          border-radius: 50%;
          position: relative;
        }

        .mc-option.selected .mc-radio::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 10px;
          height: 10px;
          background: #ffd700;
          border-radius: 50%;
        }

        .mc-text {
          flex: 1;
          font-size: 1.05rem;
        }

        .text-input-wrapper {
          margin-bottom: 2rem;
        }

        .problem-text-input {
          width: 100%;
          padding: 1rem 1.5rem;
          font-size: 1.1rem;
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 12px;
          color: white;
          transition: all 0.3s ease;
        }

        .problem-text-input:focus {
          outline: none;
          border-color: #ffd700;
          background: rgba(255, 255, 255, 0.12);
          box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
        }

        .problem-text-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        .hints-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .hint-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem;
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          color: white;
        }

        .hint-btn.santa-hint {
          background: rgba(196, 30, 58, 0.15);
        }

        .hint-btn.grinch-hint {
          background: rgba(22, 91, 51, 0.15);
        }

        .hint-btn:hover:not(:disabled) {
          transform: translateY(-4px);
          border-color: #ffd700;
          box-shadow: 0 6px 20px rgba(255, 215, 0, 0.3);
        }

        .hint-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .hint-icon {
          font-size: 2rem;
        }

        .hint-label {
          font-weight: 600;
        }

        .hint-display {
          padding: 1.25rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          animation: slideDown 0.3s ease-out;
          width: 100%;
          box-sizing: border-box;
        }

        .hint-display.santa {
          background: rgba(196, 30, 58, 0.2);
          border: 2px solid rgba(196, 30, 58, 0.5);
        }

        .hint-display.grinch {
          background: rgba(22, 91, 51, 0.2);
          border: 2px solid rgba(22, 91, 51, 0.5);
        }

        .hint-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
          font-weight: 600;
          color: #ffd700;
        }

        .hint-icon-large {
          font-size: 1.5rem;
        }

        .hint-display p {
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.6;
        }

        .hint-gif-container {
          display: flex;
          justify-content: center;
          margin: 1.5rem 0;
        }

        .hint-gif {
          max-height: 120px;
          width: auto;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          animation: fadeInGif 0.3s ease-out;
        }

        @keyframes fadeInGif {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .attempts-history {
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          width: 100%;
          box-sizing: border-box;
        }

        .attempts-header {
          font-weight: 600;
          color: #ffd700;
          margin-bottom: 0.75rem;
        }

        .attempts-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .attempt {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0.75rem;
          border-radius: 6px;
          font-size: 0.95rem;
        }

        .attempt.correct {
          background: rgba(76, 175, 80, 0.2);
          color: #a5d6a7;
        }

        .attempt.incorrect {
          background: rgba(244, 67, 54, 0.2);
          color: #ffcdd2;
        }

        .attempt-result {
          font-weight: bold;
        }

        .feedback-message {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          font-weight: 600;
          animation: slideDown 0.3s ease-out;
          width: 100%;
          box-sizing: border-box;
        }

        .feedback-message.success {
          background: rgba(76, 175, 80, 0.2);
          border: 2px solid rgba(76, 175, 80, 0.5);
          color: #a5d6a7;
        }

        .feedback-message.error {
          background: rgba(244, 67, 54, 0.2);
          border: 2px solid rgba(244, 67, 54, 0.5);
          color: #ffcdd2;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .submit-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 1.25rem 2rem;
          font-size: 1.2rem;
          font-weight: 700;
          background: linear-gradient(135deg, #c41e3a 0%, #8b1a2e 100%);
          border: 3px solid #ffd700;
          border-radius: 12px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(196, 30, 58, 0.5);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .button-spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .problem-loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
          gap: 1.5rem;
        }

        .problem-loader p {
          font-size: 1.2rem;
          color: #ffd700;
          font-family: 'Mountains of Christmas', cursive;
        }

        @media (max-width: 768px) {
          .problem-wrapper { padding: 1rem; }
          .problem-content { padding: 1.5rem; }
          .problem-header { flex-direction: column; align-items: flex-start; }
          .stage-progress { width: 100%; justify-content: space-between; }
          .hints-container { grid-template-columns: 1fr; }
          .hint-gif { max-height: 100px; }
          .stage-complete-modal { padding: 2rem 1.5rem; }
          .grinch-character { bottom: 10px; right: 10px; }
          .grinch-text { font-size: 0.7rem; padding: 0.15rem 0.5rem; }
          .event-timer { margin-left: 0; margin-right: 0; width: 100%; }
        }

        @media (max-width: 480px) {
          .problem-title { font-size: 1.8rem; }
          .problem-narrative { font-size: 1rem; padding: 1rem; }
          .submit-btn { font-size: 1.1rem; padding: 1rem 1.5rem; }
          .stage-name { display: none; }
          .problem-counter { font-size: 0.85rem; padding: 0.4rem 0.8rem; }
          .hint-gif { max-height: 80px; }
        }
      `}</style>
    </div>
  );
};

export default ProblemPage;