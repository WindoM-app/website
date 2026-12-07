import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { auth } from '../auth';
import { AreaLayout } from '../components/AreaLayout';
import { ErrorState, SkeletonGrid } from '../components/States';
import { messageFor } from '../format';
import { useBootstrappedAuth, useLoad } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { MeProfile } from '../types';
import { MyData } from './AccountData';
import { LikedTemplates, MyTemplates } from './AccountTemplates';

const TABS = ['templates', 'liked', 'data'] as const;
type Tab = (typeof TABS)[number];

/** `/account`: signed-in only. My templates, Liked, and My data (sessions, activity, export, delete). */
export function Account({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const status = useBootstrappedAuth();
  const navigate = useNavigate();
  const here = areaPath(locale, '/account');
  const [deleted, setDeleted] = useState(false);

  // Signed out (or a sign-out in another tab): leave for sign-in. A deleted account stays to say so.
  useEffect(() => {
    if (status === 'anon' && !deleted) {
      navigate(`${areaPath(locale, '/signin')}?next=${encodeURIComponent(here)}`, { replace: true });
    }
  }, [status, deleted, navigate, locale, here]);

  let body;
  if (deleted) {
    body = (
      <section className="area-panel area-auth" aria-labelledby="deleted-title">
        <h2 id="deleted-title" className="area-h2">
          {t.account.deletedTitle}
        </h2>
        <p role="status">{t.account.deletedBody}</p>
        <Link className="btn btn-primary area-btn" to={areaPath(locale, '/templates')}>
          {t.account.browse}
        </Link>
      </section>
    );
  } else if (status === 'authed') {
    body = <Signed locale={locale} onDeleted={() => setDeleted(true)} />;
  } else {
    body = <SkeletonGrid count={3} label={t.common.loading} />;
  }

  return (
    <AreaLayout locale={locale} path={here} section="account" eyebrow={t.account.eyebrow} title={t.account.title}>
      {body}
    </AreaLayout>
  );
}

function Signed({ locale, onDeleted }: { locale: Locale; onDeleted: () => void }) {
  const t = STRINGS[locale];
  const a = t.account;
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: Tab = TABS.find((x) => x === requested) ?? 'templates';
  const me = useLoad<MeProfile>(() => api.me());

  const labels: Record<Tab, string> = { templates: a.tabTemplates, liked: a.tabLiked, data: a.tabData };

  return (
    <>
      {me.state.status === 'ready' && (
        <div className="area-who">
          <p>
            {a.signedInAs} <bdi className="area-who-name">{me.state.data.name}</bdi>{' '}
            <bdi dir="ltr" className="area-who-email">
              {me.state.data.email}
            </bdi>
            <span className={`area-badge ${me.state.data.emailVerified ? 'is-ok' : 'is-warn'}`}>
              {me.state.data.emailVerified ? a.verified : a.unverified}
            </span>
          </p>
          <button type="button" className="btn btn-secondary area-btn" onClick={() => void auth.logout()}>
            {a.signOut}
          </button>
        </div>
      )}
      {me.state.status === 'error' && (
        <ErrorState
          title={a.sectionError}
          message={messageFor(me.state.error, locale)}
          retryLabel={t.common.retry}
          onRetry={me.reload}
        />
      )}

      <nav className="area-tabs" aria-label={a.sections}>
        {TABS.map((x) => (
          <button
            key={x}
            type="button"
            aria-current={tab === x ? 'page' : undefined}
            onClick={() => setParams(x === 'templates' ? {} : { tab: x }, { replace: true })}
          >
            {labels[x]}
          </button>
        ))}
      </nav>

      {tab === 'templates' && <MyTemplates locale={locale} />}
      {tab === 'liked' && <LikedTemplates locale={locale} />}
      {tab === 'data' && me.state.status === 'ready' && (
        <MyData
          locale={locale}
          me={me.state.data}
          onProfile={me.set}
          onDeleted={() => {
            onDeleted();
            auth.clear();
          }}
        />
      )}
    </>
  );
}
