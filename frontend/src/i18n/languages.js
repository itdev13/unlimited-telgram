/**
 * Supported UI languages for the selector. `code` is the BCP-47 base used for
 * auto-detection from the browser/location; `native` is shown prominently,
 * `english` as the subtitle, and `dir` drives RTL layout for Arabic/Hebrew.
 */
export const LANGUAGES = [
  { code: 'en', native: 'English',          english: 'English',             flag: '🇺🇸', dir: 'ltr' },
  { code: 'es', native: 'Español',          english: 'Spanish',             flag: '🇪🇸', dir: 'ltr' },
  { code: 'pt', native: 'Português',        english: 'Portuguese (Brazil)', flag: '🇧🇷', dir: 'ltr' },
  { code: 'it', native: 'Italiano',         english: 'Italian',             flag: '🇮🇹', dir: 'ltr' },
  { code: 'id', native: 'Bahasa Indonesia', english: 'Indonesian',          flag: '🇮🇩', dir: 'ltr' },
  { code: 'ar', native: 'العربية',          english: 'Arabic',              flag: '🇸🇦', dir: 'rtl' },
  { code: 'fr', native: 'Français',         english: 'French',              flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', native: 'Deutsch',          english: 'German',              flag: '🇩🇪', dir: 'ltr' },
  { code: 'hi', native: 'हिन्दी',            english: 'Hindi',               flag: '🇮🇳', dir: 'ltr' },
  { code: 'he', native: 'עברית',            english: 'Hebrew',              flag: '🇮🇱', dir: 'rtl' },
  { code: 'zh', native: '中文',              english: 'Chinese (Simplified)', flag: '🇨🇳', dir: 'ltr' },
];

export const DEFAULT_LANG = 'en';

export const RTL_LANGS = new Set(LANGUAGES.filter((l) => l.dir === 'rtl').map((l) => l.code));

export function getLanguage(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
