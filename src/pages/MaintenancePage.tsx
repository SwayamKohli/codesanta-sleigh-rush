import React from 'react';

const MaintenancePage: React.FC = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#0c2e1c',
      color: '#ffd700',
      fontFamily: 'Arial, sans-serif',
      textAlign: 'center',
      padding: '2rem'
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎅 CodeSanta's Sleigh Rush</h1>
      <p style={{ fontSize: '1.2rem' }}>
        🛠️ The workshop is under maintenance!<br />
        Santa will be back soon with more festive challenges.
      </p>
      <p style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.8 }}>
        Please check back shortly.
      </p>
    </div>
  );
};

export default MaintenancePage;