import { useState } from 'react';
import { api } from '../api';
import { Card, Button, Input } from './ui';
import { Bot, Check, ExternalLink, ArrowRight } from './Icons';
import { useT } from '../i18n/I18nContext';

const STEPS = [
  { n: '1', titleKey: 'botWiz.step1Title', descKey: 'botWiz.step1Desc' },
  { n: '2', titleKey: 'botWiz.step2Title', descKey: 'botWiz.step2Desc' },
  { n: '3', titleKey: 'botWiz.step3Title', descKey: 'botWiz.step3Desc' },
  { n: '4', titleKey: 'botWiz.step4Title', descKey: 'botWiz.step4Desc' },
  { n: '5', titleKey: 'botWiz.step5Title', descKey: 'botWiz.step5Desc' },
];

/**
 * Inline (full-panel) bot connect wizard. Replaces the connections view while active.
 * onBack returns to the list; onConnected fires after a successful connect.
 */
export default function BotConnectWizard({ locationId, ssoPayload, onBack, onConnected }) {
  const t = useT();
  const [token, setToken] = useState('');
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const connect = async () => {
    setError('');
    if (!token.trim()) return setError(t('botWiz.errNoToken'));
    setBusy(true);
    try {
      const data = await api.call('POST', `/connections/${locationId}/bot`, ssoPayload, {
        botToken: token.trim(),
        label: label.trim(),
      });
      onConnected?.(data);
    } catch (err) {
      setError(err.message || t('botWiz.errConnectFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-fade-up">
      {/* Breadcrumb / back */}
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-800 mb-4">
        <ArrowRight size={15} className="rotate-180" /> {t('botWiz.backToConnections')}
      </button>

      <Card className="overflow-hidden">
        <div className="p-5 bg-gradient-to-br from-[#eaf4ff] to-white border-b border-slate-100 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-[#2563eb] ring-1 ring-blue-100">
            <Bot size={22} />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-slate-900">{t('botWiz.connectTitle')}</h2>
            <p className="text-[12.5px] text-slate-500">{t('botWiz.connectSubtitle')}</p>
          </div>
        </div>

        <div className="p-5 grid md:grid-cols-2 gap-6">
          {/* Left: instructions */}
          <div>
            <ol className="space-y-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-slate-900 text-white text-[12px] font-bold flex items-center justify-center">{s.n}</span>
                  <div>
                    <div className="text-[13.5px] font-semibold text-slate-800">{t(s.titleKey)}</div>
                    <div className="text-[12.5px] text-slate-500">{t(s.descKey)}</div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[12.5px] text-slate-500">
              {t('botWiz.alreadyHaveBot')}{' '}
              <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1784b8] hover:text-[#0f6a97]">@BotFather</a>{' '}
              {t('botWiz.andSend')} <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11.5px]">/mybots</code>.
            </div>
            <a
              href="https://t.me/BotFather"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1784b8] hover:text-[#0f6a97] mt-4"
            >
              {t('botWiz.openBotFather')} <ExternalLink size={13} />
            </a>
          </div>

          {/* Right: form */}
          <div className="space-y-3">
            <Input
              label={t('botWiz.tokenLabel')}
              placeholder="123456789:AaBbCc-DdEeFf..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
              error={error}
            />
            <Input
              label={t('botWiz.labelLabel')}
              placeholder={t('botWiz.labelPlaceholder')}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              hint={t('botWiz.labelHint')}
            />
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button variant="ghost" onClick={onBack}>{t('botWiz.cancel')}</Button>
              <Button onClick={connect} loading={busy}>
                {!busy && <Check size={17} />} {t('botWiz.connectBot')}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
