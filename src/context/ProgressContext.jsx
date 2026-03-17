import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ProgressContext = createContext();

function applyAnswer(prev, key, correct) {
  const entry = prev[key] || { correct: 0, attempts: 0, status: 'new', lastPracticed: 0 };
  const newCorrect = entry.correct + (correct ? 1 : 0);
  const newAttempts = entry.attempts + 1;
  const status = newCorrect >= 3 ? 'mastered' : newCorrect >= 1 ? 'learning' : 'new';
  return { ...prev, [key]: { correct: newCorrect, attempts: newAttempts, status, lastPracticed: Date.now() } };
}

function computeUnitStats(wordList, progress, statsKey) {
  const stats = { new: 0, learning: 0, mastered: 0, total: wordList.length };
  wordList.forEach(w => { stats[progress[`${statsKey}/${w.word}`]?.status || 'new']++; });
  return stats;
}

export function ProgressProvider({ children }) {
  const [unitStats, setUnitStats] = useLocalStorage('wordpal-unit-stats', {});

  const flushAnswers = (results, statsKey, wordList) => {
    const progress = JSON.parse(localStorage.getItem('wordpal-progress') || '{}');
    const next = results.reduce((acc, r) => applyAnswer(acc, `${statsKey}/${r.word}`, r.correct), progress);
    localStorage.setItem('wordpal-progress', JSON.stringify(next));

    if (statsKey && wordList) {
      const stats = computeUnitStats(wordList, next, statsKey);
      const nextStats = { ...JSON.parse(localStorage.getItem('wordpal-unit-stats') || '{}'), [statsKey]: stats };
      localStorage.setItem('wordpal-unit-stats', JSON.stringify(nextStats));
      setUnitStats(nextStats);
    }
  };

  const getUnmastered = (statsKey, wordList) => {
    const progress = JSON.parse(localStorage.getItem('wordpal-progress') || '{}');
    return wordList.filter(w => (progress[`${statsKey}/${w.word}`]?.status || 'new') !== 'mastered');
  };

  return (
    <ProgressContext.Provider value={{ unitStats, flushAnswers, getUnmastered }}>
      {children}
    </ProgressContext.Provider>
  );
}

export const useProgress = () => useContext(ProgressContext);
