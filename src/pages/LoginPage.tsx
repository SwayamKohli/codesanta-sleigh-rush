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
      navigate('/map');
    } else {
      setError(result.error || 'Unknown error');
    }
    setSubmitting(false);
  };

  return (
    <div className="login-container">
      <div className="login-background-ornaments">
        <div className="ornament ornament-1"></div>
        <div className="ornament ornament-2"></div>
        <div className="ornament ornament-3"></div>
      </div>

      <div className="login-content">
        <div className="login-header">
          <div className="santa-sleigh">
            <svg viewBox="0 0 64 64" width="80" height="80" fill="currentColor">
              <path d="M32 8c-4.4 0-8 3.6-8 8v8h16v-8c0-4.4-3.6-8-8-8z" fill="#c41e3a"/>
              <circle cx="20" cy="32" r="4" fill="#ffd700"/>
              <circle cx="44" cy="32" r="4" fill="#ffd700"/>
              <path d="M16 28h32v12H16z" fill="#165b33"/>
              <path d="M12 36c0 2.2 1.8 4 4 4h32c2.2 0 4-1.8 4-4" stroke="#ffd700" strokeWidth="2" fill="none"/>
            </svg>
          </div>
          <h1>CodeSanta's Sleigh Rush</h1>
          <p className="login-subtitle">Join Santa's Coding Workshop</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="joinCode" className="form-label">
              Team Join Code
            </label>
            <div className="input-wrapper">
              <input
                id="joinCode"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                placeholder="ELF123"
                maxLength={6}
                className="code-input"
                required
                disabled={submitting}
              />
              <div className="input-decoration"></div>
            </div>
            <p className="input-hint">Enter your 6-character team code</p>
          </div>

          {error && (
            <div className="error-message">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="submit-button"
          >
            {submitting ? (
              <>
                <span className="button-spinner"></span>
                Joining Workshop...
              </>
            ) : (
              <>
                Enter Workshop
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
                </svg>
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <div className="festive-lights">
            <span className="light light-red"></span>
            <span className="light light-gold"></span>
            <span className="light light-green"></span>
            <span className="light light-red"></span>
            <span className="light light-gold"></span>
          </div>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          padding: 2rem;
        }

        .login-background-ornaments {
          position: absolute;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .ornament {
          position: absolute;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          opacity: 0.15;
          animation: float 6s ease-in-out infinite;
        }

        .ornament-1 {
          background: radial-gradient(circle, #c41e3a, #8b1a2e);
          top: 10%;
          left: 15%;
          animation-delay: 0s;
        }

        .ornament-2 {
          background: radial-gradient(circle, #ffd700, #daa520);
          top: 70%;
          right: 20%;
          animation-delay: 2s;
        }

        .ornament-3 {
          background: radial-gradient(circle, #165b33, #0d3d22);
          bottom: 15%;
          left: 20%;
          animation-delay: 4s;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }

        .login-content {
          position: relative;
          z-index: 1;
          max-width: 480px;
          width: 100%;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          border: 2px solid rgba(255, 215, 0, 0.3);
          padding: 3rem 2.5rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          animation: slideDown 0.6s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .login-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .santa-sleigh {
          display: inline-block;
          color: #ffd700;
          margin-bottom: 1rem;
          animation: bounce 2s ease-in-out infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .login-header h1 {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2rem, 5vw, 2.8rem);
          color: #ffd700;
          margin: 0.5rem 0;
          text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
        }

        .login-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.8);
          margin-top: 0.5rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-weight: 600;
          font-size: 1rem;
          color: #ffd700;
          text-align: center;
        }

        .input-wrapper {
          position: relative;
        }

        .code-input {
          width: 100%;
          padding: 1rem 1.5rem;
          font-size: 1.5rem;
          font-weight: 700;
          text-transform: uppercase;
          text-align: center;
          letter-spacing: 0.3em;
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 12px;
          color: #fff;
          transition: all 0.3s ease;
          font-family: 'Courier New', monospace;
        }

        .code-input:focus {
          outline: none;
          border-color: #ffd700;
          background: rgba(255, 255, 255, 0.12);
          box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
        }

        .code-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .code-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
          letter-spacing: 0.2em;
        }

        .input-decoration {
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 3px;
          background: linear-gradient(90deg, #c41e3a, #ffd700, #165b33);
          transition: width 0.3s ease;
          border-radius: 2px;
        }

        .code-input:focus + .input-decoration {
          width: 100%;
        }

        .input-hint {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.6);
          text-align: center;
          margin-top: 0.25rem;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: rgba(196, 30, 58, 0.2);
          border: 2px solid rgba(196, 30, 58, 0.5);
          border-radius: 10px;
          color: #ff8a8a;
          font-size: 0.95rem;
          animation: shake 0.4s ease-in-out;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .error-message svg {
          flex-shrink: 0;
        }

        .submit-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem 2rem;
          font-size: 1.1rem;
          font-weight: 700;
          background: linear-gradient(135deg, #c41e3a 0%, #8b1a2e 100%);
          border: 2px solid #ffd700;
          border-radius: 12px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .submit-button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: left 0.5s ease;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(196, 30, 58, 0.5);
          border-color: #fff;
        }

        .submit-button:hover:not(:disabled)::before {
          left: 100%;
        }

        .submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .button-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .login-footer {
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 215, 0, 0.2);
        }

        .festive-lights {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        .light {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          animation: blink 1.5s ease-in-out infinite;
        }

        .light-red {
          background: #c41e3a;
          box-shadow: 0 0 10px #c41e3a;
        }

        .light-gold {
          background: #ffd700;
          box-shadow: 0 0 10px #ffd700;
          animation-delay: 0.5s;
        }

        .light-green {
          background: #165b33;
          box-shadow: 0 0 10px #165b33;
          animation-delay: 1s;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        @media (max-width: 768px) {
          .login-content {
            padding: 2rem 1.5rem;
          }

          .login-header h1 {
            font-size: 2rem;
          }

          .code-input {
            font-size: 1.3rem;
            padding: 0.875rem 1.25rem;
          }

          .submit-button {
            padding: 0.875rem 1.5rem;
            font-size: 1rem;
          }
        }

        @media (max-width: 480px) {
          .login-container {
            padding: 1rem;
          }

          .login-content {
            padding: 1.5rem 1rem;
          }

          .santa-sleigh svg {
            width: 60px;
            height: 60px;
          }

          .code-input {
            font-size: 1.2rem;
            letter-spacing: 0.2em;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;