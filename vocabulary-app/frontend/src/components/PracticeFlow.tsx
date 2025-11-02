import { useState } from 'react';
import type { Word } from '../../../shared/types';
import { WordRecognition } from './WordRecognition';
import { HowToUse } from './HowToUse';
import { PickSynonymTest } from './PickSynonymTest';

type FlowState = 'recognition' | 'howToUse' | 'synonymTest' | 'completed';

interface PracticeFlowProps {
  words: Word[];
  onComplete: () => void;
}

export function PracticeFlow({ words, onComplete }: PracticeFlowProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [flowState, setFlowState] = useState<FlowState>('recognition');

  const currentWord = words[currentWordIndex];
  const isLastWord = currentWordIndex === words.length - 1;

  const handleKnow = () => {
    setFlowState('synonymTest');
  };

  const handleDontKnow = () => {
    setFlowState('howToUse');
  };

  const handleHowToUseContinue = () => {
    moveToNextWord();
  };

  const handleSynonymTestSuccess = () => {
    moveToNextWord();
  };

  const handleSynonymTestFail = () => {
    setFlowState('howToUse');
  };

  const moveToNextWord = () => {
    if (isLastWord) {
      setFlowState('completed');
      onComplete();
    } else {
      setCurrentWordIndex(currentWordIndex + 1);
      setFlowState('recognition');
    }
  };

  if (flowState === 'completed') {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#4caf50' }}>
          🎉 Practice Complete!
        </h1>
        <p style={{ fontSize: '1.5rem', color: '#666' }}>
          You've completed all {words.length} words!
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f5f5f5', marginBottom: '2rem' }}>
        <p style={{ margin: 0, color: '#666' }}>
          Word {currentWordIndex + 1} of {words.length}
        </p>
      </div>

      {flowState === 'recognition' && (
        <WordRecognition
          word={currentWord}
          onKnow={handleKnow}
          onDontKnow={handleDontKnow}
        />
      )}

      {flowState === 'howToUse' && (
        <HowToUse
          word={currentWord}
          onContinue={handleHowToUseContinue}
        />
      )}

      {flowState === 'synonymTest' && (
        <PickSynonymTest
          word={currentWord}
          onSuccess={handleSynonymTestSuccess}
          onFail={handleSynonymTestFail}
        />
      )}
    </div>
  );
}

