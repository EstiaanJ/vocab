import type { Word } from '../../../shared/types';

interface WordRecognitionProps {
  word: Word;
  onKnow: () => void;
  onDontKnow: () => void;
}

export function WordRecognition({ word, onKnow, onDontKnow }: WordRecognitionProps) {
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <h2>Do you know this word?</h2>
      <h1 style={{ fontSize: '3rem', margin: '2rem 0', color: '#646cff' }}>
        {word.word}
      </h1>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '3rem' }}>
        <button
          onClick={onKnow}
          style={{
            padding: '1rem 2rem',
            fontSize: '1.2rem',
            backgroundColor: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Yes, I know it
        </button>
        <button
          onClick={onDontKnow}
          style={{
            padding: '1rem 2rem',
            fontSize: '1.2rem',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          No, I don't know it
        </button>
      </div>
    </div>
  );
}

