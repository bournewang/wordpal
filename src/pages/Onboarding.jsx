import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings, useI18n } from '../context/SettingsContext';
import words from '../data/words.json';

const levels = Object.keys(words);

export default function Onboarding() {
  const { setSettings } = useSettings();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState('');
  const [grade, setGrade] = useState('');
  const [semester, setSemester] = useState('');

  const CN_NUM = { 一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9 };
  const gradeOrder = s => CN_NUM[s[0]] ?? 99;
  const grades = level ? Object.keys(words[level]).sort((a,b) => gradeOrder(a) - gradeOrder(b)) : [];
  const semesters = level && grade ? Object.keys(words[level][grade]).sort() : [];

  const handleFinish = () => {
    setSettings({ level, grade, semester });
    navigate('/');
  };

  const steps = [
    // Step 0: Level
    <div key="level" className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-700">{t('onboarding.level')}</h2>
      <div className="grid grid-cols-2 gap-4">
        {levels.map(l => (
          <button
            key={l}
            onClick={() => { setLevel(l); setGrade(''); setSemester(''); setStep(1); }}
            className={`p-6 rounded-2xl text-lg font-bold transition-all ${level === l ? 'bg-primary text-white scale-105 shadow-lg' : 'bg-white text-gray-700 shadow hover:shadow-md hover:scale-102'}`}
          >
            {t(`levels.${l}`)}
          </button>
        ))}
      </div>
    </div>,
    // Step 1: Grade
    <div key="grade" className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-700">{t('onboarding.grade')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {grades.map(g => (
          <button
            key={g}
            onClick={() => { setGrade(g); setSemester(''); setStep(2); }}
            className={`p-4 rounded-2xl font-bold transition-all ${grade === g ? 'bg-primary text-white scale-105 shadow-lg' : 'bg-white text-gray-700 shadow hover:shadow-md'}`}
          >
            {g}
          </button>
        ))}
      </div>
    </div>,
    // Step 2: Semester
    <div key="semester" className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-700">{t('onboarding.semester')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {semesters.map(s => (
          <button
            key={s}
            onClick={() => { setSemester(s); }}
            className={`p-4 rounded-2xl font-bold transition-all ${semester === s ? 'bg-primary text-white scale-105 shadow-lg' : 'bg-white text-gray-700 shadow hover:shadow-md'}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>,
  ];

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-primary text-center mb-2">{t('onboarding.title')}</h1>
        <p className="text-gray-500 text-center mb-8">{t('onboarding.subtitle')}</p>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2].map(i => (
            <div key={i} className={`w-3 h-3 rounded-full transition-all ${i <= step ? 'bg-primary scale-110' : 'bg-gray-300'}`} />
          ))}
        </div>

        {steps[step]}

        <div className="flex justify-between mt-8">
          {step > 0 ? (
            <button onClick={() => setStep(step - 1)} className="px-6 py-2 rounded-xl text-gray-500 hover:bg-gray-100">
              {t('onboarding.back')}
            </button>
          ) : <div />}
          {step === 2 && semester && (
            <button onClick={handleFinish} className="px-6 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-light transition-colors">
              {t('onboarding.start')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
