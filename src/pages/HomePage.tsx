import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code, Sparkles, Trophy, Users, Zap, Gift, ChevronRight, Star, Snowflake } from 'lucide-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const handleStartQuest = () => navigate('/login');
  const handleViewLeaderboard = () => navigate('/leaderboard');

  const features = [
    {
      id: 1,
      icon: <Code size={32} />,
      title: 'Code Challenges',
      description: 'Solve festive coding problems across 4 magical locations',
      color: '#ffd700'
    },
    {
      id: 2,
      icon: <Trophy size={32} />,
      title: 'Compete & Win',
      description: 'Race against teams to save Christmas and climb the leaderboard',
      color: '#ff6b35'
    },
    {
      id: 3,
      icon: <Users size={32} />,
      title: 'Team Adventure',
      description: 'Join forces with friends in this collaborative coding quest',
      color: '#4ecdc4'
    },
    {
      id: 4,
      icon: <Gift size={32} />,
      title: 'Bonus Rewards',
      description: 'Unlock secret challenges and earn special gift codes',
      color: '#ff1744'
    }
  ];

  const stages = [
    { name: 'Candyhouse Cottage', icon: '🍬', gradient: 'from-pink-500 to-red-500' },
    { name: 'Snowflake Workshop', icon: '❄️', gradient: 'from-blue-400 to-cyan-300' },
    { name: 'Reindeer Training Barn', icon: '🦌', gradient: 'from-amber-600 to-orange-500' },
    { name: "Santa's Headquarters", icon: '🎅', gradient: 'from-red-600 to-red-700' }
  ];

  return (
    <div className="homepage-container">
      {/* Animated Snow Background */}
      <div className="snow-layer">
        {[...Array(60)].map((_, i) => (
          <div
            key={i}
            className="snow-particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
              opacity: Math.random() * 0.6 + 0.4,
              fontSize: `${Math.random() * 1 + 0.5}em`
            }}
          >
            ❄
          </div>
        ))}
      </div>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>Christmas Coding Challenge 2025</span>
            <Sparkles size={16} />
          </div>
          
          <h1 className="hero-title">
            <span className="title-line">Save Christmas with</span>
            <span className="title-main">CodeSanta</span>
            <span className="title-emoji">🎄✨</span>
          </h1>
          
          <p className="hero-description">
            The Grinch has sabotaged Santa's sleigh launch system! Join the most festive coding 
            competition and help fix the bugs before Christmas Eve. Race through magical locations, 
            solve challenges, and become a holiday hero!
          </p>

          <div className="hero-cta-group">
            <button className="cta-primary" onClick={handleStartQuest}>
              <Zap size={20} />
              Start Your Quest
              <ChevronRight size={20} />
            </button>
            <button className="cta-secondary" onClick={handleViewLeaderboard}>
              <Trophy size={20} />
              View Leaderboard
            </button>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">4</div>
              <div className="stat-label">Stages</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">10+</div>
              <div className="stat-label">Challenges</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-number">∞</div>
              <div className="stat-label">Fun</div>
            </div>
          </div>
        </div>

        {/* Hero Visual - CLEANED AND REPOSITIONED (NO GIF) */}
        <div className="hero-visual">
          
          {/* Logo (Center Focal Point) */}
          <div className="club-logo-container">
            <img 
              src="/CodeSanta ACPC Logo.png" 
              alt="CodeSanta ACPC Logo" 
              className="club-logo"
            />
          </div>

          {/* Grinch (Left Side) */}
          <div className="character grinch-character">
            <img 
              src="/GrinchHD.png" 
              alt="The Grinch" 
              className="character-img"
            />
          </div>

          {/* Santa (Right Side) */}
          <div className="character santa-character">
            <img 
              src="/Santa-removebg-preview.png" 
              alt="Santa with gifts" 
              className="character-img"
            />
          </div>

          <div className="floating-icons">
            <div className="float-icon icon-1">💻</div>
            <div className="float-icon icon-2">⭐</div>
            <div className="float-icon icon-3">🎁</div>
            <div className="float-icon icon-4">❄️</div>
            <div className="float-icon icon-5">🔔</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Why Join CodeSanta?</h2>
          <p className="section-subtitle">The most magical coding adventure of the year</p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="feature-card"
              onMouseEnter={() => setHoveredFeature(feature.id)}
              onMouseLeave={() => setHoveredFeature(null)}
            >
              <div 
                className="feature-icon"
                style={{ 
                  color: feature.color,
                  transform: hoveredFeature === feature.id ? 'scale(1.1) rotate(5deg)' : 'scale(1)'
                }}
              >
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              <div className="feature-glow" style={{ background: `radial-gradient(circle, ${feature.color}40 0%, transparent 70%)` }}></div>
            </div>
          ))}
        </div>
      </section>

      {/* Journey Section */}
      <section className="journey-section">
        <div className="section-header">
          <h2 className="section-title">Your Christmas Journey</h2>
          <p className="section-subtitle">Four magical stages await your coding skills</p>
        </div>

        <div className="journey-path">
          {stages.map((stage, index) => (
            <div key={index} className="journey-stage">
              <div className="stage-connector">
                {index < stages.length - 1 && (
                  <div className="connector-line">
                    <div className="connector-dots"></div>
                  </div>
                )}
              </div>
              
              <div className={`stage-card bg-gradient-to-br ${stage.gradient}`}>
                <div className="stage-number">Stage {index + 1}</div>
                <div className="stage-icon">{stage.icon}</div>
                <div className="stage-name">{stage.name}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="journey-cta">
          <button className="journey-button" onClick={handleStartQuest}>
            <Star size={20} />
            Begin Your Adventure
            <ChevronRight size={20} />
          </button>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Three simple steps to coding glory</p>
        </div>

        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <div className="step-icon">👥</div>
            <h3 className="step-title">Create or Join Team</h3>
            <p className="step-description">
              Form your coding squad or join friends with a team code
            </p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">2</div>
            <div className="step-icon">💻</div>
            <h3 className="step-title">Solve Challenges</h3>
            <p className="step-description">
              Work through festive coding problems across four magical stages
            </p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">3</div>
            <div className="step-icon">🏆</div>
            <h3 className="step-title">Save Christmas</h3>
            <p className="step-description">
              Complete all stages to launch the sleigh and top the leaderboard
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="final-cta-section">
        <div className="cta-content">
          <Snowflake className="cta-decoration left" size={64} />
          <Snowflake className="cta-decoration right" size={64} />
          
          <h2 className="cta-title">Ready to Save Christmas?</h2>
          <p className="cta-text">
            Join hundreds of developers in the most festive coding challenge of the season!
          </p>
          
          <div className="cta-buttons">
            <button className="cta-btn-primary" onClick={handleStartQuest}>
              <Zap size={20} />
              Start Coding Now
            </button>
            <button className="cta-btn-outline" onClick={() => window.open('https://acpc-club-vanilla.pages.dev/pages/about#', '_blank')}>
              Learn More
            </button>
          </div>

          <div className="cta-features">
            <div className="cta-feature">
              <span className="check-icon">✓</span>
              <span>Free to Join</span>
            </div>
            <div className="cta-feature">
              <span className="check-icon">✓</span>
              <span>All Skill Levels</span>
            </div>
            <div className="cta-feature">
              <span className="check-icon">✓</span>
              <span>Team Friendly</span>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Styles - FINAL ELEGANT CSS (NO GIF CSS) */}
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .homepage-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a1628 0%, #1a2f4a 30%, #0f1f3a 70%, #0a1628 100%);
          color: white;
          position: relative;
          overflow-x: hidden;
        }

        /* Snow Animation */
        .snow-layer {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          z-index: 1;
        }

        .snow-particle {
          position: absolute;
          top: -10px;
          color: white;
          animation: snowfall linear infinite;
          text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
        }

        @keyframes snowfall {
          to {
            transform: translateY(100vh) rotate(360deg);
          }
        }

        /* Hero Section */
        .hero-section {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          padding: 4rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
          gap: 4rem;
        }

        .hero-content {
          flex: 1;
          max-width: 600px;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 107, 53, 0.2) 100%);
          border: 1px solid rgba(255, 215, 0, 0.4);
          padding: 0.5rem 1.25rem;
          border-radius: 50px;
          font-size: 0.9rem;
          font-weight: 600;
          color: #ffd700;
          margin-bottom: 2rem;
          animation: badgeGlow 2s ease-in-out infinite;
        }

        @keyframes badgeGlow {
          0%, 100% { box-shadow: 0 0 10px rgba(255, 215, 0, 0.3); }
          50% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.6); }
        }

        .hero-title {
          font-family: 'Mountains of Christmas', cursive;
          margin-bottom: 1.5rem;
          line-height: 1.2;
        }

        .title-line {
          display: block;
          font-size: clamp(1.5rem, 4vw, 2rem);
          color: #a8d8ea;
          font-weight: 400;
        }

        .title-main {
          display: block;
          font-size: clamp(3.5rem, 8vw, 6rem);
          background: linear-gradient(135deg, #ffd700 0%, #ff6b35 50%, #ffd700 100%);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradientShift 4s ease infinite;
          text-shadow: 0 0 40px rgba(255, 215, 0, 0.5);
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .title-emoji {
          display: inline-block;
          font-size: clamp(2rem, 5vw, 3.5rem);
          margin-left: 0.5rem;
          animation: emojiFloat 3s ease-in-out infinite;
        }

        @keyframes emojiFloat {
          0%, 100% { transform: translateY(0px) rotate(-5deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }

        .hero-description {
          font-size: clamp(1rem, 2vw, 1.2rem);
          line-height: 1.8;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2.5rem;
        }

        .hero-cta-group {
          display: flex;
          gap: 1rem;
          margin-bottom: 3rem;
          flex-wrap: wrap;
        }

        .cta-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, #ffd700 0%, #ff6b35 100%);
          color: #0a1628;
          border: none;
          padding: 1rem 2rem;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(255, 215, 0, 0.5);
        }

        .cta-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(255, 215, 0, 0.6);
        }

        .cta-secondary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 1rem 2rem;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .cta-secondary:hover {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-3px);
        }

        .hero-stats {
          display: flex;
          align-items: center;
          gap: 2rem;
          padding: 1.5rem 0;
        }

        .stat-item {
          text-align: center;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 900;
          color: #ffd700;
          line-height: 1;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .stat-divider {
          width: 2px;
          height: 40px;
          background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        }

        /* Hero Visual - ELEGANT PLACEMENT (NO GIF) */
        .hero-visual {
          flex: 1;
          position: relative;
          min-height: 400px;
          /* Use relative sizing and positioning for absolute children */
          z-index: 2;
        }
        
        /* Characters are positioned absolutely within the hero-visual flex item */
        .character {
          position: absolute; 
          z-index: 3;
          /* Subtle float animation */
          animation: characterFloat 6s ease-in-out infinite; 
          pointer-events: none; /* Allow clicks on elements behind characters */
        }

        @keyframes characterFloat {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
        }

        /* Positioning Grinch (Top Left of visual area) */
        .grinch-character {
          top: 50px;
          left: -40px;
        }

        /* Positioning Santa (Bottom Right of visual area) */
        .santa-character {
          bottom: 0px;
          right: -40px;
        }

        .character-img {
          height: 120px;
          width: auto;
          /* Drop shadow looks great on transparent backgrounds */
          filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.6));
        }

        /* Logo positioning (Center Focal Point) */
        .club-logo-container {
          position: absolute; 
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%); /* Center perfectly */
          z-index: 4;
          margin: 0; 
        }

        .club-logo {
          height: 250px; /* Larger as the focal point */
          width: auto;
          filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4));
          animation: logoGlow 3s ease-in-out infinite;
        }

        @keyframes logoGlow {
          0%, 100% { filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4)); }
          50% { filter: drop-shadow(0 4px 35px rgba(255, 215, 0, 0.9)); } 
        }

        /* Removed sleigh-animation and sleigh-gif CSS */
        
        .floating-icons {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 0;
          pointer-events: none;
        }

        .float-icon {
          position: absolute;
          font-size: 2.5rem;
          animation: floatAround 8s ease-in-out infinite;
          opacity: 0.7;
        }

        .icon-1 { top: 10%; left: 20%; animation-delay: 0s; }
        .icon-2 { top: 20%; right: 10%; animation-delay: 1s; }
        .icon-3 { bottom: 30%; left: 10%; animation-delay: 2s; }
        .icon-4 { bottom: 20%; right: 20%; animation-delay: 3s; }
        .icon-5 { top: 40%; left: 50%; animation-delay: 4s; }

        @keyframes floatAround {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(20px, -20px) rotate(90deg); }
          50% { transform: translate(0, -40px) rotate(180deg); }
          75% { transform: translate(-20px, -20px) rotate(270deg); }
        }

        /* Features Section */
        .features-section {
          position: relative;
          z-index: 10;
          padding: 6rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .section-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2.5rem, 5vw, 3.5rem);
          color: #ffd700;
          margin-bottom: 1rem;
          text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
        }

        .section-subtitle {
          font-size: clamp(1rem, 2vw, 1.2rem);
          color: #a8d8ea;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          position: relative;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          padding: 2.5rem 2rem;
          text-align: center;
          transition: all 0.3s ease;
          overflow: hidden;
        }

        .feature-card:hover {
          transform: translateY(-10px);
          border-color: rgba(255, 215, 0, 0.5);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
        }

        .feature-icon {
          margin: 0 auto 1.5rem;
          transition: all 0.3s ease;
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffd700;
          margin-bottom: 1rem;
        }

        .feature-description {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
        }

        .feature-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 200px;
          height: 200px;
          border-radius: 50%;
          z-index: -1;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .feature-card:hover .feature-glow {
          opacity: 1;
        }

        /* Journey Section */
        .journey-section {
          position: relative;
          z-index: 10;
          padding: 6rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
          background: linear-gradient(135deg, rgba(255, 215, 0, 0.05) 0%, transparent 100%);
          border-radius: 40px;
        }

        .journey-path {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          margin: 3rem 0;
          flex-wrap: wrap;
        }

        .journey-stage {
          position: relative;
          display: flex;
          align-items: center;
        }

        .stage-card {
          width: 220px;
          height: 280px;
          border-radius: 20px;
          padding: 2rem 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .stage-card:hover {
          transform: translateY(-10px) scale(1.05);
        }

        .stage-number {
          font-size: 0.9rem;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.9);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .stage-icon {
          font-size: 4rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
        }

        .stage-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: white;
          text-align: center;
          line-height: 1.3;
        }

        .bg-gradient-to-br {
          background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
        }

        .from-pink-500 { --tw-gradient-from: #ec4899; }
        .to-red-500 { --tw-gradient-to: #ef4444; }
        .from-blue-400 { --tw-gradient-from: #60a5fa; }
        .to-cyan-300 { --tw-gradient-to: #67e8f9; }
        .from-amber-600 { --tw-gradient-from: #d97706; }
        .to-orange-500 { --tw-gradient-to: #f97316; }
        .from-red-600 { --tw-gradient-from: #dc2626; }
        .to-red-700 { --tw-gradient-to: #b91c1c; }

        .stage-connector {
          position: relative;
        }

        .connector-line {
          width: 80px;
          height: 2px;
          background: rgba(255, 215, 0, 0.3);
          position: relative;
        }

        .connector-dots {
          position: absolute;
          width: 100%;
          height: 100%;
          background-image: repeating-linear-gradient(
            90deg,
            #ffd700,
            #ffd700 10px,
            transparent 10px,
            transparent 20px
          );
          animation: dotFlow 2s linear infinite;
        }

        @keyframes dotFlow {
          to { transform: translateX(20px); }
        }

        .journey-cta {
          text-align: center;
          margin-top: 3rem;
        }

        .journey-button {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
          color: white;
          border: none;
          padding: 1.25rem 3rem;
          border-radius: 50px;
          font-size: 1.2rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(255, 107, 53, 0.4);
        }

        .journey-button:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(255, 107, 53, 0.6);
        }

        /* How It Works Section */
        .how-it-works-section {
          position: relative;
          z-index: 10;
          padding: 6rem 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .steps-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .step-card {
          flex: 1;
          min-width: 250px;
          max-width: 320px;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 20px;
          padding: 2.5rem 2rem;
          text-align: center;
          position: relative;
          transition: all 0.3s ease;
        }

        .step-card:hover {
          transform: translateY(-10px);
          border-color: rgba(255, 215, 0, 0.6);
        }

        .step-number {
          position: absolute;
          top: -20px;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #ffd700 0%, #ff6b35 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 900;
          color: #0a1628;
          box-shadow: 0 4px 12px rgba(255, 215, 0, 0.5);
        }

        .step-icon {
          font-size: 4rem;
          margin: 1.5rem 0 1rem;
        }

        .step-title {
          font-size: 1.4rem;
          font-weight: 700;
          color: #ffd700;
          margin-bottom: 1rem;
        }

        .step-description {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
        }

        .step-arrow {
          font-size: 3rem;
          color: rgba(255, 215, 0, 0.5);
          animation: arrowPulse 2s ease-in-out infinite;
        }

        @keyframes arrowPulse {
          0%, 100% { transform: translateX(0); opacity: 0.5; }
          50% { transform: translateX(10px); opacity: 1; }
        }

        /* Final CTA Section */
        .final-cta-section {
          position: relative;
          z-index: 10;
          padding: 6rem 2rem;
          margin: 4rem auto;
          max-width: 1000px;
        }

        .cta-content {
          position: relative;
          background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(255, 215, 0, 0.2) 100%);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 215, 0, 0.4);
          border-radius: 30px;
          padding: 4rem 3rem;
          text-align: center;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.4);
        }

        .cta-decoration {
          position: absolute;
          color: rgba(255, 215, 0, 0.2);
          animation: decorationRotate 10s linear infinite;
        }

        .cta-decoration.left {
          top: 20px;
          left: 20px;
        }

        .cta-decoration.right {
          bottom: 20px;
          right: 20px;
          animation-direction: reverse;
        }

        @keyframes decorationRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .cta-title {
          font-family: 'Mountains of Christmas', cursive;
          font-size: clamp(2.5rem, 5vw, 3.5rem);
          color: #ffd700;
          margin-bottom: 1rem;
          text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
        }

        .cta-text {
          font-size: clamp(1rem, 2vw, 1.3rem);
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2.5rem;
          line-height: 1.6;
        }

        .cta-buttons {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2.5rem;
          flex-wrap: wrap;
        }

        .cta-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          background: linear-gradient(135deg, #ffd700 0%, #ff6b35 100%);
          color: #0a1628;
          border: none;
          padding: 1.25rem 3rem;
          border-radius: 50px;
          font-size: 1.2rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(255, 215, 0, 0.5);
        }

        .cta-btn-primary:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 35px rgba(255, 215, 0, 0.7);
        }

        .cta-btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.5);
          padding: 1.25rem 3rem;
          border-radius: 50px;
          font-size: 1.2rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .cta-btn-outline:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: white;
          transform: translateY(-5px);
        }

        .cta-features {
          display: flex;
          justify-content: center;
          gap: 2.5rem;
          flex-wrap: wrap;
        }

        .cta-feature {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.9);
        }

        .check-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          background: #4caf50;
          border-radius: 50%;
          color: white;
          font-weight: 900;
          font-size: 0.9rem;
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .hero-section {
            flex-direction: column;
            text-align: center;
            gap: 3rem;
          }

          .hero-content {
            max-width: 100%;
          }

          .hero-cta-group {
            justify-content: center;
          }

          .hero-stats {
            justify-content: center;
          }

          /* On tablets/mobile, visual elements stack above content, centered */
          .hero-visual {
            position: relative;
            width: 100%;
            order: -1;
            min-height: 250px; /* Adjust height for the large logo */
            display: flex; 
            justify-content: center; 
            align-items: center;
            padding: 0;
            margin-top: 2rem;
          }
          
          .club-logo-container {
            position: relative;
            top: auto;
            left: auto;
            transform: none;
          }
          .club-logo {
            height: 180px;
          }

          /* Grinch/Santa positioning: place them absolutely on the sides of the smaller hero-visual container */
          .character {
            animation: none; /* Disable float on mobile */
          }
          .grinch-character {
            top: 20px;
            left: 0px;
            transform: none;
          }
          .santa-character {
            bottom: 20px;
            right: 0px;
            transform: none;
          }
          .character-img {
            height: 90px;
          }

          .connector-line {
            display: none;
          }

          .step-arrow {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .hero-section {
            padding: 3rem 1.5rem;
          }

          .club-logo {
            height: 150px;
          }

          .character-img {
            height: 70px;
          }

          .features-section,
          .journey-section,
          .how-it-works-section,
          .final-cta-section {
            padding: 4rem 1.5rem;
          }

          .hero-badge {
            font-size: 0.8rem;
            padding: 0.4rem 1rem;
          }

          .hero-stats {
            gap: 1.5rem;
          }

          .stat-number {
            font-size: 2rem;
          }

          .stat-label {
            font-size: 0.8rem;
          }

          .features-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .journey-path {
            flex-direction: column;
            gap: 1rem;
          }

          .stage-card {
            width: 100%;
            max-width: 300px;
            height: 240px;
          }

          .steps-container {
            flex-direction: column;
            gap: 3rem;
          }

          .step-card {
            max-width: 100%;
          }

          .cta-content {
            padding: 3rem 2rem;
          }

          .cta-buttons {
            flex-direction: column;
            align-items: center;
          }

          .cta-btn-primary,
          .cta-btn-outline {
            width: 100%;
            max-width: 300px;
          }

          .cta-decoration {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .hero-section {
            padding: 2rem 1rem;
          }

          .club-logo {
            height: 120px;
          }
          .character-img {
            height: 50px;
          }

          .hero-badge {
            padding: 0.3rem 0.8rem;
            font-size: 0.75rem;
          }

          .hero-cta-group {
            flex-direction: column;
            gap: 0.75rem;
          }

          .cta-primary,
          .cta-secondary {
            width: 100%;
            font-size: 1rem;
            padding: 0.8rem;
          }

          .hero-stats {
            flex-wrap: wrap;
            gap: 1rem;
          }

          .stat-divider {
            display: none;
          }

          .feature-card {
            padding: 2rem 1.5rem;
          }

          .stage-card {
            height: 220px;
            padding: 1.5rem 1rem;
          }

          .stage-icon {
            font-size: 3rem;
          }

          .stage-name {
            font-size: 1rem;
          }

          .step-icon {
            font-size: 3rem;
          }

          .step-title {
            font-size: 1.2rem;
          }

          .step-description {
            font-size: 0.95rem;
          }

          .cta-content {
            padding: 2.5rem 1.5rem;
          }

          .cta-buttons {
            gap: 0.75rem;
          }

          .cta-btn-primary,
          .cta-btn-outline {
            padding: 1rem;
            font-size: 1.1rem;
          }

          .cta-features {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;