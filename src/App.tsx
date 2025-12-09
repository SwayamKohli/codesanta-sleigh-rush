// src/App.tsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './services/supabase';
import { type SantaAppConfig } from './types';
import MaintenancePage from './pages/MaintenancePage';
import LoginPage from './pages/LoginPage';
import MapPage from './pages/MapPage';
import ProblemPage from './pages/ProblemPage';
import { useAnnouncements } from './hooks/useAnnouncements';
import VictoryPage from './pages/VictoryPage';

const App: React.FC = () => {
  const [appConfig, setAppConfig] = useState<SantaAppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  // Announcements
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
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
        Loading workshop...
      </div>
    );
  }

  // Maintenance mode
  if (appConfig?.is_maintenance) {
    return <MaintenancePage />;
  }

  // Event over
  if (appConfig?.is_event_over) {
    return (
      <div
        style={{
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: '#0c2e1c',
          minHeight: '100vh',
          color: 'white',
        }}
      >
        <h1>Competition Concluded!</h1>
        <p>Thank you for saving Christmas! The event was a huge success.</p>
        <p>Final results have been announced. See you next year!</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/problem/:stage/:index" element={<ProblemPage />} />
        <Route path="/victory" element={<VictoryPage />} />
      </Routes>

      {/* Global Announcement Toast */}
      {latestAnnouncement && (
        <div className="announcement-toast" onClick={dismiss}>
          <div className={`announcement-priority-${latestAnnouncement.priority}`}>
            🎅 {latestAnnouncement.message}
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style>
        {`
          .announcement-toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            max-width: 350px;
            padding: 1rem;
            background: #1f1f1f;
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            cursor: pointer;
            animation: slideIn 0.3s ease-out;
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
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </Router>
  );
};

export default App;