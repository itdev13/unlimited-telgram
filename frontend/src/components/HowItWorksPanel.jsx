import { ExternalLink } from './Icons';
import { useT } from '../i18n/I18nContext';

/**
 * Embeds the standalone explainer (public/telegram-explainer.html) that walks through
 * every connector behaviour: two-way sync, replying from the Telegram app, the contact
 * custom fields, and how a Telegram chat merges into a contact you already had.
 *
 * It is a plain HTML file rather than a React panel on purpose — it is also linked from
 * the Marketplace listing and support replies, so it has to stand on its own without the
 * app shell, SSO or a build step.
 */
const EXPLAINER_URL = '/telegram-explainer.html';

export default function HowItWorksPanel() {
  const t = useT();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[13px] text-slate-500">{t('howto.subtitle')}</p>
        <a
          href={EXPLAINER_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1784b8] hover:text-[#0f6a95]"
        >
          {t('howto.openFull')} <ExternalLink size={13} />
        </a>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[var(--shadow-card)] overflow-hidden">
        <iframe
          src={EXPLAINER_URL}
          title={t('howto.title')}
          loading="lazy"
          className="w-full block h-[620px] sm:h-[700px] border-0"
        />
      </div>
    </div>
  );
}
