import { useBlocker } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { useI18n } from '../context/SettingsContext';

export function usePracticeGuard(resultsRef, unit, allWords, isDoneRef) {
  const { flushAnswers } = useProgress();
  const { t } = useI18n();

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !isDoneRef?.current && currentLocation.pathname !== nextLocation.pathname
  );

  const saveAndProceed = () => {
    flushAnswers(resultsRef.current, unit, allWords);
    blocker.proceed();
  };

  const ConfirmDialog = () => blocker.state !== 'blocked' ? null : (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-30">
      <div className="bg-white rounded-3xl p-6 w-72 text-center shadow-xl">
        <div className="text-3xl mb-3">🚪</div>
        <h3 className="font-bold text-gray-800 mb-2">{t('practice.exit_title')}</h3>
        <p className="text-sm text-gray-500 mb-5">{t('practice.exit_desc')}</p>
        <button onClick={saveAndProceed} className="w-full py-3 rounded-2xl bg-danger text-white font-bold mb-2 hover:opacity-90">
          {t('practice.exit_confirm')}
        </button>
        <button onClick={() => blocker.reset()} className="w-full py-2 text-gray-400 text-sm">
          {t('practice.exit_cancel')}
        </button>
      </div>
    </div>
  );

  return { ConfirmDialog };
}
