import { useState } from 'react';
import type { Locale } from '../../routes';
import { api } from '../api';
import { auth } from '../auth';
import { ApiError } from '../errors';
import { ErrorState } from '../components/States';
import { formatDate, messageFor } from '../format';
import { useLoad } from '../hooks';
import { STRINGS } from '../strings';
import type { MeProfile, SessionInfo } from '../types';

interface DataProps {
  locale: Locale;
  me: MeProfile;
  onDeleted: () => void;
}

/** Data & privacy: the export and account deletion. */
export function DataPrivacy({ locale, me, onDeleted }: DataProps) {
  return (
    <div className="area-data">
      <Export locale={locale} />
      <DeleteAccount locale={locale} me={me} onDeleted={onDeleted} />
    </div>
  );
}

/** Overview: name (editable), email (shown only here), verification with resend, member since. */
export function Overview({
  locale,
  me,
  onProfile,
}: {
  locale: Locale;
  me: MeProfile;
  onProfile: (me: MeProfile) => void;
}) {
  const t = STRINGS[locale];
  const a = t.account;
  const [name, setName] = useState(me.name);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resent, setResent] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      onProfile(await api.rename(name.trim()));
      setMsg({ ok: true, text: a.renameSaved });
    } catch (err) {
      setMsg({ ok: false, text: messageFor(err, locale) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="area-section" aria-labelledby="overview-title">
      <h2 id="overview-title" className="area-h2">
        {a.overview}
      </h2>
      <dl className="area-dl">
        <dt>{a.emailLabel}</dt>
        <dd>
          <bdi dir="ltr">{me.email}</bdi>
          <span className={`area-badge ${me.emailVerified ? 'is-ok' : 'is-warn'}`}>
            {me.emailVerified ? a.verified : a.unverified}
          </span>
        </dd>
        <dt>{a.joined}</dt>
        <dd>{formatDate(me.createdAt, locale)}</dd>
      </dl>
      {!me.emailVerified && (
        <p className="area-note">
          {t.common.notVerified}{' '}
          {resent ? (
            <span role="status">{t.common.resent}</span>
          ) : (
            <button
              type="button"
              className="area-linkbtn"
              onClick={() =>
                void api.resendVerification().then(
                  () => setResent(true),
                  (err: unknown) => setMsg({ ok: false, text: messageFor(err, locale) }),
                )
              }
            >
              {t.common.resend}
            </button>
          )}
        </p>
      )}
      <form className="area-form area-inline-form" onSubmit={(e) => void save(e)}>
        <label className="area-field">
          <span>{a.rename}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required autoComplete="name" />
        </label>
        <button
          type="submit"
          className="btn btn-secondary area-btn"
          disabled={busy || name.trim() === '' || name.trim() === me.name}
        >
          {a.renameSave}
        </button>
      </form>
      {msg && (
        <p className={msg.ok ? undefined : 'area-inline-error'} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </p>
      )}
      <button type="button" className="btn btn-secondary area-btn" onClick={() => void auth.logout()}>
        {a.signOut}
      </button>
    </section>
  );
}

export function Sessions({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const a = t.account;
  const sessions = useLoad<SessionInfo[]>(() => api.sessions());
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const revoke = async (id: string) => {
    if (sessions.state.status !== 'ready') return;
    setBusy(id);
    setMsg(null);
    try {
      await api.revokeSession(id);
      sessions.set(sessions.state.data.filter((s) => s.id !== id));
    } catch (err) {
      setMsg({ ok: false, text: messageFor(err, locale) });
    } finally {
      setBusy(null);
    }
  };

  const revokeOthers = async () => {
    if (sessions.state.status !== 'ready') return;
    setBusy('others');
    setMsg(null);
    try {
      const { revoked } = await api.revokeOtherSessions();
      sessions.set(sessions.state.data.filter((s) => s.current));
      setMsg({ ok: true, text: a.revokedOthers(revoked) });
    } catch (err) {
      setMsg({ ok: false, text: messageFor(err, locale) });
    } finally {
      setBusy(null);
    }
  };

  const data = sessions.state.status === 'ready' ? sessions.state.data : [];
  const others = data.filter((s) => !s.current);

  return (
    <section className="area-section" aria-labelledby="sessions-title">
      <h2 id="sessions-title" className="area-h2">
        {a.sessions}
      </h2>
      <p className="area-note">{a.sessionsLead}</p>
      {sessions.state.status === 'loading' && <p role="status">{t.common.loading}</p>}
      {sessions.state.status === 'error' && (
        <ErrorState
          title={a.sectionError}
          message={messageFor(sessions.state.error, locale)}
          retryLabel={t.common.retry}
          onRetry={sessions.reload}
        />
      )}
      {sessions.state.status === 'ready' && (
        <>
          <ul className="area-rows">
            {data.map((s) => (
              <li key={s.id} className="area-row area-row-compact">
                <div className="area-row-main">
                  <p className="area-row-name">
                    <bdi>{s.device ?? s.deviceId}</bdi>
                    {s.current && <span className="area-badge is-ok">{a.thisDevice}</span>}
                  </p>
                  <p className="area-row-meta">
                    {a.signedInOn} {formatDate(s.createdAt, locale, true)}
                    <span aria-hidden="true"> · </span>
                    {a.expires} {formatDate(s.expiresAt, locale)}
                  </p>
                </div>
                {!s.current && (
                  <div className="area-row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary area-btn"
                      disabled={busy !== null}
                      onClick={() => void revoke(s.id)}
                    >
                      {a.revoke}
                      <span className="sr-only">
                        {' '}
                        <bdi>{s.device ?? s.deviceId}</bdi>
                      </span>
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {others.length === 0 && <p className="area-note">{a.sessionsEmpty}</p>}
          {others.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary area-btn"
              disabled={busy !== null}
              onClick={() => void revokeOthers()}
            >
              {a.revokeOthers}
            </button>
          )}
        </>
      )}
      {msg && (
        <p className={msg.ok ? undefined : 'area-inline-error'} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </p>
      )}
    </section>
  );
}

export function Activity({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const a = t.account;
  const events = useLoad(() => api.activity(30));
  return (
    <section className="area-section" aria-labelledby="activity-title">
      <h2 id="activity-title" className="area-h2">
        {a.activity}
      </h2>
      <p className="area-note">{a.activityLead}</p>
      {events.state.status === 'loading' && <p role="status">{t.common.loading}</p>}
      {events.state.status === 'error' && (
        <ErrorState
          title={a.sectionError}
          message={messageFor(events.state.error, locale)}
          retryLabel={t.common.retry}
          onRetry={events.reload}
        />
      )}
      {events.state.status === 'ready' &&
        (events.state.data.length === 0 ? (
          <p className="area-note">{a.activityEmpty}</p>
        ) : (
          <ul className="area-rows area-log">
            {events.state.data.map((ev, n) => (
              <li key={`${ev.createdAt}-${n}`} className="area-row area-row-compact">
                <div className="area-row-main">
                  <p className="area-row-name">{a.actions[ev.action] ?? ev.action}</p>
                  {ev.device && (
                    <p className="area-row-meta">
                      <bdi>{ev.device}</bdi>
                    </p>
                  )}
                </div>
                <time className="area-time num" dateTime={ev.createdAt}>
                  {formatDate(ev.createdAt, locale, true)}
                </time>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}

export function Export({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const a = t.account;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const download = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const blob = await api.exportData();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `windom-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMsg({ ok: true, text: a.exported });
    } catch (err) {
      setMsg({ ok: false, text: messageFor(err, locale) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="area-section" aria-labelledby="export-title">
      <h2 id="export-title" className="area-h2">
        {a.export}
      </h2>
      <p className="area-note">{a.exportLead}</p>
      <button type="button" className="btn btn-secondary area-btn" disabled={busy} onClick={() => void download()}>
        {busy ? a.exporting : a.exportButton}
      </button>
      {msg && (
        <p className={msg.ok ? undefined : 'area-inline-error'} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </p>
      )}
    </section>
  );
}

/** Deleting needs the word typed, and the password too for an account that has one. */
export function DeleteAccount({ locale, me, onDeleted }: { locale: Locale; me: MeProfile; onDeleted: () => void }) {
  const t = STRINGS[locale];
  const a = t.account;
  const [typed, setTyped] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = typed === a.confirmWord && (!me.hasPassword || password !== '');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteAccount(me.hasPassword ? password : undefined);
      onDeleted();
    } catch (err) {
      setError(err instanceof ApiError && err.status === 403 ? a.wrongPassword : messageFor(err, locale));
      setBusy(false);
    }
  };

  return (
    <section className="area-section area-danger" aria-labelledby="danger-title">
      <h2 id="danger-title" className="area-h2">
        {a.danger}
      </h2>
      <p className="area-note">{a.dangerLead}</p>
      <form className="area-form" onSubmit={(e) => void submit(e)}>
        <label className="area-field">
          <span>{a.typeToConfirm}</span>
          <input
            dir="ltr"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </label>
        {me.hasPassword && (
          <label className="area-field">
            <span>{a.passwordConfirm}</span>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
        )}
        {error && (
          <p className="area-inline-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-danger area-btn" disabled={!ready || busy}>
          {busy ? a.deleting : a.deleteAccount}
        </button>
      </form>
    </section>
  );
}
