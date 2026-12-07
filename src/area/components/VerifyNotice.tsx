import { useState } from 'react';
import type { Locale } from '../../routes';
import { api } from '../api';
import { ApiError } from '../errors';
import { messageFor } from '../format';
import { STRINGS } from '../strings';

/**
 * Why an unverified account cannot like, report or publish, and the way out: send the
 * link again. `alert` when it answers something the visitor just tried.
 */
export function VerifyNotice({ locale, alert = false }: { locale: Locale; alert?: boolean }) {
  const t = STRINGS[locale].common;
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  const resend = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.resendVerification();
      setResult(t.resent);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ALREADY_VERIFIED') setResult(t.alreadyVerified);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="area-verify">
      <p className="area-note" role={alert ? 'alert' : undefined}>
        {t.verifyWhy}
      </p>
      {result === null && (
        <button type="button" className="area-linkbtn" disabled={busy} onClick={() => void resend()}>
          {t.resend}
        </button>
      )}
      <p className="area-note" role="status">
        {result}
      </p>
      {error !== null && (
        <p className="area-inline-error" role="alert">
          {messageFor(error, locale)}
        </p>
      )}
    </div>
  );
}
