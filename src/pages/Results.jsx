import { useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../context/SettingsContext';

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();

  const results = state?.results || [];
  const unitKey = state?.unitKey;
  const mode = state?.mode;

  const correct = results.filter(r => r.correct).length;
  const total = results.length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const wrong = results.filter(r => !r.correct);

  let message = t('results.keep_going');
  if (pct === 100) message = t('results.perfect');
  else if (pct >= 70) message = t('results.good');

  const retryWrong = () => {
    navigate(`/practice/${mode}/${unitKey}`, { state: { words: wrong } });
  };

  return (
    <div className="flex flex-col items-center min-h-[70vh]">
      <div className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-sm text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{t('results.title')}</h1>

        <div className="text-6xl font-bold text-primary mb-2">{pct}%</div>
        <div className="text-gray-500 mb-4">{correct} / {total}</div>
        <div className="text-lg">{message}</div>
      </div>

      {wrong.length > 0 && (
        <div className="w-full max-w-sm mb-6">
          <h2 className="font-bold text-gray-700 mb-3">{t('results.wrong_words')}</h2>
          <div className="space-y-2">
            {wrong.map((w, i) => (
              <div key={i} className="bg-danger/5 border border-danger/20 rounded-xl p-3 flex justify-between">
                <span className="font-bold text-gray-800">{w.word}</span>
                <span className="text-gray-500 text-sm">{w.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 w-full max-w-sm">
        {wrong.length > 0 && (
          <button onClick={retryWrong} className="w-full py-3 rounded-2xl bg-accent text-white font-bold hover:opacity-90">
            {t('results.retry_wrong')}
          </button>
        )}
        <button onClick={() => navigate('/')} className="w-full py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-light">
          {t('results.back_home')}
        </button>
      </div>
    </div>
  );
}
