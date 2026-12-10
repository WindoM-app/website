import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { AreaLayout } from '../components/AreaLayout';
import { LoadMore } from '../components/LoadMore';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { TemplateCard } from '../components/TemplateCard';
import { notDeployed } from '../collectionErrors';
import { CREATOR_STRINGS } from '../creatorStrings';
import { formatCount, formatMonth, messageFor } from '../format';
import { usePaged } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { CreatorProfile } from '../types';

/** `/u/<handle>`: a public creator. A private profile and an unknown handle are the same 404. */
export function Creator({ locale }: { locale: Locale }) {
  const { handle = '' } = useParams();
  // Keyed: another handle is another page, not an update of this one.
  return <CreatorBody key={handle} locale={locale} handle={handle} />;
}

function CreatorBody({ locale, handle }: { locale: Locale; handle: string }) {
  const t = CREATOR_STRINGS[locale].creator;
  const common = STRINGS[locale].common;
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const list = usePaged(handle, async (cursor, signal) => {
    const found = await api.getCreator(handle, cursor, signal);
    if (!Array.isArray(found?.templates?.items) || !found.totals) throw new Error('unexpected response');
    setProfile(found);
    return found.templates;
  });

  const name = profile ? profile.name || common.anonymous : '';
  useEffect(() => {
    if (name) document.title = `${name} - WindoM`;
  }, [name]);

  const missing = list.status === 'error' && notDeployed(list.error);
  const heading = profile ? (
    <bdi>{name}</bdi>
  ) : missing ? (
    t.missingTitle
  ) : list.status === 'error' ? (
    t.errorTitle
  ) : (
    common.loading
  );

  return (
    <AreaLayout
      locale={locale}
      path={areaPath(locale, `/u/${encodeURIComponent(handle)}`)}
      eyebrow={t.eyebrow}
      title={heading}
      lede={
        profile && (
          <bdi dir="ltr" className="area-handle">
            @{profile.handle}
          </bdi>
        )
      }
    >
      {missing && <p className="lede">{t.missingBody}</p>}
      {list.status === 'error' && !missing && (
        <ErrorState
          title={t.errorTitle}
          message={messageFor(list.error, locale)}
          retryLabel={common.retry}
          onRetry={list.retry}
        />
      )}
      {list.status === 'loading' && <SkeletonGrid count={3} label={common.loading} />}

      {profile && list.status === 'ready' && (
        <>
          {profile.bio && (
            <p className="area-description" dir="auto">
              {profile.bio}
            </p>
          )}
          <p className="area-note">{t.joined(formatMonth(profile.joined, locale))}</p>
          <dl className="area-totals">
            {(['templates', 'likes', 'collections'] as const).map((k) => (
              <div key={k}>
                <dt>{t.totals[k]}</dt>
                <dd className="num">{formatCount(profile.totals[k], locale)}</dd>
              </div>
            ))}
          </dl>
          <section aria-labelledby="creator-templates" className="hub-section">
            <h2 id="creator-templates">{t.templates}</h2>
            {list.items.length === 0 ? (
              <EmptyState title={t.noneTitle} body={t.none} />
            ) : (
              <div className="area-grid">
                {list.items.map((item) => (
                  <TemplateCard key={item.id} template={item} locale={locale} />
                ))}
              </div>
            )}
            <LoadMore list={list} locale={locale} />
          </section>
        </>
      )}
    </AreaLayout>
  );
}
