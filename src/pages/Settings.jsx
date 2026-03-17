import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings, useI18n } from '../context/SettingsContext';
import words from '../data/words.json';

export default function Settings() {
  const { settings, setSettings } = useSettings();
  const { t, locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const [showHint, setShowHint] = useState(true);

  const [level, setLevel] = useState(settings?.level || '');
  const [grade, setGrade] = useState(settings?.grade || '');
  const [semester, setSemester] = useState(settings?.semester || '');

  const levels = Object.keys(words);
  const CN_NUM = { 一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9 };
  const gradeOrder = s => CN_NUM[s[0]] ?? 99;
  const grades = level ? Object.keys(words[level]).sort((a,b) => gradeOrder(a) - gradeOrder(b)) : [];
  const semesters = level && grade ? Object.keys(words[level][grade]).sort() : [];

  const handleSave = () => {
    setSettings({ level, grade, semester });
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-800">{t('settings.title')}</h1>

      <div>
        <label className="text-sm font-semibold text-gray-600 block mb-2">{t('settings.level')}</label>
        <div className="flex gap-2">
          {levels.map(l => (
            <button key={l} onClick={() => { setLevel(l); setGrade(''); setSemester(''); }}
              className={`px-4 py-2 rounded-xl font-bold ${level === l ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
              {t(`levels.${l}`)}
            </button>
          ))}
        </div>
      </div>

      {grades.length > 0 && (
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">{t('settings.grade')}</label>
          <div className="flex flex-wrap gap-2">
            {grades.map(g => (
              <button key={g} onClick={() => { setGrade(g); setSemester(''); }}
                className={`px-4 py-2 rounded-xl font-bold ${grade === g ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                {g}
              </button>
            ))}
          </div>
        </div>
      )}

      {semesters.length > 0 && (
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">{t('settings.semester')}</label>
          <div className="flex gap-2">
            {semesters.map(s => (
              <button key={s} onClick={() => setSemester(s)}
                className={`px-4 py-2 rounded-xl font-bold ${semester === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="text-sm font-semibold text-gray-600 block mb-2">{t('settings.language')}</label>
        <div className="flex gap-2">
          <button onClick={() => setLocale('zh')} className={`px-4 py-2 rounded-xl font-bold ${locale === 'zh' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>中文</button>
          <button onClick={() => setLocale('en')} className={`px-4 py-2 rounded-xl font-bold ${locale === 'en' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>English</button>
        </div>
      </div>

      {showHint && (
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-center justify-between">
          <span className="text-sm text-gray-600">{t('settings.sync_hint')}</span>
          <button onClick={() => setShowHint(false)} className="text-xs text-gray-400 ml-2">{t('settings.dismiss')}</button>
        </div>
      )}

      <button onClick={handleSave} disabled={!level || !grade || !semester}
        className="w-full py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-light disabled:opacity-40 transition-all">
        {t('onboarding.start')}
      </button>
    </div>
  );
}
