import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings, useI18n } from '../context/SettingsContext';
import { useProgress } from '../context/ProgressContext';
import words from '../data/words.json';

export default function Home() {
  const { settings } = useSettings();
  const { t } = useI18n();
  const { unitStats, getUnmastered } = useProgress();
  const navigate = useNavigate();
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [useRemaining, setUseRemaining] = useState(false);

  const units = words[settings.level]?.[settings.grade]?.[settings.semester] || {};
  const unitKeys = Object.keys(units).sort((a, b) => {
    const numA = parseInt(a.match(/\d+/)?.[0] || '0');
    const numB = parseInt(b.match(/\d+/)?.[0] || '0');
    if (a.includes('Starter') && !b.includes('Starter')) return -1;
    if (!a.includes('Starter') && b.includes('Starter')) return 1;
    return numA - numB;
  });

  // Overall stats: sum from stored unitStats, fall back to total/0 for unpracticed units
  const overallStats = unitKeys.reduce((acc, u) => {
    const key = `${settings.level}/${settings.grade}/${settings.semester}/${u}`;
    const s = unitStats[key] || { total: units[u].length, mastered: 0, learning: 0 };
    acc.total += s.total;
    acc.mastered += s.mastered;
    acc.learning += s.learning;
    return acc;
  }, { total: 0, mastered: 0, learning: 0 });
  overallStats.pct = overallStats.total ? Math.round((overallStats.mastered / overallStats.total) * 100) : 0;

  const accentColors = [
    ['#6c5ce7', '#a29bfe'],
    ['#00b894', '#55efc4'],
    ['#e17055', '#fab1a0'],
    ['#0984e3', '#74b9ff'],
    ['#fd79a8', '#fdcfe8'],
    ['#00cec9', '#81ecec'],
  ];

  return (
    <div className="pb-8">
      {/* Hero stats card */}
      <div className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)' }}>
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-20" style={{ background: 'white' }} />
        <div className="absolute -right-4 -bottom-10 w-28 h-28 rounded-full opacity-10" style={{ background: 'white' }} />
        <div className="relative">
          <p className="text-white/70 text-sm mb-1">{settings.grade} · {settings.semester}</p>
          <h1 className="text-2xl font-bold mb-4">{t('app_name')}</h1>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-5xl font-bold">{overallStats.pct}%</span>
            <span className="text-white/70 mb-2">{t('home.progress')}</span>
          </div>
          <div className="h-2 bg-white/30 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all" style={{ width: `${overallStats.pct}%` }} />
          </div>
          <div className="flex gap-4 mt-3 text-sm text-white/80">
            <span>📚 {overallStats.total} {t('home.words_count')}</span>
            <span>✅ {overallStats.mastered} {t('home.mastered')}</span>
            <span>📖 {overallStats.learning} {t('home.learning')}</span>
          </div>
        </div>
      </div>

      {/* Units */}
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">{t('home.title')}</h2>
      <div className="space-y-3">
        {unitKeys.map((unit, i) => {
          const statsKey = `${settings.level}/${settings.grade}/${settings.semester}/${unit}`;
          const total = units[unit].length;
          const stats = unitStats[statsKey] || { mastered: 0, learning: 0, total };
          const masteredPct = total ? Math.round((stats.mastered / total) * 100) : 0;
          const [colorA, colorB] = accentColors[i % accentColors.length];

          return (
            <button
              key={unit}
              onClick={() => {
                const unmastered = getUnmastered(statsKey, units[unit]);
                setUseRemaining(unmastered.length > 0 && unmastered.length < total);
                setSelectedUnit(unit);
              }}
              className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-all text-left active:scale-98"
            >
              <div className="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center text-white font-bold text-sm"
                style={{ background: `linear-gradient(135deg, ${colorA}, ${colorB})` }}>
                {unit.replace('Starter ', 'S').replace('Unit ', '')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-800 text-sm">{unit}</span>
                  <span className="text-xs font-bold" style={{ color: colorA }}>{masteredPct}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${masteredPct}%`, background: `linear-gradient(90deg, ${colorA}, ${colorB})` }} />
                </div>
                <div className="text-xs text-gray-400 mt-1">{total} {t('home.words_count')} · {stats.mastered} {t('home.mastered')} · {stats.learning} {t('home.learning')}</div>
              </div>
              <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Mode selector bottom sheet */}
      {selectedUnit && (() => {
        const wordList = units[selectedUnit];
        const selectedStatsKey = `${settings.level}/${settings.grade}/${settings.semester}/${selectedUnit}`;
        const unmastered = getUnmastered(selectedStatsKey, wordList);
        const hasRemaining = unmastered.length > 0 && unmastered.length < wordList.length;
        const go = (mode) => navigate(`/practice/${mode}/${encodeURIComponent(selectedUnit)}`,
          (useRemaining && hasRemaining) ? { state: { words: unmastered } } : undefined);
        return (
          <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-20" onClick={() => setSelectedUnit(null)}>
            <div className="bg-white rounded-t-3xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
              <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
              <h2 className="text-lg font-bold text-gray-800 mb-1">{selectedUnit}</h2>
              {hasRemaining && (
                <div className="flex gap-2 mb-5 p-1 bg-gray-100 rounded-xl">
                  <button onClick={() => setUseRemaining(false)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${!useRemaining ? 'bg-white shadow text-gray-800' : 'text-gray-400'}`}>
                    {t('home.all_words')} ({wordList.length})
                  </button>
                  <button onClick={() => setUseRemaining(true)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${useRemaining ? 'bg-white shadow text-gray-800' : 'text-gray-400'}`}>
                    {t('home.remaining')} ({unmastered.length})
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <button onClick={() => go('flashcard')}
                  className="p-5 rounded-2xl text-white font-bold flex flex-col items-center gap-2 hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)' }}>
                  <span className="text-3xl">🃏</span>
                  <span className="text-sm">{t('home.flashcard')}</span>
                </button>
                <button onClick={() => go('choice')}
                  className="p-5 rounded-2xl text-white font-bold flex flex-col items-center gap-2 hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #00b894, #55efc4)' }}>
                  <span className="text-3xl">✅</span>
                  <span className="text-sm">{t('home.choice')}</span>
                </button>
              </div>
              <button onClick={() => setSelectedUnit(null)} className="w-full py-3 text-gray-400 text-sm">Cancel</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
