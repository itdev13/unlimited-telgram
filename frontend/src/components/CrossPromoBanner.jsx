/**
 * Cross-promo for our other GHL marketplace apps, shown inside Telegram Unlimited.
 * ExportKit + HelmDesk, side by side on md+, stacked on mobile. Premium v2 styling.
 */
const APPS = [
  {
    key: 'exportkit',
    emoji: '📦',
    name: 'ExportKit',
    tagline: 'Export & import all your data',
    badge: 'Pay as you go',
    desc: 'Move, back up or migrate Messages, Notes, Tasks, Opportunities, Forms, Links & Voice AI to CSV/JSON — in a few clicks.',
    href: 'https://marketplace.gohighlevel.com/integration/694f93f8a6babf0c821b1356',
    grad: 'from-[#1e40af] via-[#2563eb] to-[#3b82f6]',
    glow: 'shadow-[0_10px_34px_-10px_rgba(37,99,235,0.65)]',
    btnText: 'text-blue-700',
    btnHover: 'hover:bg-blue-50',
    descText: 'text-blue-50',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
      </svg>
    ),
  },
  {
    key: 'helmdesk',
    emoji: '🎧',
    name: 'HelmDesk',
    tagline: 'White-label helpdesk & tickets',
    badge: 'White-label',
    desc: 'Turn every inbound SMS, Email, WhatsApp, Live Chat, FB & IG message into a tracked ticket — SLA, Kanban, routing & a branded client portal. Embed the chat widget & contact form on your own site. Resell as your own.',
    href: 'https://marketplace.gohighlevel.com/integration/6a42b01a904c53a589aae692',
    grad: 'from-[#6d28d9] via-[#7c3aed] to-[#c026d3]',
    glow: 'shadow-[0_10px_34px_-10px_rgba(124,58,237,0.65)]',
    btnText: 'text-purple-700',
    btnHover: 'hover:bg-violet-50',
    descText: 'text-violet-50',
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
  },
];

export default function CrossPromoBanner() {
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-3.5">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          More from our team
        </span>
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
              <div className="w-11 h-11 rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                {app.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-white font-bold text-[15px] leading-tight">
                    {app.emoji} {app.name}
                  </h3>
                  <span className="inline-flex items-center bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ring-1 ring-white/25">
                    {app.badge}
                  </span>
                </div>
                <p className="text-white/90 text-xs font-medium mt-0.5">{app.tagline}</p>
                <p className={`${app.descText} text-xs leading-relaxed mt-1.5`}>{app.desc}</p>
              </div>
            </div>

            <div className="relative mt-4">
              <a
                href={app.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 bg-white ${app.btnHover} ${app.btnText} text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors`}
              >
                Install now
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
