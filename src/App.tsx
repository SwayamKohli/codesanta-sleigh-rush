// src/App.tsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './services/supabase';
import { type SantaAppConfig } from './types';
import MaintenancePage from './pages/MaintenancePage';
import LoginPage from './pages/LoginPage';
import { getStoredTeam } from './services/auth';
import MapPage from './pages/MapPage';
import ProblemPage from './pages/ProblemPage';

const App: React.FC = () => {
  const [appConfig, setAppConfig] = useState<SantaAppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      const { data, error } = await supabase
        .from('santa_app_config')
        .select('is_maintenance, is_event_over')
        .single();

      if (error) {
        console.error('Failed to fetch app config:', error);
        // Fallback: assume no maintenance
        setAppConfig({ is_maintenance: false, is_event_over: false });
      } else {
        setAppConfig(data);
      }
      setLoading(false);
    };

    fetchConfig();
  }, []);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>Loading workshop...</div>;
  }

  // 🔧 Maintenance mode: block everything
  if (appConfig?.is_maintenance) {
    return <MaintenancePage />;
  }

  // 🏁 Event over: show closing page (Phase 3 will expand this)
  if (appConfig?.is_event_over) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#0c2e1c', minHeight: '100vh', color: 'white' }}>
        <h1>🎄 Competition Concluded!</h1>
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
      </Routes>
    </Router>
  );
};

export default App;