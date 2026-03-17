import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import zh from '../i18n/zh.json';
import en from '../i18n/en.json';

const locales = { zh, en };
const I18nContext = createContext();
const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useLocalStorage('wordpal-settings', null);
  const [locale, setLocale] = useLocalStorage('wordpal-locale', 'zh');
  const t = (path) => {
    const keys = path.split('.');
    let val = locales[locale];
    for (const k of keys) val = val?.[k];
    return val || path;
  };

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      <I18nContext.Provider value={{ locale, setLocale, t }}>
        {children}
      </I18nContext.Provider>
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
export const useI18n = () => useContext(I18nContext);
