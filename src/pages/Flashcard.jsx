import { useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSettings, useI18n } from '../context/SettingsContext';
import { usePracticeGuard } from '../hooks/usePracticeGuard';
import { useProgress } from '../context/ProgressContext';
import words from '../data/words.json';

function speak(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  window.speechSynthesis.speak(u);
}

export default function Flashcard() {
  const { unitKey } = useParams();
  const unit = decodeURIComponent(unitKey);
  const { settings } = useSettings();
  const { t } = useI18n();
  const { flushAnswers } = useProgress();
  const navigate = useNavigate();
  const { state } = useLocation();

  const allWords = words[settings.level]?.[settings.grade]?.[settings.semester]?.[unit] || [];
  const wordList = state?.words || allWords;
  const statsKey = `${settings.level}/${settings.grade}/${settings.semester}/${unit}`;
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const resultsRef = useRef([]);
  const isDoneRef = useRef(false);

  const { ConfirmDialog } = usePracticeGuard(resultsRef, statsKey, allWords, isDoneRef);
  const current = wordList[index];

  const handleFlip = useCallback(() => {
    if (!flipped) { setFlipped(true); speak(current.word); }
  }, [flipped, current]);

  const handleAnswer = (known) => {
    const r = [...resultsRef.current, { ...current, correct: known }];
    resultsRef.current = r;
    if (index < wordList.length - 1) {
      setIndex(index + 1);
      setFlipped(false);
    } else {
      isDoneRef.current = true;
      flushAnswers(r, statsKey, allWords);
      navigate('/results', { state: { results: r, unitKey, mode: 'flashcard' } });
    }
  };

  if (!current) return null;

  return (
    <div className="flex flex-col items-center min-h-[70vh]">
      <ConfirmDialog />

      <div className="text-sm text-gray-500 mb-4">
        {t('practice.question').replace('{current}', index + 1).replace('{total}', wordList.length)}
      </div>

      <div className="w-full h-2 bg-gray-200 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${((index + 1) / wordList.length) * 100}%` }} />
      </div>

      <div className="flip-card w-full max-w-sm h-64 cursor-pointer mb-8" onClick={handleFlip}>
        <div className={`flip-card-inner w-full h-full relative ${flipped ? 'flipped' : ''}`}>
          <div className="flip-card-front absolute inset-0 bg-white rounded-3xl shadow-lg flex flex-col items-center justify-center p-6">
            <div className="text-3xl font-bold text-gray-800 mb-2">{current.word}</div>
            <div className="text-sm text-gray-400">{t('practice.tap_to_flip')}</div>
          </div>
          <div className="flip-card-back absolute inset-0 bg-primary rounded-3xl shadow-lg flex flex-col items-center justify-center p-6">
            <div className="text-2xl font-bold text-white mb-2">{current.word}</div>
            <div className="text-lg text-white/90">{current.meaning}</div>
            <button onClick={(e) => { e.stopPropagation(); speak(current.word); }}
              className="mt-4 px-3 py-1 rounded-full bg-white/20 text-white text-sm hover:bg-white/30">
              🔊 {t('practice.replay')}
            </button>
          </div>
        </div>
      </div>

      {flipped && (
        <div className="flex gap-4 w-full max-w-sm">
          <button onClick={() => handleAnswer(false)}
            className="flex-1 py-3 rounded-2xl bg-danger text-white font-bold text-lg hover:opacity-90 transition-opacity">
            {t('practice.dont_know')}
          </button>
          <button onClick={() => handleAnswer(true)}
            className="flex-1 py-3 rounded-2xl bg-success text-white font-bold text-lg hover:opacity-90 transition-opacity">
            {t('practice.know')}
          </button>
        </div>
      )}
    </div>
  );
}
