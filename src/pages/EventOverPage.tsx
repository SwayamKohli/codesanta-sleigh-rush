import React from 'react';

const EventOverPage: React.FC = () => {
  return (
    <div className="event-over-container">
      <div className="event-over-content">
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

      <style>{`
        .event-over-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0c2e1c 0%, #1a3c2a 100%);
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          font-family: 'Segoe UI', system-ui, sans-serif;
          padding: 1.5rem;
          text-align: center;
        }
        .event-over-content {
          max-width: 600px;
        }
        .event-over-content h1 {
          font-size: 2.4rem;
          margin-bottom: 1rem;
          color: #ffd700;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .sleigh-icon {
          font-size: 4rem;
          margin: 1.5rem 0;
          animation: float 3s infinite ease-in-out;
        }
        .event-over-content h2 {
          font-size: 2rem;
          margin: 1rem 0;
          color: #a5d6a7;
        }
        .event-over-content p {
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
      `}</style>
    </div>
  );
};

export default EventOverPage;