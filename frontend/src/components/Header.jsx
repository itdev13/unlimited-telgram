import { Badge } from './ui';
import { useT } from '../i18n/I18nContext';
import LanguageSelector from './LanguageSelector';

export default function Header({ connectedCount = 0 }) {
  const t = useT();
  return (
    <header className="flex items-start justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3.5">
        <div className="relative w-12 h-12 rounded-2xl overflow-hidden shadow-[var(--shadow-glow-tg)] ring-1 ring-black/5">
          <img src="/logo.jpg" alt="Telegram Unlimited" className="w-full h-full object-cover" />
        </div>
        <div>
          <h1 className="text-[20px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Telegram Unlimited
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">{t('header.tagline')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {connectedCount > 0 && (
          <Badge tone="green" dot>
            {t('header.connectedCount', { count: connectedCount })}
          </Badge>
        )}
        <LanguageSelector />
      </div>
    </header>
  );
}
