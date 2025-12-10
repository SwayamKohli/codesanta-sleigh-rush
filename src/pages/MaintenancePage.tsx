import React from 'react';

const MaintenancePage: React.FC = () => {
  return (
    <div className="maintenance-container">
      <div className="maintenance-background">
        <div className="gear gear-1"></div>
        <div className="gear gear-2"></div>
        <div className="gear gear-3"></div>
      </div>

      <div className="maintenance-content">
        <div className="maintenance-icon">
          <svg viewBox="0 0 120 120" width="120" height="120">
            {/* Toolbox */}
            <rect x="30" y="60" width="60" height="40" fill="#c41e3a" rx="4"/>
            <rect x="25" y="55" width="70" height="10" fill="#8b1a2e" rx="2"/>
            <path d="M50 55 L50 45 Q50 40 55 40 L65 40 Q70 40 70 45 L70 55" 
                  fill="none" stroke="#ffd700" strokeWidth="3"/>
            {/* Tools */}
            <line x1="45" y1="70" x2="45" y2="90" stroke="#ffd700" strokeWidth="3"/>
            <circle cx="45" cy="68" r="3" fill="#ffd700"/>
            <line x1="60" y1="70" x2="60" y2="90" stroke="#ffd700" strokeWidth="3"/>
            <rect x="58" y="65" width="4" height="6" fill="#ffd700"/>
            <line x1="75" y1="70" x2="75" y2="90" stroke="#ffd700" strokeWidth="3"/>
            <polygon points="73,68 77,68 75,64" fill="#ffd700"/>
            {/* Sparkles */}
            <circle cx="20" cy="30" r="2" fill="#ffd700" opacity="0.8">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite"/>
            </circle>
            <circle cx="100" cy="40" r="2" fill="#ffd700" opacity="0.8">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" begin="0.5s" repeatCount="indefinite"/>
            </circle>
            <circle cx="95" cy="80" r="2" fill="#ffd700" opacity="0.8">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" begin="1s" repeatCount="indefinite"/>
            </circle>
          </svg>
        </div>

        <h1 className="maintenance-title">CodeSanta's Sleigh Rush</h1>
        
        <div className="maintenance-message">
          <h2>Workshop Under Maintenance</h2>
          <p className="main-text">
            Santa's elves are busy tuning up the workshop with festive updates and improvements!
          </p>
          <p className="sub-text">
            We'll be back with more exciting challenges very soon.
          </p>
        </div>

        <div className="progress-bar">
          <div className="progress-fill"></div>
        </div>

        <div className="maintenance-info">
          <div className="info-item">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span>Improvements in Progress</span>
          </div>
          <div className="info-item">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
            <span>Check Back Shortly</span>
          </div>
        </div>

        <div className="snow-decorations">
          <div className="snowflake">❄</div>
          <div className="snowflake">❅</div>
          <div className="snowflake">❆</div>
        </div>
      </div>

      <style>{`
        .maintenance-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          position: relative;
          padding: 2rem;
          text-align: center;
          overflow: hidden;
        }

        .maintenance-background {
          position: absolute;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .gear {
          position: absolute;
          width: 80px;
          height: 80px;
          border: 8px solid rgba(255, 215, 0, 0.1);
          border-radius: 50%;
          opacity: 0.2;
        }

        .gear::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          border: 8px solid rgba(255, 215, 0, 0.1);
          border-radius: 50%;
        }

        .gear-1 {
          top: 15%;
          left: 10%;
          animation: rotate 10s linear infinite;
        }

        .gear-2 {
          bottom: 20%;
          right: 15%;
          animation: rotate 15s linear infinite reverse;
        }

        .gear-3 {
          top: 60%;
          left: 5%;
          animation: rotate 12s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .maintenance-content {
          position: relative;
          z-index: 1;
          max-width: 600px;
          width: 100%;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          border: 2px solid rgba(255, 215, 0, 0.3);
          padding: 3rem 2rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          animation: fadeInScale 0.6s ease-out;
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .maintenance-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 2rem;
          animation: toolBounce 2s ease-in-out infinite;
        }

        @keyframes toolBounce {
          0%, 100% { transform: translateY(0) rotate(-5deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }

        .maintenance-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2rem, 5vw, 2.8rem);
          color: #ffd700;
          margin-bottom: 2rem;
          text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
        }

        .maintenance-message {
          margin-bottom: 2rem;
        }

        .maintenance-message h2 {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(1.5rem, 4vw, 2rem);
          color: #ffd700;
          margin-bottom: 1rem;
        }

        .main-text {
          font-size: 1.15rem;
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.7;
          margin-bottom: 0.75rem;
        }

        .sub-text {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          overflow: hidden;
          margin: 2rem 0;
          position: relative;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #c41e3a, #ffd700, #165b33);
          background-size: 200% 100%;
          border-radius: 10px;
          animation: progressFlow 2s ease-in-out infinite;
        }

        @keyframes progressFlow {
          0% {
            width: 0%;
            background-position: 0% 50%;
          }
          50% {
            width: 70%;
            background-position: 100% 50%;
          }
          100% {
            width: 0%;
            background-position: 0% 50%;
          }
        }

        .maintenance-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 2rem;
        }

        .info-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 0.75rem 1.5rem;
          background: rgba(22, 91, 51, 0.2);
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 12px;
          color: rgba(255, 255, 255, 0.85);
          font-size: 0.95rem;
          transition: all 0.3s ease;
        }

        .info-item:hover {
          background: rgba(22, 91, 51, 0.3);
          border-color: rgba(255, 215, 0, 0.4);
          transform: translateX(5px);
        }

        .info-item svg {
          color: #ffd700;
          flex-shrink: 0;
        }

        .snow-decorations {
          display: flex;
          justify-content: center;
          gap: 2rem;
          margin-top: 2rem;
          font-size: 2rem;
        }

        .snowflake {
          animation: snowSpin 3s linear infinite;
          opacity: 0.6;
        }

        .snowflake:nth-child(1) {
          animation-delay: 0s;
        }

        .snowflake:nth-child(2) {
          animation-delay: 1s;
        }

        .snowflake:nth-child(3) {
          animation-delay: 2s;
        }

        @keyframes snowSpin {
          0% {
            transform: rotate(0deg) scale(1);
            opacity: 0.6;
          }
          50% {
            transform: rotate(180deg) scale(1.2);
            opacity: 1;
          }
          100% {
            transform: rotate(360deg) scale(1);
            opacity: 0.6;
          }
        }

        @media (max-width: 768px) {
          .maintenance-container {
            padding: 1.5rem;
          }

          .maintenance-content {
            padding: 2rem 1.5rem;
          }

          .maintenance-icon svg {
            width: 100px;
            height: 100px;
          }

          .maintenance-title {
            font-size: 2rem;
          }

          .main-text {
            font-size: 1.05rem;
          }

          .sub-text {
            font-size: 0.95rem;
          }

          .info-item {
            font-size: 0.9rem;
            padding: 0.65rem 1.25rem;
          }
        }

        @media (max-width: 480px) {
          .maintenance-container {
            padding: 1rem;
          }

          .maintenance-content {
            padding: 1.5rem 1rem;
          }

          .maintenance-icon svg {
            width: 80px;
            height: 80px;
          }

          .maintenance-title {
            font-size: 1.75rem;
          }

          .maintenance-info {
            gap: 0.75rem;
          }

          .snow-decorations {
            gap: 1.5rem;
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default MaintenancePage;