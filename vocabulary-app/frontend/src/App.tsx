import { useState } from 'react';
import type { Word } from '../../shared/types';
import { PracticeFlow } from './components/PracticeFlow';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { useAuth } from './useAuth';
import './App.css';

// Sample words for practice - in a real app, these would come from an API
const SAMPLE_WORDS: Word[] = [
  {
    id: 1,
    word: 'Ephemeral',
    definition: 'Lasting for a very short time; transient',
    usageExample: 'The beauty of the cherry blossoms is ephemeral, lasting only a few weeks each spring.',
    synonyms: ['Temporary', 'Fleeting', 'Transient', 'Momentary'],
    correctSynonym: 'Fleeting'
  },
  {
    id: 2,
    word: 'Eloquent',
    definition: 'Fluent or persuasive in speaking or writing',
    usageExample: 'The speaker gave an eloquent speech that moved the entire audience to tears.',
    synonyms: ['Articulate', 'Expressive', 'Fluent', 'Persuasive'],
    correctSynonym: 'Articulate'
  },
  {
    id: 3,
    word: 'Serendipity',
    definition: 'The occurrence of pleasant events by chance',
    usageExample: 'Finding my lost ring in the park was pure serendipity.',
    synonyms: ['Luck', 'Fortune', 'Chance', 'Coincidence'],
    correctSynonym: 'Fortune'
  }
];

function App() {
  const { user, token, login, logout, loading } = useAuth();
  const [isPracticing, setIsPracticing] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <p>Loading...</p>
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
        <PracticeFlow words={SAMPLE_WORDS} onComplete={handlePracticeComplete} token={token!} />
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
        Practice {SAMPLE_WORDS.length} words to improve your vocabulary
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
    </div>
  );
}

export default App;
