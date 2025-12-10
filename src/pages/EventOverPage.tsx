import React from 'react';

const EventOverPage: React.FC = () => {
  return (
    <div className="event-over-wrapper">
      <div className="snow-overlay">
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="snowflake"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${6 + Math.random() * 8}s`,
            }}
          >
            ❄
          </div>
        ))}
      </div>

      <div className="event-over-content">
        <div className="santa-character">🎅</div>
        <h1>🎄 CodeSanta's Sleigh Rush</h1>
        <div className="sleigh-icon">🛷</div>
        <h2>Competition Concluded!</h2>
        <p>
          Thank you for helping Santa defeat the Grinch and save Christmas! 🎅
        </p>
        <p>
          The event was a huge success — <strong>100% of presents are now on their way!</strong>
        </p>
        <div className="event-over-footer">
          <p>Final results have been announced.</p>
          <p>Wishing you a joyful holiday season! 🎁</p>
        </div>
      </div>

      <style>
        {`
        .event-over-wrapper {
          min-height: 100vh;
          background: linear-gradient(180deg, #0c2e1c 0%, #1a3c2a 100%);
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          font-family: 'Poppins', sans-serif;
          padding: 1.5rem;
          text-align: center;
          position: relative;
          overflow: hidden;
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
          font-size: 1em;
          animation: fall linear infinite;
          text-shadow: 0 0 4px rgba(255,255,255,0.7);
        }
        @keyframes fall {
          to { transform: translateY(100vh) rotate(360deg); }
        }

        /* Content */
        .event-over-content {
          max-width: 600px;
          position: relative;
          z-index: 2;
        }

        .santa-character {
          font-size: 3rem;
          margin-bottom: 1rem;
          animation: bounce 2s ease-in-out infinite;
        }

        h1 {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2rem, 6vw, 2.8rem);
          margin-bottom: 1rem;
          color: #ffd700;
          text-shadow: 0 0 15px rgba(255,215,0,0.7);
        }

        .sleigh-icon {
          font-size: 4rem;
          margin: 1.5rem 0;
          animation: float 3s infinite ease-in-out;
        }

        h2 {
          font-size: clamp(1.5rem, 4vw, 2.2rem);
          margin: 1rem 0;
          color: #a5d6a7;
        }

        p {
          font-size: 1.1rem;
          line-height: 1.6;
          margin: 0.8rem 0;
        }

        .event-over-footer {
          margin-top: 2rem;
          opacity: 0.9;
          font-style: italic;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        @media (max-width: 480px) {
          h1 { font-size: 2rem; }
          h2 { font-size: 1.6rem; }
        }
      `}
      </style>
    </div>
  );
};

export default EventOverPage;