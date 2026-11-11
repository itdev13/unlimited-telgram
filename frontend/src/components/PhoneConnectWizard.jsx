import { useState, useEffect, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import { api } from '../api';
import { Card, Button, Input } from './ui';
import { Phone, Check, ArrowRight } from './Icons';
import { useT } from '../i18n/I18nContext';

/**
 * Inline (full-panel) phone connect wizard: number → OTP → (optional) 2FA, plus a
 * QR-login path (scan with an already-logged-in Telegram app — no code needed).
 * Mirrors the backend gramjs flow and the PHONE_ALREADY_CONNECTED transfer case.
 */
export default function PhoneConnectWizard({ locationId, ssoPayload, onBack, onConnected }) {
  const t = useT();
  const [step, setStep] = useState('phone'); // phone | code | twofa | qr
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [transfer, setTransfer] = useState(null);

  // QR state
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrLoading, setQrLoading] = useState(false);
  const [qr2fa, setQr2fa] = useState(false);
  const qrPollRef = useRef(null);
  const qrActiveRef = useRef(false);

  const order = ['phone', 'code', 'twofa'];

  const sendCode = async (confirmTransfer = false) => {
    setError('');
    if (!/^\+[1-9]\d{6,14}$/.test(phone.trim())) return setError(t('phoneWiz.errInvalidPhone'));
    setBusy(true);
    try {
      await api.call('POST', `/connections/${locationId}/phone/send-code`, ssoPayload, {
        phoneNumber: phone.trim(),
        confirmTransfer,
      });
      setTransfer(null);
      setStep('code');
    } catch (err) {
      if (err.code === 'PHONE_ALREADY_CONNECTED') setTransfer(err.details || {});
      else setError(err.message || t('phoneWiz.errSendFailed'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError('');
    if (!code.trim()) return setError(t('phoneWiz.errEnterCode'));
    setBusy(true);
    try {
      const data = await api.call('POST', `/connections/${locationId}/phone/verify-code`, ssoPayload, { phoneCode: code.trim() });
      if (data?.require2FA) setStep('twofa');
      else onConnected?.(data);
    } catch (err) {
      setError(err.message || t('phoneWiz.errInvalidCode'));
    } finally {
      setBusy(false);
    }
  };

  const submit2fa = async () => {
    setError('');
    if (!password) return setError(t('phoneWiz.errEnter2fa'));
    setBusy(true);
    try {
      const data = await api.call('POST', `/connections/${locationId}/phone/submit-2fa`, ssoPayload, { password });
      onConnected?.(data);
    } catch (err) {
      setError(err.message || t('phoneWiz.errIncorrectPassword'));
    } finally {
      setBusy(false);
    }
  };

  // ── QR login ──────────────────────────────────────────
  const renderQr = useCallback(async (url) => {
    try {
      const dataUrl = await QRCode.toDataURL(url, { width: 230, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } });
      if (qrActiveRef.current) setQrDataUrl(dataUrl);
    } catch {
      /* ignore */
    }
  }, []);

  const stopQrPolling = useCallback(() => {
    if (qrPollRef.current) { clearInterval(qrPollRef.current); qrPollRef.current = null; }
  }, []);

  const pollQrStatus = useCallback(async () => {
    try {
      const data = await api.call('GET', `/connections/${locationId}/phone/qr/status`, ssoPayload);
      if (!qrActiveRef.current) return;
      if (data?.status === 'waiting') { if (data.url) renderQr(data.url); return; }
      if (data?.status === 'password') { setQr2fa(true); return; }
      if (data?.status === 'success') { stopQrPolling(); qrActiveRef.current = false; onConnected?.(data); return; }
      if (data?.status === 'expired') { stopQrPolling(); setError(t('phoneWiz.qrExpired')); startQrLogin(); return; } // eslint-disable-line no-use-before-define
    } catch (err) {
      if (!qrActiveRef.current) return;
      setError(err.message || t('phoneWiz.qrLoginFailed'));
    }
  }, [locationId, ssoPayload, renderQr, stopQrPolling, onConnected]);

  const startQrLogin = useCallback(async () => {
    setError('');
    setQr2fa(false);
    setQrDataUrl('');
    setQrLoading(true);
    setStep('qr');
    qrActiveRef.current = true;
    stopQrPolling();
    try {
      const data = await api.call('POST', `/connections/${locationId}/phone/qr/start`, ssoPayload);
      if (data?.url) await renderQr(data.url);
      setQrLoading(false);
      qrPollRef.current = setInterval(pollQrStatus, 2500);
    } catch (err) {
      setQrLoading(false);
      setError(err.message || t('phoneWiz.qrStartFailed'));
      setStep('phone');
      qrActiveRef.current = false;
    }
  }, [locationId, ssoPayload, renderQr, pollQrStatus, stopQrPolling]);

  const submitQrPassword = async () => {
    setError('');
    if (!password) return setError(t('phoneWiz.errEnter2fa'));
    setBusy(true);
    stopQrPolling();
    try {
      const data = await api.call('POST', `/connections/${locationId}/phone/qr/2fa`, ssoPayload, { password });
      qrActiveRef.current = false;
      onConnected?.(data);
    } catch (err) {
      setError(err.message || t('phoneWiz.errIncorrectPassword'));
      qrPollRef.current = setInterval(pollQrStatus, 2500); // resume in case of retry
    } finally {
      setBusy(false);
    }
  };

  const leaveQr = useCallback(() => {
    qrActiveRef.current = false;
    stopQrPolling();
    setQrDataUrl('');
    setQr2fa(false);
    setStep('phone');
    api.call('POST', `/connections/${locationId}/phone/qr/cancel`, ssoPayload).catch(() => {});
  }, [locationId, ssoPayload, stopQrPolling]);

  useEffect(() => () => { qrActiveRef.current = false; if (qrPollRef.current) clearInterval(qrPollRef.current); }, []);

  return (
    <div className="animate-fade-up max-w-xl">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-800 mb-4">
        <ArrowRight size={15} className="rotate-180" /> {t('phoneWiz.backToConnections')}
      </button>

      <Card className="overflow-hidden">
        <div className="p-5 bg-gradient-to-br from-[#eafdf4] to-white border-b border-slate-100 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-emerald-600 ring-1 ring-emerald-100">
            <Phone size={22} />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-slate-900">{t('phoneWiz.title')}</h2>
            <p className="text-[12.5px] text-slate-500">{t('phoneWiz.subtitle')}</p>
          </div>
        </div>

        {/* Step dots (hidden during QR) */}
        {step !== 'qr' && (
          <div className="px-5 pt-4 flex items-center gap-2">
            {order.map((s, i) => (
              <span key={s} className={`h-1.5 rounded-full flex-1 transition-colors ${order.indexOf(step) >= i ? 'bg-[#229ED9]' : 'bg-slate-200'}`} />
            ))}
          </div>
        )}

        <div className="p-5 space-y-4">
          {step === 'phone' && (
            <>
              <Input
                label={t('phoneWiz.phoneLabel')}
                placeholder="+14155551234"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={!transfer ? error : ''}
                hint={t('phoneWiz.phoneHint')}
              />
              {transfer && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-[12.5px] text-amber-800">
                  {t('phoneWiz.conflictBefore')}{transfer.displayName ? ` ${t('phoneWiz.conflictAs', { name: transfer.displayName })}` : ''}{t('phoneWiz.conflictAfter')}
                  <div className="mt-2.5 flex gap-2">
                    <Button size="sm" variant="dark" loading={busy} onClick={() => sendCode(true)}>{t('phoneWiz.moveHere')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setTransfer(null)}>{t('common.cancel')}</Button>
                  </div>
                </div>
              )}

              {/* QR alternative */}
              {!transfer && (
                <div className="pt-1">
                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{t('phoneWiz.or')}</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <Button variant="ghost" className="w-full" onClick={startQrLogin}>{t('phoneWiz.qrLoginBtn')}</Button>
                  <p className="text-[12px] text-slate-400 mt-1.5 text-center">{t('phoneWiz.qrLoginHint')}</p>
                </div>
              )}
            </>
          )}

          {step === 'code' && (
            <Input label={t('phoneWiz.codeLabel')} placeholder="12345" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} error={error} hint={t('phoneWiz.codeHint', { phone })} />
          )}

          {step === 'twofa' && (
            <Input label={t('phoneWiz.twoFaLabel')} type="password" placeholder={t('phoneWiz.twoFaPlaceholder')} value={password} onChange={(e) => setPassword(e.target.value)} error={error} hint={t('phoneWiz.twoFaHint')} />
          )}

          {step === 'qr' && (
            qr2fa ? (
              <Input label={t('phoneWiz.twoFaLabel')} type="password" placeholder={t('phoneWiz.twoFaPlaceholder')} value={password} onChange={(e) => setPassword(e.target.value)} error={error} hint={t('phoneWiz.qr2faHint')} />
            ) : (
              <div className="flex flex-col items-center">
                <p className="text-[13px] text-slate-500 mb-4 text-center">{t('phoneWiz.qrScanDesc')}</p>
                <div className="w-[238px] h-[238px] rounded-2xl ring-1 ring-slate-200 bg-white flex items-center justify-center overflow-hidden shadow-sm">
                  {qrLoading || !qrDataUrl ? (
                    <span className="text-xs text-slate-400">{t('phoneWiz.generatingQr')}</span>
                  ) : (
                    <img src={qrDataUrl} alt={t('phoneWiz.qrAlt')} className="w-[230px] h-[230px]" />
                  )}
                </div>
                {error && <p className="text-[12.5px] text-rose-600 mt-3">{error}</p>}
                <ol className="mt-5 space-y-2 self-stretch">
                  {[t('phoneWiz.qrStep1'), t('phoneWiz.qrStep2'), t('phoneWiz.qrStep3')].map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[13px] text-slate-600">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                      {line}
                    </li>
                  ))}
                </ol>
                <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {t('phoneWiz.waitingToScan')}
                </div>
              </div>
            )
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            {step !== 'qr' && <Button variant="ghost" onClick={onBack}>{t('common.cancel')}</Button>}
            {step === 'phone' && !transfer && <Button onClick={() => sendCode(false)} loading={busy}>{t('phoneWiz.sendCode')}</Button>}
            {step === 'code' && <Button onClick={verify} loading={busy}>{!busy && <Check size={17} />} {t('phoneWiz.verify')}</Button>}
            {step === 'twofa' && <Button onClick={submit2fa} loading={busy}>{!busy && <Check size={17} />} {t('phoneWiz.connect')}</Button>}
            {step === 'qr' && qr2fa && <Button onClick={submitQrPassword} loading={busy}>{!busy && <Check size={17} />} {t('phoneWiz.connect')}</Button>}
            {step === 'qr' && !qr2fa && <Button variant="ghost" onClick={leaveQr}>{t('phoneWiz.usePhoneInstead')}</Button>}
          </div>
        </div>
      </Card>
    </div>
  );
}
