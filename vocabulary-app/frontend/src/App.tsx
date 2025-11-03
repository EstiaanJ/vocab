import { useState, useEffect } from 'react';
import type { Word } from '../../shared/types';
import { PracticeFlow } from './components/PracticeFlow';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { useAuth } from './useAuth';
import { getWords } from './api';
import './App.css';

function App() {
  const { user, token, login, logout, loading } = useAuth();
  const [isPracticing, setIsPracticing] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [words, setWords] = useState<Word[]>([]);
  const [wordsLoading, setWordsLoading] = useState(true);
  const [wordsError, setWordsError] = useState<string | null>(null);

  useEffect(() => {
    if (user && token) {
      setWordsLoading(true);
      setWordsError(null);
      // Fetch words when user is logged in
      getWords(token)
        .then((fetchedWords) => {
          setWords(fetchedWords);
          setWordsLoading(false);
        })
        .catch((error) => {
          console.error('Failed to fetch words:', error);
          setWordsError(error.message || 'Failed to load words');
          setWordsLoading(false);
        });
    }
  }, [user, token]);

  if (loading || (user && wordsLoading)) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (user && wordsError) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ color: '#f44336', marginBottom: '1rem' }}>Error</h2>
        <p style={{ color: '#666' }}>{wordsError}</p>
        <p style={{ color: '#666', marginTop: '1rem', fontSize: '0.9rem' }}>
          Make sure the Cloudflare tunnel is running and the Worker secrets are configured.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '2rem', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
        {showRegister ? (
          <Register
            onRegister={login}
            onSwitchToLogin={() => setShowRegister(false)}
          />
        ) : (
          <Login
            onLogin={login}
            onSwitchToRegister={() => setShowRegister(true)}
          />
        )}
      </div>
    );
  }

  const handleStartPractice = () => {
    setIsPracticing(true);
  };

  const handlePracticeComplete = () => {
    setIsPracticing(false);
  };

  if (isPracticing) {
    return (
      <div>
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ color: '#666' }}>Logged in as: <strong>{user.username}</strong></span>
          <button
            onClick={logout}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            Logout
          </button>
        </div>
        <PracticeFlow words={words} onComplete={handlePracticeComplete} />
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <div
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <span style={{ color: '#666' }}>Logged in as: <strong>{user.username}</strong></span>
        <button
          onClick={logout}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.9rem',
          }}
        >
          Logout
        </button>
      </div>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#646cff' }}>
        Vocabulary Practice
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '3rem' }}>
        Practice {words.length} words to improve your vocabulary
      </p>
      <button
        onClick={handleStartPractice}
        style={{
          padding: '1rem 3rem',
          fontSize: '1.5rem',
          backgroundColor: '#646cff',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          fontWeight: 'bold',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          transition: 'transform 0.2s'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
        }}
        >
          Start Practice
        </button>
        {words.length === 0 && (
          <p style={{ marginTop: '1rem', color: '#f44336' }}>
            No words available. Please check the backend connection.
          </p>
        )}
    </div>
  );
}

export default App;
