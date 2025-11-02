import { useState } from 'react';
import type { Word } from '../../shared/types';
import { PracticeFlow } from './components/PracticeFlow';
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
  const [isPracticing, setIsPracticing] = useState(false);

  const handleStartPractice = () => {
    setIsPracticing(true);
  };

  const handlePracticeComplete = () => {
    setIsPracticing(false);
  };

  if (isPracticing) {
    return (
      <div>
        <PracticeFlow words={SAMPLE_WORDS} onComplete={handlePracticeComplete} />
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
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
