/**
 * Cross-promo for our other GHL marketplace apps, shown inside Telegram Unlimited.
 * ExportKit + HelpDesk, side by side on md+, stacked on mobile. Premium v2 styling.
 */
import { useT } from '../i18n/I18nContext';

const APPS = [
  {
    key: 'exportkit',
    emoji: '📦',
    name: 'ExportKit',
    taglineKey: 'promo.exportkitTagline',
    badgeKey: 'promo.exportkitBadge',
    descKey: 'promo.exportkitDesc',
    href: 'https://marketplace.gohighlevel.com/integration/694f93f8a6babf0c821b1356',
    grad: 'from-[#1e40af] via-[#2563eb] to-[#3b82f6]',
    glow: 'shadow-[0_10px_34px_-10px_rgba(37,99,235,0.65)]',
    btnText: 'text-blue-700',
    btnHover: 'hover:bg-blue-50',
    descText: 'text-blue-50',
    logo: '/exportkit-icon.svg',
  },
  {
    key: 'helmdesk',
    emoji: '🎧',
    name: 'HelpDesk',
    taglineKey: 'promo.helmdeskTagline',
    badgeKey: 'promo.helmdeskBadge',
    descKey: 'promo.helmdeskDesc',
    href: 'https://marketplace.gohighlevel.com/integration/6a42b01a904c53a589aae692',
    grad: 'from-[#6d28d9] via-[#7c3aed] to-[#c026d3]',
    glow: 'shadow-[0_10px_34px_-10px_rgba(124,58,237,0.65)]',
    btnText: 'text-purple-700',
    btnHover: 'hover:bg-violet-50',
    descText: 'text-violet-50',
    logo: '/helpdesk-icon.svg',
  },
];

export default function CrossPromoBanner() {
  const t = useT();
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-3.5">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{t('promo.moreFromTeam')}</span>
        <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {APPS.map((app) => (
          <div
            key={app.key}
            className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${app.grad} ${app.glow} p-5 flex flex-col transition-all duration-200 hover:-translate-y-0.5`}
          >
            {/* subtle decorative glow */}
            <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/10 blur-2xl" />

            <div className="relative flex items-start gap-3 flex-1 min-w-0">
              <div className="w-11 h-11 rounded-xl overflow-hidden ring-1 ring-white/30 shadow-sm flex-shrink-0 bg-white/10">
                <img src={app.logo} alt={`${app.name} logo`} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-white font-bold text-[15px] leading-tight">
                    {app.emoji} {app.name}
                  </h3>
                  <span className="inline-flex items-center bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ring-1 ring-white/25">
                    {t(app.badgeKey)}
                  </span>
                </div>
                <p className="text-white/90 text-xs font-medium mt-0.5">{t(app.taglineKey)}</p>
                <p className={`${app.descText} text-xs leading-relaxed mt-1.5`}>{t(app.descKey)}</p>
              </div>
            </div>

            <div className="relative mt-4">
              <a
                href={app.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 bg-white ${app.btnHover} ${app.btnText} text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors`}
              >{t('promo.installNow')}
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
