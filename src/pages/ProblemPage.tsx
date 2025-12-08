import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { submitAnswer } from '../services/problem';
import { useProblemProgress } from '../hooks/useProblemProgress';
import type { SantaProblemMeta } from '../types';

const ProblemPage: React.FC = () => {
  const { stage, index } = useParams<{ stage: string; index: string }>();
  const navigate = useNavigate();

  // Problem content state
  const [problem, setProblem] = useState<SantaProblemMeta | null>(null);

  // Answer state
  const [answer, setAnswer] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  // User feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Hint state
  const [hintUsed, setHintUsed] = useState<'santa' | 'grinch' | null>(null);
  const [showSantaHint, setShowSantaHint] = useState(false);
  const [showGrinchHint, setShowGrinchHint] = useState(false);

  // Attempt history for this stage
  const { attempts } = useProblemProgress(stage!);

  /**
   * Loads the problem metadata when the stage/index changes.
   */
  useEffect(() => {
    const fetchProblem = async () => {
      if (!stage || !index) return;

      const { data, error } = await supabase
        .from('santa_problem_meta')
        .select('*')
        .eq('stage_id', stage)
        .eq('index', parseInt(index))
        .single();

      if (error) {
        console.error('Problem fetch error:', error);
        setFeedback({ type: 'error', message: 'Problem not found' });
        return;
      }

      setProblem(data as SantaProblemMeta);
    };

    fetchProblem();
  }, [stage, index]);

  /**
   * Activates the Santa or Grinch hint.
   */
  const handleHint = (type: 'santa' | 'grinch') => {
    if (hintUsed) return;

    if (type === 'santa') {
      setShowSantaHint(true);
      setHintUsed('santa');
    } else {
      setShowGrinchHint(true);
      setHintUsed('grinch');
    }
  };

  /**
   * Submits an answer for the current problem.
   */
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

    const { correct, nextUnlocked } = result.result;

    if (correct) {
      setFeedback({
        type: 'success',
        message: "✅ Correct! Fixing the Grinch's mischief...",
      });

      // Notify other components (map) that progress has updated
      window.dispatchEvent(new Event('progress-updated'));

      // Auto-advance to next problem
      setTimeout(() => {
        const nextIndex = parseInt(index!) + 1;
        const maxIndex =
          stage === 'candyhouse' || stage === 'snowflake' || stage === 'barn'
            ? 3
            : 1;

        // Continue within stage or move to next unlocked stage
        if (nextIndex <= maxIndex) {
          navigate(`/problem/${stage}/${nextIndex}`);
        } else if (nextUnlocked) {
          navigate(`/problem/${nextUnlocked}/1`);
        } else {
          navigate('/map');
        }
      }, 1500);
    } else {
      setFeedback({ type: 'error', message: '❌ Incorrect. Try again!' });
    }

    setSubmitting(false);
  };

  if (!problem) {
    return (
      <div className="problem-container">
        <div className="problem-loader">Loading challenge...</div>
      </div>
    );
  }

  // Stage-specific hints
  const santaHint =
    stage === 'candyhouse'
      ? 'Consider adding all numbers.'
      : stage === 'snowflake'
      ? 'Track the maximum sum as you progress.'
      : stage === 'barn'
      ? 'Walk through the function step by step.'
      : 'Combine your previous results carefully.';

  const grinchHint =
    stage === 'candyhouse'
      ? 'Maybe the answer is 42?'
      : stage === 'snowflake'
      ? 'Just pick the biggest number!'
      : stage === 'barn'
      ? 'Recursion? Just guess!'
      : 'Multiply everything by 7. Trust me.';

  return (
    <div className="problem-container">
      <div className="problem-header">
        <button onClick={() => navigate('/map')} className="problem-back-btn">
          🗺️ Map
        </button>
        <h1 className="problem-title">{problem.title}</h1>
      </div>

      <div className="problem-content">
        <div className="problem-narrative">{problem.narrative}</div>

        {problem.input_data && (
          <div className="problem-input">
            <strong>Input:</strong> <code>{problem.input_data}</code>
          </div>
        )}

        <div className="problem-answer-section">
          {/* Multiple choice */}
          {problem.answer_format === 'multiple_choice' && problem.choices ? (
            <div className="problem-mc">
              {problem.choices.map((choice, i) => (
                <button
                  key={i}
                  className={`problem-mc-btn ${selectedChoice === choice ? 'selected' : ''}`}
                  onClick={() => setSelectedChoice(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
              className="problem-input-box"
              disabled={submitting}
            />
          )}

          {/* Hint buttons */}
          <div className="problem-hints">
            <button
              className="problem-hint-btn santa"
              onClick={() => handleHint('santa')}
              disabled={!!hintUsed || submitting}
            >
              🎅 Santa's Bag
            </button>

            <button
              className="problem-hint-btn grinch"
              onClick={() => handleHint('grinch')}
              disabled={!!hintUsed || submitting}
            >
              🎄 Grinch's Interference
            </button>
          </div>

          {showSantaHint && (
            <div className="problem-hint-content santa">
              <strong>Santa whispers:</strong> {santaHint}
            </div>
          )}

          {showGrinchHint && (
            <div className="problem-hint-content grinch">
              <strong>The Grinch cackles:</strong> {grinchHint}
            </div>
          )}
        </div>

        {/* Recent attempts */}
        {attempts.length > 0 && (
          <div className="problem-attempts">
            <strong>Past attempts:</strong>
            {attempts.slice(0, 3).map((att, i) => (
              <div key={i} className={att.is_correct ? 'success' : 'error'}>
                {att.submitted_answer} ({att.is_correct ? '✓' : '✗'})
              </div>
            ))}
          </div>
        )}

        {/* Feedback */}
        {feedback && (
          <div className={`problem-feedback ${feedback.type}`}>
            {feedback.message}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting || (!answer && !selectedChoice)}
          className="problem-submit-btn"
        >
          {submitting ? 'Submitting...' : '🎅 Submit Fix'}
        </button>
      </div>

      {/* Styles */}
      <style>{`
        /* Container */
        .problem-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #1a3c2a 0%, #0c2e1c 100%);
          color: white;
          padding: 1.5rem;
          font-family: 'Segoe UI', system-ui, sans-serif;
        }

        /* Header */
        .problem-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .problem-back-btn {
          background: none;
          border: none;
          color: #ffd700;
          font-size: 1.2rem;
          cursor: pointer;
        }
        .problem-title {
          font-size: 1.8rem;
          margin: 0;
        }

        /* Narrative */
        .problem-narrative {
          font-size: 1.1rem;
          line-height: 1.6;
          margin-bottom: 1.2rem;
          background: rgba(0,0,0,0.2);
          padding: 1rem;
          border-radius: 8px;
        }

        /* Input */
        .problem-input {
          margin-bottom: 1.5rem;
          font-family: monospace;
        }
        .problem-input-box {
          width: 100%;
          padding: 0.8rem;
          font-size: 1.1rem;
          border: 2px solid #4caf50;
          border-radius: 6px;
          background: #0d251a;
          color: white;
          margin-bottom: 1.2rem;
        }

        /* Multiple choice */
        .problem-mc {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          margin-bottom: 1.2rem;
        }
        .problem-mc-btn {
          padding: 0.8rem;
          font-size: 1.1rem;
          background: #333;
          color: white;
          border: 2px solid #555;
          border-radius: 6px;
          cursor: pointer;
          text-align: left;
        }
        .problem-mc-btn.selected {
          background: #2e7d32;
          border-color: #4caf50;
        }

        /* Hints */
        .problem-hints {
          display: flex;
          gap: 1rem;
          margin: 1rem 0;
        }
        .problem-hint-btn {
          flex: 1;
          padding: 0.6rem;
          border: none;
          border-radius: 6px;
          font-weight: bold;
          cursor: pointer;
        }
        .problem-hint-btn.santa {
          background: #ffd700;
          color: #0c2e1c;
        }
        .problem-hint-btn.grinch {
          background: #d32f2f;
          color: white;
        }
        .problem-hint-content {
          padding: 0.8rem;
          margin: 1rem 0;
          border-radius: 6px;
          font-style: italic;
        }
        .problem-hint-content.santa {
          background: rgba(255, 215, 0, 0.2);
          border-left: 4px solid #ffd700;
        }
        .problem-hint-content.grinch {
          background: rgba(211, 47, 47, 0.2);
          border-left: 4px solid #d32f2f;
        }

        /* Past attempts */
        .problem-attempts {
          margin-top: 1rem;
          font-size: 0.9rem;
        }
        .problem-attempts .success {
          color: #a5d6a7;
        }
        .problem-attempts .error {
          color: #ffcdd2;
        }

        /* Feedback */
        .problem-feedback {
          padding: 0.8rem;
          margin: 1rem 0;
          border-radius: 6px;
          font-weight: bold;
        }
        .problem-feedback.success {
          background: rgba(46, 125, 50, 0.3);
          color: #a5d6a7;
        }
        .problem-feedback.error {
          background: rgba(211, 47, 47, 0.3);
          color: #ffcdd2;
        }

        /* Submit */
        .problem-submit-btn {
          width: 100%;
          padding: 0.9rem;
          background: #ffd700;
          color: #0c2e1c;
          border: none;
          border-radius: 6px;
          font-size: 1.1rem;
          font-weight: bold;
          cursor: pointer;
          margin-top: 1rem;
        }
        .problem-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .problem-loader {
          text-align: center;
          padding: 2rem;
        }
      `}</style>
    </div>
  );
};

export default ProblemPage;