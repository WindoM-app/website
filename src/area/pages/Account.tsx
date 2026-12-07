import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { auth } from '../auth';
import { AccountRail } from '../components/AccountRail';
import { AreaLayout } from '../components/AreaLayout';
import { ErrorState, SkeletonGrid } from '../components/States';
import { VerifyNotice } from '../components/VerifyNotice';
import { messageFor } from '../format';
import { useBootstrappedAuth, useLoad } from '../hooks';
import { areaPath } from '../paths';
import { accountPath, signinFor, type AccountSection } from '../sections';
import { STRINGS } from '../strings';
import type { MeProfile } from '../types';
import { MyCollections } from './AccountCollections';
import { Activity, DataPrivacy, Overview, Sessions } from './AccountData';
import { ProfileSettings } from './AccountProfile';
import { LikedTemplates, MyTemplates } from './AccountTemplates';

/**
 * The account hub: `/account` and one URL per section. Signed-in only; signed out (or a
 * sign-out in another tab) goes to sign-in with `?next=` set to this very page. A deleted
 * account stays long enough to say so.
 */
export function Account({ locale, section }: { locale: Locale; section: AccountSection }) {
  const t = STRINGS[locale];
  const status = useBootstrappedAuth();
  const navigate = useNavigate();
  const here = accountPath(locale, section);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    if (status === 'anon' && !deleted) navigate(signinFor(locale, here), { replace: true });
  }, [status, deleted, navigate, locale, here]);

  let body: ReactNode;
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
    body = (
      <div className="account-hub">
        <AccountRail locale={locale} section={section} />
        <div className="account-body">
          <Section
            locale={locale}
            section={section}
            onDeleted={() => {
              setDeleted(true);
              auth.clear();
            }}
          />
        </div>
      </div>
    );
  } else {
    body = <SkeletonGrid count={3} label={t.common.loading} />;
  }

  return (
    <AreaLayout locale={locale} path={here} eyebrow={t.account.eyebrow} title={t.account.title}>
      {body}
    </AreaLayout>
  );
}

function Section({ locale, section, onDeleted }: { locale: Locale; section: AccountSection; onDeleted: () => void }) {
  switch (section) {
    case 'templates':
      return (
        <>
          <UnverifiedNotice locale={locale} />
          <MyTemplates locale={locale} />
        </>
      );
    case 'liked':
      return <LikedTemplates locale={locale} />;
    case 'collections':
      return <MyCollections locale={locale} />;
    case 'sessions':
      return <Sessions locale={locale} />;
    case 'activity':
      return <Activity locale={locale} />;
    case 'overview':
    case 'profile':
    case 'data':
      return <WithMe locale={locale} section={section} onDeleted={onDeleted} />;
  }
}

/** Publishing happens in the extension, so say up front on this page why it would be refused. */
function UnverifiedNotice({ locale }: { locale: Locale }) {
  const me = useLoad<MeProfile>(() => api.me());
  if (me.state.status !== 'ready' || me.state.data.emailVerified !== false) return null;
  return <VerifyNotice locale={locale} />;
}

/** The sections that need the profile load it once, here. */
function WithMe({
  locale,
  section,
  onDeleted,
}: {
  locale: Locale;
  section: 'overview' | 'profile' | 'data';
  onDeleted: () => void;
}) {
  const t = STRINGS[locale];
  const me = useLoad<MeProfile>(() => api.me());
  if (me.state.status === 'error') {
    return (
      <ErrorState
        title={t.account.sectionError}
        message={messageFor(me.state.error, locale)}
        retryLabel={t.common.retry}
        onRetry={me.reload}
      />
    );
  }
  if (me.state.status !== 'ready') return <SkeletonGrid count={2} label={t.common.loading} />;
  const profile = me.state.data;
  if (section === 'profile') return <ProfileSettings locale={locale} me={profile} onProfile={me.set} />;
  return section === 'overview' ? (
    <>
      <Overview locale={locale} me={profile} onProfile={me.set} />
      <p className="area-note account-soon">{t.account.soonBody}</p>
    </>
  ) : (
    <DataPrivacy locale={locale} me={profile} onDeleted={onDeleted} />
  );
}
