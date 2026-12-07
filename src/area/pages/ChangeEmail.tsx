import { useState } from 'react';
import type { Locale } from '../../routes';
import { api } from '../api';
import { CREATOR_STRINGS } from '../creatorStrings';
import { ApiError } from '../errors';
import { messageFor } from '../format';
import { STRINGS } from '../strings';
import type { MeProfile } from '../types';

/**
 * Asks the API to mail a confirmation link to a new address. The link opens a page on the
 * API itself, so there is nothing to confirm here; until then the account is unchanged.
 */
export function ChangeEmail({ locale, me }: { locale: Locale; me: MeProfile }) {
  const t = CREATOR_STRINGS[locale].email;
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');

  if (me.hasPassword === false) return <p className="area-note">{t.google}</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.changeEmail(email.trim(), password);
      setSent(email.trim());
      setPassword('');
    } catch (err) {
      const failed = err instanceof ApiError ? err : null;
      if (failed?.status === 404) setError(t.unavailable);
      else if (failed?.code && t.errors[failed.code]) setError(t.errors[failed.code]!);
      else if (failed?.status === 400) setError(t.invalid);
      else setError(messageFor(err, locale));
    } finally {
      setBusy(false);
    }
  };

  if (sent) return <p role="status">{t.sent(sent)}</p>;

  return (
    <div className="area-disclosure">
      <button
        type="button"
        className="btn btn-secondary area-btn"
        aria-expanded={open}
        aria-controls="email-form"
        onClick={() => setOpen((v) => !v)}
      >
        {t.change}
      </button>
      {open && (
        <form id="email-form" className="area-panel area-form" onSubmit={(e) => void submit(e)}>
          <p className="area-note">{t.lead}</p>
          <label className="area-field">
            <span>{t.newEmail}</span>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className="area-field">
            <span>{t.password}</span>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <p className="area-note">{t.googleWarning}</p>
          {error && (
            <p className="area-inline-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary area-btn" disabled={busy}>
            {busy ? STRINGS[locale].common.saving : t.send}
          </button>
        </form>
      )}
    </div>
  );
}
