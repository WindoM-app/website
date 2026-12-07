import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Locale } from '../../routes';
import { useBootstrappedAuth } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { ReportReason } from '../types';
import { ActionError } from './ActionError';

const REASONS: ReportReason[] = ['spam', 'offensive', 'broken', 'other'];

/** Report a template or a collection: the same reasons, one report per account. */
export function ReportForm({
  locale,
  title,
  already,
  send,
}: {
  locale: Locale;
  title: string;
  already: string;
  send: (reason: ReportReason) => Promise<{ alreadyReported?: boolean } | undefined>;
}) {
  const t = STRINGS[locale];
  const status = useBootstrappedAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('spam');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'sent' | 'already' | null>(null);
  const [error, setError] = useState<unknown>(null);

  if (status === 'unknown') {
    return (
      <button type="button" className="btn btn-secondary area-btn" disabled>
        {t.detail.report}
      </button>
    );
  }

  if (status !== 'authed') {
    return (
      <Link
        className="btn btn-secondary area-btn"
        to={`${areaPath(locale, '/signin')}?next=${encodeURIComponent(location.pathname)}`}
      >
        {t.detail.reportSignIn}
      </Link>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await send(reason);
      setResult(res?.alreadyReported ? 'already' : 'sent');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="area-disclosure">
      <button
        type="button"
        className="btn btn-secondary area-btn"
        aria-expanded={open}
        aria-controls="report-form"
        onClick={() => setOpen((v) => !v)}
      >
        {t.detail.report}
      </button>
      {open && (
        <form id="report-form" className="area-panel" onSubmit={(e) => void submit(e)}>
          <h2 className="area-h2">{title}</h2>
          {result ? (
            <p role="status">{result === 'sent' ? t.detail.reportThanks : already}</p>
          ) : (
            <>
              <label className="area-field">
                <span>{t.detail.reportReason}</span>
                <select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
                  {REASONS.map((r) => (
                    <option key={r} value={r}>
                      {t.detail.reasons[r]}
                    </option>
                  ))}
                </select>
              </label>
              {error !== null && <ActionError error={error} locale={locale} />}
              <button type="submit" className="btn btn-primary area-btn" disabled={busy}>
                {t.detail.reportSend}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
