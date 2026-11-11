import { useState, useRef, useEffect } from 'react';
import { LANGUAGES } from '../i18n/languages';
import { useI18n } from '../i18n/I18nContext';

/**
 * Top-right language picker: a globe button that opens a dropdown of every
 * supported language (flag + native name + English name), with a check on the
 * active one. Closes on outside-click / Escape.
 */
export default function LanguageSelector() {
  const { lang, setLang, t, language } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('lang.choose')}
        className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-white ring-1 ring-slate-200 shadow-sm text-sm font-semibold text-slate-700 hover:border-tg hover:text-tg-dark transition"
      >
        {/* Globe / translate glyph */}
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18M12 3a9 9 0 100 18 9 9 0 000-18z" />
        </svg>
        <span className="hidden sm:inline">{language.native}</span>
        <span className="sm:hidden">{language.flag}</span>
        <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute end-0 mt-2 w-64 max-h-[70vh] overflow-y-auto bg-white rounded-2xl ring-1 ring-slate-200 shadow-[var(--shadow-card-hover)] py-1.5 z-50 animate-scale-in"
        >
          {LANGUAGES.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                role="option"
                aria-selected={active}
                onClick={() => { setLang(l.code); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${active ? 'bg-tg-light' : 'hover:bg-slate-50'}`}
              >
                <span className="text-xl leading-none shrink-0">{l.flag}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-slate-900 leading-tight">{l.native}</span>
                  <span className="block text-[12px] text-slate-500 leading-tight">{l.english}</span>
                </span>
                {active && (
                  <svg className="w-4 h-4 text-tg shrink-0" fill="none" stroke="currentColor" strokeWidth={2.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
