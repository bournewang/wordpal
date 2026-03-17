import { useState, useMemo, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSettings, useI18n } from '../context/SettingsContext';
import { useProgress } from '../context/ProgressContext';
import { usePracticeGuard } from '../hooks/usePracticeGuard';
import words from '../data/words.json';

function speak(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  window.speechSynthesis.speak(u);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Choice() {
  const { unitKey } = useParams();
  const unit = decodeURIComponent(unitKey);
  const { settings } = useSettings();
  const { t } = useI18n();
  const { flushAnswers } = useProgress();
  const navigate = useNavigate();
  const { state } = useLocation();

  const allWords = words[settings.level]?.[settings.grade]?.[settings.semester]?.[unit] || [];
  const wordList = useMemo(() => shuffle(state?.words || allWords), [unit]);
  const statsKey = `${settings.level}/${settings.grade}/${settings.semester}/${unit}`;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const resultsRef = useRef([]);
  const isDoneRef = useRef(false);

  const { ConfirmDialog } = usePracticeGuard(resultsRef, statsKey, allWords, isDoneRef);
  const current = wordList[index];

  const options = useMemo(() => {
    if (!current) return [];
    const distractors = allWords.filter(w => w.word !== current.word).sort(() => Math.random() - 0.5).slice(0, 3);
    return shuffle([current, ...distractors]);
  }, [index, current]);

  const handleSelect = (option) => {
    if (selected !== null) return;
    setSelected(option.word);
    speak(current.word);
    const correct = option.word === current.word;
    resultsRef.current = [...resultsRef.current, { ...current, correct }];
  };

  const handleNext = () => {
    if (index < wordList.length - 1) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      isDoneRef.current = true;
      flushAnswers(resultsRef.current, statsKey, allWords);
      navigate('/results', { state: { results: resultsRef.current, unitKey, mode: 'choice' } });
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
        <div className="h-full bg-secondary rounded-full transition-all" style={{ width: `${((index + 1) / wordList.length) * 100}%` }} />
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-sm mb-6 text-center">
        <div className="text-3xl font-bold text-gray-800 mb-1">{current.word}</div>
        <button onClick={() => speak(current.word)} className="text-sm text-gray-400 hover:text-primary">
          🔊 {t('practice.replay')}
        </button>
      </div>

      <div className="w-full max-w-sm space-y-3">
        {options.map((opt) => {
          let cls = 'bg-white border-2 border-gray-200 text-gray-700';
          if (selected !== null) {
            if (opt.word === current.word) cls = 'bg-success/10 border-2 border-success text-success font-bold';
            else if (opt.word === selected) cls = 'bg-danger/10 border-2 border-danger text-danger';
          }
          return (
            <button key={opt.word} onClick={() => handleSelect(opt)}
              className={`w-full p-4 rounded-2xl text-left transition-all ${cls} ${selected === null ? 'hover:border-primary hover:shadow-md' : ''}`}>
              {opt.meaning}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <button onClick={handleNext}
          className="mt-6 px-8 py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-light transition-colors">
          {index < wordList.length - 1 ? t('practice.next') : t('practice.finish')}
        </button>
      )}
    </div>
  );
}
