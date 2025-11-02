import type { Word } from '../../../shared/types';

interface HowToUseProps {
  word: Word;
  onContinue: () => void;
}

export function HowToUse({ word, onContinue }: HowToUseProps) {
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
        This is how it's used:
      </h2>
      <div
        style={{
          backgroundColor: '#f5f5f5',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem'
        }}
      >
        <h3 style={{ fontSize: '2rem', color: '#646cff', marginBottom: '1rem' }}>
          {word.word}
        </h3>
        <p style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#666' }}>
          <strong>Definition:</strong> {word.definition}
        </p>
        <p style={{ fontSize: '1.1rem', fontStyle: 'italic', color: '#444' }}>
          <strong>Example:</strong> {word.usageExample}
        </p>
      </div>
      <button
        onClick={onContinue}
        style={{
          width: '100%',
          padding: '1rem 2rem',
          fontSize: '1.2rem',
          backgroundColor: '#646cff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Continue to Next Word
      </button>
    </div>
  );
}

