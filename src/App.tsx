import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './services/supabase';
import { type SantaAppConfig } from './types';
import MaintenancePage from './pages/MaintenancePage';
import EventOverPage from './pages/EventOverPage';
import LoginPage from './pages/LoginPage';
import MapPage from './pages/MapPage';
import ProblemPage from './pages/ProblemPage';
import VictoryPage from './pages/VictoryPage';
import AdminPage from './pages/AdminPage';
import LeaderboardPage from './pages/LeaderboardPage';
import HomePage from './pages/HomePage';
import { useAnnouncements } from './hooks/useAnnouncements';

const App = () => {
  const [appConfig, setAppConfig] = useState<SantaAppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  const { latestAnnouncement, dismiss } = useAnnouncements();

  useEffect(() => {
    const fetchConfig = async () => {
      const { data, error } = await supabase
        .from('santa_app_config')
        .select('is_maintenance, is_event_over')
        .single();

      if (error) {
        console.error('Failed to fetch app config:', error);
        setAppConfig({ is_maintenance: false, is_event_over: false });
      } else {
        setAppConfig(data);
      }
      setLoading(false);
    };

    fetchConfig();
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: '1rem'
      }}>
        <div className="loading-spinner"></div>
        <p style={{
          fontFamily: 'Mountains of Christmas',
          fontSize: '1.5rem',
          color: '#ffd700'
        }}>
          Loading Santa's Workshop...
        </p>
      </div>
    );
  }

  /* ===============================
     🔐 MAINTENANCE MODE BYPASS
     =============================== */
  if (appConfig?.is_maintenance) {
    const isAdminBypass =
      localStorage.getItem('santa_admin_bypass') ===
      import.meta.env.VITE_ADMIN_PASSWORD;

    if (!isAdminBypass) {
      return <MaintenancePage />;
    }
    // else: admin continues normally
  }

  // Event over logic: allow leaderboard access even if event is over
  if (appConfig?.is_event_over && window.location.pathname !== '/leaderboard') {
    return <EventOverPage />;
  }

  return (
    <Router>
      {/* WRAPPER FOR STABLE SNOWFALL */}
      <div className="app-root" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* PURE CSS SNOWFLAKE CONTAINER (STATICALLY RENDERED) */}
        <div className="snowfall">
          {[...Array(20)].map((_, i) => (
            // The position is defined by :nth-child in global CSS, ensuring stable animation
            <div key={i} className="snowflake">❄</div>
          ))}
        </div>

        {/* MAIN APPLICATION CONTENT */}
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/problem/:stage/:index" element={<ProblemPage />} />
            <Route path="/victory" element={<VictoryPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="codesanta-footer">
          <div className="footer-content">
            <div className="footer-organizer">
              <h3>Organised by</h3>
              <p className="footer-org-name">Amity Competitive Programming Club (ACPC)</p>
              <p className="footer-dept">Department of Information Technology</p>
              <p className="footer-university">ASET, Amity University Uttar Pradesh, Noida</p>
            </div>

            <div className="footer-social">
              <a href="https://chat.whatsapp.com/Bl5ImRHTyPR945bWfizvEL?mode=wwc" target="_blank" rel="noopener noreferrer" className="social-link">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </a>
              <a href="https://instagram.com/acpc_amity" target="_blank" rel="noopener noreferrer" className="social-link">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM12 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>

            <div className="footer-credits">
              <p className="made-with">Made with passion by</p>
              <a href="https://linkedin.com/in/swayam-kohli-939801292" target="_blank" rel="noopener noreferrer" className="creator-link">
                <span className="creator-name">Swayam Kohli</span>
                <span className="creator-title">President • ACPC</span>
                <div className="linkedin-badge">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  Connect on LinkedIn
                </div>
              </a>
            </div>
          </div>
        </footer>

        {/* Global Announcement Toast */}
        {latestAnnouncement && (
          <div className="announcement-toast" onClick={dismiss}>
            <div className={`announcement-priority-${latestAnnouncement.priority}`}>
              {latestAnnouncement.message}
            </div>
          </div>
        )}

        {/* Global Styles */}
        <style>{`
          .announcement-toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            max-width: 350px;
            padding: 1rem;
            background: rgba(196, 30, 58, 0.95);
            backdrop-filter: blur(10px);
            color: white;
            border-radius: 12px;
            border: 2px solid rgba(255, 215, 0, 0.3);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            z-index: 1000;
            cursor: pointer;
            animation: slideIn 0.4s ease-out;
            transition: all 0.3s ease;
          }

          .announcement-toast:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(196, 30, 58, 0.6);
          }

          .announcement-priority-high {
            border-left: 4px solid #ff5252;
            padding-left: 0.75rem;
          }

          .announcement-priority-normal {
            border-left: 4px solid #ffd700;
            padding-left: 0.75rem;
          }

          .announcement-priority-low {
            border-left: 4px solid #4caf50;
            padding-left: 0.75rem;
          }

          @keyframes slideIn {
            from {
              transform: translateX(120%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          /* Footer Styles */
          .codesanta-footer {
            background: linear-gradient(180deg, rgba(15, 20, 25, 0.8) 0%, rgba(22, 91, 51, 0.9) 100%);
            backdrop-filter: blur(10px);
            border-top: 2px solid rgba(255, 215, 0, 0.3);
            padding: 3rem 2rem 2rem;
            margin-top: 4rem;
            position: relative;
            z-index: 10;
          }

          .footer-content {
            max-width: 1200px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 2rem;
            text-align: center;
          }

          .footer-organizer h3 {
            font-family: 'Mountains of Christmas', cursive;
            color: #ffd700;
            margin-bottom: 1rem;
            font-size: 1.5rem;
          }

          .footer-org-name {
            font-weight: 600;
            font-size: 1.1rem;
            color: #fff;
            margin-bottom: 0.5rem;
          }

          .footer-dept, .footer-university {
            color: rgba(255, 255, 255, 0.8);
            font-size: 0.95rem;
            margin-bottom: 0.25rem;
          }

          .footer-social {
            display: flex;
            gap: 1.5rem;
            justify-content: center;
            align-items: center;
          }

          .social-link {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            color: #ffd700;
            transition: all 0.3s ease;
            border: 2px solid rgba(255, 215, 0, 0.3);
          }

          .social-link:hover {
            background: rgba(255, 215, 0, 0.2);
            transform: translateY(-4px) rotate(5deg);
            box-shadow: 0 8px 20px rgba(255, 215, 0, 0.3);
            border-color: #ffd700;
          }

          .footer-credits {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
          }

          .made-with {
            color: rgba(255, 255, 255, 0.7);
            font-size: 0.9rem;
          }

          .creator-link {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.25rem;
            padding: 1rem;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
            border: 2px solid rgba(255, 215, 0, 0.2);
            transition: all 0.3s ease;
            text-decoration: none;
          }

          .creator-link:hover {
            background: rgba(255, 255, 255, 0.1);
            border-color: #ffd700;
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(255, 215, 0, 0.3);
          }

          .creator-name {
            font-weight: 600;
            font-size: 1.1rem;
            color: #ffd700;
          }

          .creator-title {
            font-size: 0.9rem;
            color: rgba(255, 255, 255, 0.8);
          }

          .linkedin-badge {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-top: 0.5rem;
            padding: 0.5rem 1rem;
            background: rgba(10, 102, 194, 0.2);
            border-radius: 8px;
            font-size: 0.85rem;
            color: #a8d8ea;
            transition: all 0.3s ease;
          }

          .creator-link:hover .linkedin-badge {
            background: rgba(10, 102, 194, 0.4);
            color: #fff;
          }

          @media (max-width: 768px) {
            .codesanta-footer {
              padding: 2rem 1rem 1.5rem;
              margin-top: 3rem;
            }

            .footer-content {
              grid-template-columns: 1fr;
              gap: 2rem;
            }

            .footer-organizer h3 {
              font-size: 1.3rem;
            }

            .footer-org-name {
              font-size: 1rem;
            }

            .announcement-toast {
              bottom: 10px;
              right: 10px;
              left: 10px;
              max-width: none;
            }
          }

          @media (max-width: 480px) {
            .footer-social {
              gap: 1rem;
            }

            .social-link {
              width: 40px;
              height: 40px;
            }

            .social-link svg {
              width: 20px;
              height: 20px;
            }
          }
        `}</style>
      </div>
    </Router>
  );
};

export default App;