import { SectionTitle } from './ui';
import { useT } from '../i18n/I18nContext';

const TRIGGERS = [
  ['💬', 'workflows.trigNewMessageName', 'workflows.trigNewMessageDesc'],
  ['🚀', 'workflows.trigNewSubscriberName', 'workflows.trigNewSubscriberDesc'],
  ['⌨️', 'workflows.trigBotCommandName', 'workflows.trigBotCommandDesc'],
  ['📎', 'workflows.trigMediaReceivedName', 'workflows.trigMediaReceivedDesc'],
  ['🔄', 'workflows.trigReactivatedName', 'workflows.trigReactivatedDesc'],
  ['⚠️', 'workflows.trigMessageFailedName', 'workflows.trigMessageFailedDesc'],
  ['🔘', 'workflows.trigButtonClickedName', 'workflows.trigButtonClickedDesc'],
  ['✏️', 'workflows.trigMessageEditedName', 'workflows.trigMessageEditedDesc'],
  ['➕', 'workflows.trigMemberJoinedName', 'workflows.trigMemberJoinedDesc'],
  ['➖', 'workflows.trigMemberLeftName', 'workflows.trigMemberLeftDesc'],
  ['🚫', 'workflows.trigBotBlockedName', 'workflows.trigBotBlockedDesc'],
  ['✅', 'workflows.trigBotUnblockedName', 'workflows.trigBotUnblockedDesc'],
];

const ACTIONS = [
  ['📤', 'workflows.actSendMessageName', 'workflows.actSendMessageDesc'],
  ['🔘', 'workflows.actSendButtonsName', 'workflows.actSendButtonsDesc'],
  ['📱', 'workflows.actSendPhoneName', 'workflows.actSendPhoneDesc'],
  ['👥', 'workflows.actSendGroupName', 'workflows.actSendGroupDesc'],
  ['😀', 'workflows.actReactEmojiName', 'workflows.actReactEmojiDesc'],
  ['↗️', 'workflows.actForwardName', 'workflows.actForwardDesc'],
  ['📌', 'workflows.actPinName', 'workflows.actPinDesc'],
  ['✏️', 'workflows.actEditName', 'workflows.actEditDesc'],
  ['🗑️', 'workflows.actDeleteName', 'workflows.actDeleteDesc'],
  ['🔗', 'workflows.actInviteLinkName', 'workflows.actInviteLinkDesc'],
  ['🛡️', 'workflows.actGroupPermsName', 'workflows.actGroupPermsDesc'],
  ['🚪', 'workflows.actRemoveGroupName', 'workflows.actRemoveGroupDesc'],
  ['☑️', 'workflows.actAnswerCallbackName', 'workflows.actAnswerCallbackDesc'],
];

function Item({ emoji, name, desc, tone }) {
  return (
    <div className="group flex items-start gap-3 bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:border-slate-300 transition-all">
      <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center text-[17px] shrink-0">{emoji}</div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[13.5px] font-semibold text-slate-900 truncate">{name}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${tone}`} />
        </div>
        <div className="text-[12px] text-slate-400 leading-snug mt-0.5">{desc}</div>
      </div>
    </div>
  );
}

export default function WorkflowsPanel() {
  const t = useT();
  return (
    <div className="space-y-7">
      <div className="rounded-2xl p-4 bg-gradient-to-r from-[#eaf7fe] to-[#f5fbff] border border-[#cdebfa] text-[13px] text-slate-600">
        <span className="font-semibold text-slate-800">{t('workflows.bannerTitle')}</span>{' '}
        {t('workflows.bannerBody', { triggers: TRIGGERS.length, actions: ACTIONS.length })}
      </div>

      <section>
        <SectionTitle count={TRIGGERS.length} countTone="green">{t('workflows.triggersTitle')}</SectionTitle>
        <div className="grid sm:grid-cols-2 gap-3">
          {TRIGGERS.map(([e, n, d]) => <Item key={n} emoji={e} name={t(n)} desc={t(d)} tone="bg-emerald-500" />)}
        </div>
      </section>

      <section>
        <SectionTitle count={ACTIONS.length} countTone="tg">{t('workflows.actionsTitle')}</SectionTitle>
        <div className="grid sm:grid-cols-2 gap-3">
          {ACTIONS.map(([e, n, d]) => <Item key={n} emoji={e} name={t(n)} desc={t(d)} tone="bg-[#229ED9]" />)}
        </div>
      </section>
    </div>
  );
}
