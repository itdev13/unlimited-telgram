import { useState } from 'react';
import { api } from '../api';
import ConnectionCard from './ConnectionCard';
import BotConnectWizard from './BotConnectWizard';
import PhoneConnectWizard from './PhoneConnectWizard';
import { Modal, Card, Button, SectionTitle, Badge } from './ui';
import { Bot, Phone, Plus, Lock, Trash } from './Icons';
import { useT } from '../i18n/I18nContext';

function LimitHint({ used, limit, label }) {
  const unlimited = limit >= 9999;
  return (
    <span className="text-[11.5px] text-slate-400">
      {used}/{unlimited ? '∞' : limit} {label}
    </span>
  );
}

export default function ConnectionsPanel({ locationId, ssoPayload, connections, plan, entitled, onChanged, onViewPlans }) {
  const t = useT();
  const [wizard, setWizard] = useState(null); // null | 'bot' | 'phone'
  const [disconnect, setDisconnect] = useState(null); // { type, conn }
  const [busy, setBusy] = useState(false);

  const bots = connections?.bots || [];
  const phones = connections?.phones || [];
  // Plans sell a COMBINED "Telegram Accounts" pool (bots + phones together).
  const limit = plan?.connectionLimit ?? 0;
  const used = bots.length + phones.length;
  const canAddMore = entitled && used < limit;
  const canAddBot = canAddMore;
  const canAddPhone = canAddMore;

  const doDisconnect = async () => {
    setBusy(true);
    try {
      const { type, conn } = disconnect;
      await api.call('DELETE', `/connections/${locationId}/${type}/${conn.id}`, ssoPayload);
      setDisconnect(null);
      onChanged?.();
    } catch {
      // surfaced via onChanged refetch; keep modal open on failure
    } finally {
      setBusy(false);
    }
  };

  const AddTile = ({ icon, title, desc, canAdd, onAdd, used, limit, label }) => (
    <button
      onClick={canAdd ? onAdd : onViewPlans}
      className={`group text-left rounded-2xl border-2 border-dashed p-4 transition-all ${
        canAdd ? 'border-slate-200 hover:border-[#229ED9] hover:bg-[#f5fbff]' : 'border-slate-200 bg-slate-50/60'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${canAdd ? 'bg-[#e8f6fd] text-[#1784b8]' : 'bg-slate-100 text-slate-400'}`}>
          {canAdd ? icon : <Lock size={18} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-semibold text-slate-800 flex items-center gap-2">
            {title}
            {canAdd && <Plus size={15} className="text-slate-400 group-hover:text-[#229ED9] transition-colors" />}
          </div>
          <div className="text-[12px] text-slate-500">{canAdd ? desc : (entitled ? t('conn.limitReached') : t('conn.subscribeToAdd'))}</div>
        </div>
        <LimitHint used={used} limit={limit} label={label} />
      </div>
    </button>
  );

  // Inline wizards replace the whole connections view (no modal).
  if (wizard === 'bot') {
    return (
      <BotConnectWizard
        locationId={locationId}
        ssoPayload={ssoPayload}
        onBack={() => setWizard(null)}
        onConnected={() => { setWizard(null); onChanged?.(); }}
      />
    );
  }
  if (wizard === 'phone') {
    return (
      <PhoneConnectWizard
        locationId={locationId}
        ssoPayload={ssoPayload}
        onBack={() => setWizard(null)}
        onConnected={() => { setWizard(null); onChanged?.(); }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Bots */}
      <section>
        <SectionTitle count={bots.length} countTone="tg">{t('conn.botsTitle')}</SectionTitle>
        <div className="grid gap-3 stagger">
          {bots.map((b) => (
            <ConnectionCard key={b.id} type="bot" conn={b} onDisconnect={(conn) => setDisconnect({ type: 'bot', conn })} />
          ))}
          <AddTile
            icon={<Bot size={20} />}
            title={t('conn.addBotTitle')}
            desc={t('conn.addBotDesc')}
            canAdd={canAddBot}
            onAdd={() => setWizard('bot')}
            used={used}
            limit={limit}
            label={t('conn.accounts')}
          />
        </div>
      </section>

      {/* Phones */}
      <section>
        <SectionTitle count={phones.length} countTone="green">{t('conn.phonesTitle')}</SectionTitle>
        <div className="grid gap-3 stagger">
          {phones.map((p) => (
            <ConnectionCard key={p.id} type="phone" conn={p} onDisconnect={(conn) => setDisconnect({ type: 'phone', conn })} />
          ))}
          <AddTile
            icon={<Phone size={20} />}
            title={t('conn.addPhoneTitle')}
            desc={t('conn.addPhoneDesc')}
            canAdd={canAddPhone}
            onAdd={() => setWizard('phone')}
            used={used}
            limit={limit}
            label={t('conn.accounts')}
          />
        </div>
      </section>

      {/* Disconnect confirmation (stays a small modal) */}
      <Modal open={!!disconnect} onClose={() => setDisconnect(null)} maxWidth="max-w-sm">
        <Card className="p-5">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
            <Trash size={20} />
          </div>
          <h3 className="text-[16px] font-bold text-slate-900">{t('conn.disconnectConfirmTitle', { type: disconnect?.type })}</h3>
          <p className="text-[13px] text-slate-500 mt-1.5">
            {t('conn.disconnectConfirmBody', { type: disconnect?.type })}
          </p>
          <div className="flex justify-end gap-2.5 mt-5">
            <Button variant="ghost" onClick={() => setDisconnect(null)}>{t('conn.keepIt')}</Button>
            <Button variant="danger" loading={busy} onClick={doDisconnect}>{t('conn.disconnect')}</Button>
          </div>
        </Card>
      </Modal>
    </div>
  );
}
