import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { LANGUAGES, DEFAULT_LANG, RTL_LANGS, getLanguage } from './languages';
import { dictionaries } from './dictionaries';

const STORAGE_KEY = 'tg_lang';

const I18nContext = createContext({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: (key) => key,
  dir: 'ltr',
});

/** Resolve an initial language: saved choice → browser language → English. */
function detectInitialLang() {
  // 1. Explicit saved choice wins.
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch {
    /* ignore */
  }
  // 2. Browser/location languages (navigator.languages is ordered by preference).
  try {
    const prefs = navigator.languages || [navigator.language || ''];
    for (const pref of prefs) {
      const base = String(pref).toLowerCase().split('-')[0];
      if (LANGUAGES.some((l) => l.code === base)) return base;
    }
  } catch {
    /* ignore */
  }
  // 3. Fallback.
  return DEFAULT_LANG;
}

/** Look up a dotted key path in a dictionary object. */
function lookup(dict, key) {
  if (!dict) return undefined;
  if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
  return key.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), dict);
}

export function I18nProvider({ children, initialLang }) {
  const [lang, setLangState] = useState(() => initialLang || detectInitialLang());

  const setLang = useCallback((code) => {
    if (!LANGUAGES.some((l) => l.code === code)) return;
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  /**
   * Apply a language detected from an external source (e.g. the CRM location's
   * locale), but ONLY if the user hasn't already chosen one explicitly — a saved
   * choice always wins. Does not itself persist, so the location preference
   * doesn't masquerade as a manual choice on later visits.
   */
  const applyDetectedLang = useCallback((code) => {
    if (!code || !LANGUAGES.some((l) => l.code === code)) return;
    try {
      if (localStorage.getItem(STORAGE_KEY)) return; // user already chose — respect it
    } catch {
      /* ignore */
    }
    setLangState(code);
  }, []);

  const dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';

  // Reflect language + direction on <html> so the whole document (and native
  // controls, scrollbars) follow, and screen readers announce the right lang.
  useEffect(() => {
    try {
      document.documentElement.setAttribute('lang', lang);
      document.documentElement.setAttribute('dir', dir);
    } catch {
      /* ignore */
    }
  }, [lang, dir]);

  /**
   * Translate a key. Supports {placeholder} interpolation via vars.
   * Falls back: current language → English → the key itself (so a missing
   * translation shows the English string, never a blank).
   */
  const t = useCallback(
    (key, vars) => {
      let str = lookup(dictionaries[lang], key);
      if (str == null) str = lookup(dictionaries[DEFAULT_LANG], key);
      if (str == null) str = key;
      if (vars && typeof str === 'string') {
        str = str.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
      }
      return str;
    },
    [lang],
  );

  const value = useMemo(
    () => ({ lang, setLang, applyDetectedLang, t, dir, language: getLanguage(lang) }),
    [lang, setLang, applyDetectedLang, t, dir],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

/** Convenience hook returning just the translate function. */
export function useT() {
  return useContext(I18nContext).t;
}
