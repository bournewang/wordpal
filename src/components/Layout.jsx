import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useI18n, useSettings } from '../context/SettingsContext';

export default function Layout() {
  const { t, locale, setLocale } = useI18n();
  const { settings } = useSettings();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-primary no-underline">{t('app_name')}</Link>
          <div className="flex items-center gap-3">
            <button onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
              className="text-sm px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200" aria-label="Switch language">
              {locale === 'zh' ? 'EN' : '中文'}
            </button>
            {settings && (
              <button onClick={() => navigate('/settings')} className="text-gray-500 hover:text-primary" aria-label="Settings">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
