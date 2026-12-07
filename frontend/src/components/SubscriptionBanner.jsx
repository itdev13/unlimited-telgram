import { Clock, Lock, Spark, ArrowRight } from './Icons';
import { useT } from '../i18n/I18nContext';

/**
 * Shows trial countdown, or a subscribe/past-due prompt. `sub` is the subscription status
 * object from GET /subscription/status. `onViewPlans` switches to the Plans tab.
 */
export default function SubscriptionBanner({ sub, onViewPlans }) {
  const t = useT();
  if (!sub) return null;

  // Trialing — friendly countdown.
  if (sub.isTrial) {
    const d = sub.trialDaysLeft;
    return (
      <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r from-[#eaf7fe] to-[#f5fbff] border border-[#cdebfa]">
        <div className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-[#229ED9]/10 blur-2xl" />
        <div className="relative flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#1784b8] ring-1 ring-[#cdebfa] shrink-0">
            <Clock size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-bold text-slate-900">
              {d > 0 ? (d === 1 ? t('subBanner.trialDay', { days: d }) : t('subBanner.trialDays', { days: d })) : t('subBanner.trialEndsToday')}
            </div>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              {t('subBanner.trialContinues', { plan: sub.plan?.name || t('subBanner.theApp') })}
            </p>
          </div>
          <button
            onClick={onViewPlans}
            className="shrink-0 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-semibold hover:bg-slate-800 transition-colors"
          >
            {t('subBanner.viewPlans')} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  // Not entitled (past_due / trial-expired / canceled / inactive) — needs a subscription.
  if (sub.required && !sub.entitled) {
    const pastDue = sub.status === 'past_due';
    const trialExpired = !pastDue && sub.trialExpired;

    // Title + body vary by reason so a lapsed-trial user is told their trial ended
    // (and sent to plans to pay), not shown the same generic "subscribe" as a new user.
    let title;
    let body;
    if (pastDue) {
      title = t('subBanner.paymentNeeded');
      body = t('subBanner.paymentFailed');
    } else if (trialExpired) {
      title = t('subBanner.trialExpiredTitle');
      body = t('subBanner.trialExpiredBody');
    } else {
      title = t('subBanner.subscribeToActivate');
      body = t('subBanner.choosePlan');
    }

    return (
      <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
        <div className="relative flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-amber-600 ring-1 ring-amber-200 shrink-0">
            <Lock size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-bold text-slate-900">
              {title}
            </div>
            <p className="text-[12.5px] text-slate-600 mt-0.5">
              {body}
            </p>
          </div>
          <button
            onClick={onViewPlans}
            className="shrink-0 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-semibold hover:bg-slate-800 transition-colors"
          >
            <Spark size={15} /> {trialExpired ? t('subBanner.resubscribe') : t('subBanner.seePlans')}
          </button>
        </div>
      </div>
    );
  }

  // Active & entitled — compact chip handled elsewhere; nothing to warn about here.
  return null;
}
