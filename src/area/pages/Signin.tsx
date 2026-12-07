import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type { Locale } from '../../routes';
import { SITE } from '../../lib/site';
import { auth, newPkce } from '../auth';
import { ApiError } from '../errors';
import { AreaLayout } from '../components/AreaLayout';
import { VerifyNotice } from '../components/VerifyNotice';
import { messageFor, safeNext } from '../format';
import { useBootstrappedAuth } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';

type Mode = 'login' | 'register' | 'forgot';

const GOOGLE_KEY = 'windom-google-flow';
/** Google is sent back to the English page whichever language started it: one registered address. */
const GOOGLE_RETURN = `${SITE.origin}/signin`;

interface GoogleFlow {
  verifier: string;
  next: string;
}

/**
 * `/signin`: email and password, or Google.
 *
 * Google runs as a redirect with PKCE: the API gives the consent URL, the browser
 * leaves for Google and comes back to `/signin?code=&state=`, and the code is
 * traded (with the verifier kept in sessionStorage for exactly that round trip)
 * for the same session an email sign-in gives. Nothing here stores the access
 * token; see auth.ts. A cancelled or refused round trip comes back with an
 * explanation and the same `next`.
 */
export function Signin({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const s = t.signin;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const status = useBootstrappedAuth();

  const home = areaPath(locale, '/account');
  // Set after a Google round trip that failed: the address bar no longer carries `next`.
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const next = returnTo ?? safeNext(params.get('next'), home);
  const code = params.get('code');
  const state = params.get('state');
  const refused = params.get('error');

  const [mode, setMode] = useState<Mode>(params.get('mode') === 'register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [created, setCreated] = useState<{ emailSent: boolean } | null>(null);
  const exchanged = useRef(false);

  // Coming back from Google.
  useEffect(() => {
    if (!(refused || (code && state)) || exchanged.current) return;
    exchanged.current = true;
    let flow: GoogleFlow | null;
    try {
      flow = JSON.parse(sessionStorage.getItem(GOOGLE_KEY) ?? 'null') as GoogleFlow | null;
      sessionStorage.removeItem(GOOGLE_KEY);
    } catch {
      flow = null;
    }
    // The code and state are single-use; take them out of the address bar either way.
    window.history.replaceState(null, '', window.location.pathname);
    const target = safeNext(flow?.next, home);
    if (refused || !code || !state || !flow?.verifier) {
      setReturnTo(target);
      setError(s.googleFailed);
      return;
    }
    setBusy(true);
    auth
      .completeGoogle({ code, state, redirectUri: GOOGLE_RETURN, codeVerifier: flow.verifier })
      .then(() => navigate(target, { replace: true }))
      .catch((err: unknown) => {
        setReturnTo(target);
        // 400/401 is a state or code the API will not take: our server did not break.
        const rejected = err instanceof ApiError && (err.status === 400 || err.status === 401);
        setError(rejected ? s.googleFailed : messageFor(err, locale));
      })
      .finally(() => setBusy(false));
  }, [code, state, refused, home, locale, navigate, s.googleFailed]);

  const startGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      const { verifier, challenge } = await newPkce();
      const url = await auth.googleStart(GOOGLE_RETURN, challenge);
      sessionStorage.setItem(GOOGLE_KEY, JSON.stringify({ verifier, next } satisfies GoogleFlow));
      window.location.assign(url);
    } catch (err) {
      setBusy(false);
      // The API only accepts redirect addresses it has registered; until the site's is, it says 400.
      setError(err instanceof ApiError && err.status === 400 ? s.googleUnavailable : messageFor(err, locale));
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'forgot') {
        await auth.forgotPassword(email.trim());
        setNotice(s.forgotSent);
      } else if (mode === 'login') {
        await auth.login(email.trim(), password);
        navigate(next, { replace: true });
      } else {
        const res = await auth.register(email.trim(), password, name.trim());
        setCreated(res);
      }
    } catch (err) {
      if (err instanceof ApiError && mode === 'login' && err.status === 401) setError(s.badCredentials);
      else if (err instanceof ApiError && mode === 'register' && err.status === 409) setError(s.emailTaken);
      else if (err instanceof ApiError && err.status === 400) setError(s.invalid);
      else setError(messageFor(err, locale));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
  };

  let body;
  if (created) {
    body = (
      <section className="area-panel area-auth" aria-labelledby="created-title">
        <h2 id="created-title" className="area-h2">
          {s.createdTitle}
        </h2>
        <p role="status">{created.emailSent ? s.createdSent : s.createdNotSent}</p>
        {!created.emailSent && <VerifyNotice locale={locale} />}
        <button type="button" className="btn btn-primary area-btn" onClick={() => navigate(next, { replace: true })}>
          {s.continue}
        </button>
      </section>
    );
  } else if (status === 'unknown' && !code) {
    // Also what is prerendered: a signed-in visitor must not see the form flash by.
    body = (
      <section className="area-panel area-auth" aria-label={s.title}>
        <p role="status">{s.checking}</p>
      </section>
    );
  } else if (status === 'authed' && !busy) {
    body = (
      <section className="area-panel area-auth" aria-labelledby="already-title">
        <h2 id="already-title" className="area-h2">
          {s.alreadyTitle}
        </h2>
        <p>{s.alreadyBody}</p>
        <div className="btn-row">
          <button type="button" className="btn btn-primary area-btn" onClick={() => navigate(next)}>
            {s.continue}
          </button>
          <button type="button" className="btn btn-secondary area-btn" onClick={() => void auth.logout()}>
            {s.signOut}
          </button>
        </div>
      </section>
    );
  } else {
    body = (
      <section className="area-panel area-auth" aria-label={s.title}>
        {mode !== 'forgot' ? (
          <>
            <div className="area-segment area-segment-full" role="group" aria-label={s.title}>
              <button type="button" aria-pressed={mode === 'login'} onClick={() => switchMode('login')}>
                {s.tabLogin}
              </button>
              <button type="button" aria-pressed={mode === 'register'} onClick={() => switchMode('register')}>
                {s.tabRegister}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-secondary area-btn area-btn-block"
              onClick={() => void startGoogle()}
              disabled={busy}
            >
              {busy && !code ? s.googleBusy : s.google}
            </button>
            <p className="area-or" aria-hidden="true">
              <span>{s.or}</span>
            </p>
          </>
        ) : (
          <>
            <h2 className="area-h2">{s.forgotTitle}</h2>
            <p className="area-note">{s.forgotBody}</p>
          </>
        )}

        <form className="area-form" onSubmit={(e) => void submit(e)}>
          {mode === 'register' && (
            <label className="area-field">
              <span>{s.name}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
                maxLength={100}
              />
            </label>
          )}
          <label className="area-field">
            <span>{s.email}</span>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </label>
          {mode !== 'forgot' && (
            <label className="area-field">
              <span>{s.password}</span>
              <input
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
                minLength={mode === 'register' ? 8 : undefined}
                aria-describedby={mode === 'register' ? 'pw-hint' : undefined}
              />
              {mode === 'register' && (
                <small id="pw-hint" className="area-hint">
                  {s.passwordHint}
                </small>
              )}
            </label>
          )}

          {error && (
            <p className="area-inline-error" role="alert">
              {error}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}

          <button type="submit" className="btn btn-primary area-btn area-btn-block" disabled={busy}>
            {busy
              ? s.working
              : mode === 'login'
                ? s.submitLogin
                : mode === 'register'
                  ? s.submitRegister
                  : s.forgotSend}
          </button>
        </form>

        {mode === 'login' && (
          <button type="button" className="area-linkbtn" onClick={() => switchMode('forgot')}>
            {s.forgot}
          </button>
        )}
        {mode === 'forgot' && (
          <button type="button" className="area-linkbtn" onClick={() => switchMode('login')}>
            {s.backToLogin}
          </button>
        )}
        <p className="area-hint area-privacy">{s.privacy}</p>
      </section>
    );
  }

  return (
    <AreaLayout locale={locale} path={areaPath(locale, '/signin')} eyebrow={s.eyebrow} title={s.title} lede={s.lede}>
      {body}
    </AreaLayout>
  );
}
