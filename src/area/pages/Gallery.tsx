import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { AreaLayout } from '../components/AreaLayout';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { TemplateCard } from '../components/TemplateCard';
import { messageFor } from '../format';
import { useHydrated } from '../../hooks/useHydrated';
import { useLoad, usePaged } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { Sort } from '../types';

const PAGE = 24;
const CHIPS = 12;

/** The open gallery: search, tag filter, Newest/Top, "Load more". No account involved. */
export function Gallery({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const [params, setParams] = useSearchParams();
  // The prerendered page has no query string, so the first client render must not read one:
  // it would not match the HTML it is hydrating. The URL takes over on the next render.
  const hydrated = useHydrated();
  const q = hydrated ? (params.get('q') ?? '') : '';
  const tag = hydrated ? (params.get('tag') ?? '') : '';
  const sort: Sort = hydrated && params.get('sort') === 'top' ? 'top' : 'new';

  // The box shows what is typed; the URL (and so the request) follows 300 ms later.
  const [draft, setDraft] = useState(q);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => setDraft(q), [q]);

  const update = (next: Record<string, string>) => {
    const merged = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      if (v && !(k === 'sort' && v === 'new')) merged.set(k, v);
      else merged.delete(k);
    }
    setParams(merged, { replace: true });
  };

  const onType = (value: string) => {
    setDraft(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => update({ q: value.trim() }), 300);
  };

  const list = usePaged(
    `${q}|${tag}|${sort}`,
    (cursor, signal) => api.listTemplates({ q, tag, sort, cursor, limit: PAGE }, signal),
    hydrated,
  );

  const filtered = q !== '' || tag !== '';
  // The tags people actually use; the built-in ones when the API has none to offer.
  const counted = useLoad(async (signal) => (await api.listTags(signal)).tags.map((x) => x.tag)).state;
  const offered =
    counted.status === 'loading'
      ? []
      : counted.status === 'ready' && counted.data.length > 0
        ? counted.data.slice(0, CHIPS)
        : t.gallery.suggestedTags;
  const tags = [...new Set([...offered, ...(tag ? [tag] : [])])];

  return (
    <AreaLayout
      locale={locale}
      path={areaPath(locale, '/templates')}
      eyebrow={t.gallery.eyebrow}
      title={t.gallery.title}
      lede={t.gallery.lede}
    >
      <form className="area-toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="area-field area-search">
          <span className="sr-only">{t.gallery.searchLabel}</span>
          <input
            type="search"
            name="q"
            value={draft}
            onChange={(e) => onType(e.target.value)}
            placeholder={t.gallery.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            enterKeyHint="search"
          />
        </label>

        <div className="area-segment" role="group" aria-label={t.gallery.sortLabel}>
          {(['new', 'top'] as const).map((s) => (
            <button key={s} type="button" aria-pressed={sort === s} onClick={() => update({ sort: s })}>
              {s === 'new' ? t.gallery.sortNew : t.gallery.sortTop}
            </button>
          ))}
        </div>
      </form>

      <div className="area-chips" role="group" aria-label={t.gallery.tagsLabel}>
        <button type="button" className="area-chip" aria-pressed={tag === ''} onClick={() => update({ tag: '' })}>
          {t.gallery.allTags}
        </button>
        {tags.map((name) => (
          <button
            key={name}
            type="button"
            className="area-chip"
            aria-pressed={tag === name}
            onClick={() => update({ tag: tag === name ? '' : name })}
          >
            <bdi>{name}</bdi>
          </button>
        ))}
      </div>

      <div aria-live="polite" className="sr-only">
        {list.status === 'ready' ? t.gallery.results(list.items.length, list.next !== null) : ''}
      </div>

      {list.status === 'loading' && <SkeletonGrid label={t.common.loading} />}

      {list.status === 'error' && (
        <ErrorState
          title={t.gallery.errorTitle}
          message={messageFor(list.error, locale)}
          retryLabel={t.common.retry}
          onRetry={list.retry}
        />
      )}

      {list.status === 'ready' && list.items.length === 0 && (
        <EmptyState title={t.gallery.emptyTitle} body={filtered ? t.gallery.emptyFiltered : t.gallery.emptyNone}>
          {filtered && (
            <button
              type="button"
              className="btn btn-secondary area-btn"
              onClick={() => {
                setDraft('');
                update({ q: '', tag: '' });
              }}
            >
              {t.gallery.clear}
            </button>
          )}
        </EmptyState>
      )}

      {list.status === 'ready' && list.items.length > 0 && (
        <>
          <div className="area-grid">
            {list.items.map((item) => (
              <TemplateCard key={item.id} template={item} locale={locale} />
            ))}
          </div>
          {list.moreError !== null && (
            <p className="area-inline-error" role="alert">
              {messageFor(list.moreError, locale)}
            </p>
          )}
          {list.next !== null && (
            <div className="area-more">
              <button
                type="button"
                className="btn btn-secondary area-btn"
                onClick={list.loadMore}
                disabled={list.loadingMore}
                aria-busy={list.loadingMore}
              >
                {list.loadingMore ? t.gallery.loadingMore : t.gallery.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </AreaLayout>
  );
}
