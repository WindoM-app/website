import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { notDeployed } from '../collectionErrors';
import { AreaLayout } from '../components/AreaLayout';
import { AuthorName } from '../components/AuthorName';
import { ReportForm } from '../components/ReportForm';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { TemplateCard } from '../components/TemplateCard';
import { CREATOR_STRINGS } from '../creatorStrings';
import { messageFor } from '../format';
import { useLoad } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';

/** `/collections/<id>`: one public collection, in the order its owner added to it. */
export function CollectionPage({ locale }: { locale: Locale }) {
  const { id = '' } = useParams();
  return <CollectionBody key={id} locale={locale} id={id} />;
}

function CollectionBody({ locale, id }: { locale: Locale; id: string }) {
  const t = CREATOR_STRINGS[locale].collections;
  const common = STRINGS[locale].common;
  const load = useLoad(async (signal) => {
    const found = await api.getCollection(id, signal);
    if (!Array.isArray(found?.items) || !found.owner) throw new Error('unexpected response');
    return found;
  });
  const state = load.state;
  const found = state.status === 'ready' ? state.data : null;
  const missing = state.status === 'error' && notDeployed(state.error);

  useEffect(() => {
    if (found) document.title = `${found.name} - WindoM`;
  }, [found]);

  const heading = found ? (
    <bdi>{found.name}</bdi>
  ) : missing ? (
    t.missingTitle
  ) : state.status === 'error' ? (
    t.errorTitle
  ) : (
    common.loading
  );

  return (
    <AreaLayout locale={locale} path={areaPath(locale, `/collections/${encodeURIComponent(id)}`)} title={heading}>
      <p className="area-back">
        <Link to={areaPath(locale, '/collections')}>
          <span aria-hidden="true">{locale === 'he' ? '→' : '←'}</span> {t.back}
        </Link>
      </p>
      {state.status === 'loading' && <SkeletonGrid count={3} label={common.loading} />}
      {missing && <p className="lede">{t.missingBody}</p>}
      {state.status === 'error' && !missing && (
        <ErrorState
          title={t.errorTitle}
          message={messageFor(state.error, locale)}
          retryLabel={common.retry}
          onRetry={load.reload}
        />
      )}
      {found && (
        <>
          {found.description && (
            <p className="area-description" dir="auto">
              {found.description}
            </p>
          )}
          <p className="area-detail-meta">
            {common.by} <AuthorName name={found.owner.name} handle={found.owner.handle} locale={locale} />
            <span aria-hidden="true"> · </span>
            <span>{t.count(found.items.length)}</span>
          </p>
          {found.items.length === 0 ? (
            <EmptyState title={t.itemsEmptyTitle} body={t.itemsEmpty} />
          ) : (
            <>
              <h2 className="sr-only">{CREATOR_STRINGS[locale].creator.totals.templates}</h2>
              <div className="area-grid">
                {found.items.map((item) => (
                  <TemplateCard key={item.id} template={item} locale={locale} />
                ))}
              </div>
            </>
          )}
          <div className="area-more-actions">
            <ReportForm
              locale={locale}
              title={t.reportTitle}
              already={t.reportAlready}
              send={(reason) => api.reportCollection(id, reason)}
            />
          </div>
        </>
      )}
    </AreaLayout>
  );
}
