import { useState } from 'react';
import type { Word } from '../../../shared/types';

interface PickSynonymTestProps {
  word: Word;
  onSuccess: () => void;
  onFail: () => void;
}

export function PickSynonymTest({ word, onSuccess, onFail }: PickSynonymTestProps) {
  const [selectedSynonym, setSelectedSynonym] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  // Shuffle synonyms for display
  const shuffledSynonyms = [...word.synonyms].sort(() => Math.random() - 0.5);

  const handleSelect = (synonym: string) => {
    if (hasAnswered) return;
    
    setSelectedSynonym(synonym);
    setHasAnswered(true);

    // Check if correct after a brief delay for better UX
    setTimeout(() => {
      if (synonym === word.correctSynonym) {
        onSuccess();
      } else {
        onFail();
      }
    }, 500);
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
        Use it in a sentence
      </h2>
      <h3 style={{ textAlign: 'center', fontSize: '1.5rem', marginBottom: '3rem', color: '#646cff' }}>
        Pick the correct synonym for: <strong>{word.word}</strong>
      </h3>
      <div
        style={{
          display: 'grid',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        {shuffledSynonyms.map((synonym) => {
          const isSelected = selectedSynonym === synonym;
          const isCorrect = synonym === word.correctSynonym;
          const showResult = hasAnswered && isSelected;
          
          let buttonStyle: React.CSSProperties = {
            padding: '1.5rem',
            fontSize: '1.2rem',
            backgroundColor: '#f5f5f5',
            color: '#333',
            border: '2px solid #ddd',
            borderRadius: '8px',
            cursor: hasAnswered ? 'default' : 'pointer',
            fontWeight: '500',
            transition: 'all 0.2s'
          };

          if (showResult) {
            if (isCorrect) {
              buttonStyle = {
                ...buttonStyle,
                backgroundColor: '#4caf50',
                color: 'white',
                border: '2px solid #4caf50'
              };
            } else {
              buttonStyle = {
                ...buttonStyle,
                backgroundColor: '#f44336',
                color: 'white',
                border: '2px solid #f44336'
              };
            }
          } else if (hasAnswered && isCorrect) {
            buttonStyle = {
              ...buttonStyle,
              backgroundColor: '#4caf50',
              color: 'white',
              border: '2px solid #4caf50'
            };
          }

          return (
            <button
              key={synonym}
              onClick={() => handleSelect(synonym)}
              style={buttonStyle}
              disabled={hasAnswered}
            >
              {synonym}
              {showResult && isCorrect && ' ✓'}
              {showResult && !isCorrect && ' ✗'}
            </button>
          );
        })}
      </div>
      {hasAnswered && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          {selectedSynonym === word.correctSynonym ? (
            <p style={{ color: '#4caf50', fontSize: '1.2rem', fontWeight: 'bold' }}>
              Correct! Well done! 🎉
            </p>
          ) : (
            <p style={{ color: '#f44336', fontSize: '1.2rem', fontWeight: 'bold' }}>
              Incorrect. Let's review how to use this word.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

