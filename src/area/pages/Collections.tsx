import { useState } from 'react';
import type { Locale } from '../../routes';
import { api } from '../api';
import { notDeployed } from '../collectionErrors';
import { AreaLayout } from '../components/AreaLayout';
import { CollectionCard } from '../components/CollectionCard';
import { LoadMore } from '../components/LoadMore';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { CREATOR_STRINGS } from '../creatorStrings';
import { messageFor } from '../format';
import { useHydrated } from '../../hooks/useHydrated';
import { usePaged } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { Sort } from '../types';

/** `/collections`: every public collection that holds something. */
export function Collections({ locale }: { locale: Locale }) {
  const t = CREATOR_STRINGS[locale].collections;
  const common = STRINGS[locale].common;
  const hydrated = useHydrated();
  const [sort, setSort] = useState<Sort>('new');
  const list = usePaged(
    sort,
    async (cursor, signal) => {
      const page = await api.listCollections({ sort, cursor, limit: 24 }, signal);
      if (!Array.isArray(page?.items)) throw new Error('unexpected response');
      return page;
    },
    hydrated,
  );

  return (
    <AreaLayout
      locale={locale}
      path={areaPath(locale, '/collections')}
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
    >
      <div className="area-segment" role="group" aria-label={t.sortLabel}>
        {(['new', 'top'] as const).map((s) => (
          <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)}>
            {s === 'new' ? t.sortNew : t.sortTop}
          </button>
        ))}
      </div>

      <div className="hub-section">
        {list.status === 'loading' && <SkeletonGrid count={3} label={common.loading} />}
        {list.status === 'error' &&
          (notDeployed(list.error) ? (
            <EmptyState title={t.unavailableTitle} body={t.unavailableBody} />
          ) : (
            <ErrorState
              title={t.errorTitle}
              message={messageFor(list.error, locale)}
              retryLabel={common.retry}
              onRetry={list.retry}
            />
          ))}
        {list.status === 'ready' && list.items.length === 0 && <EmptyState title={t.emptyTitle} body={t.emptyBody} />}
        {list.status === 'ready' && list.items.length > 0 && (
          <>
            <ul className="hub-collections">
              {list.items.map((c) => (
                <CollectionCard key={c.id} collection={c} locale={locale} />
              ))}
            </ul>
            <LoadMore list={list} locale={locale} />
          </>
        )}
      </div>
    </AreaLayout>
  );
}
