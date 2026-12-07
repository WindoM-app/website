import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import releases from 'virtual:release-feed';
import type { Locale } from '../../routes';
import { STORE_URL } from '../../lib/site';
import { api } from '../api';
import { COMMUNITY_STRINGS } from '../communityStrings';
import { AreaLayout } from '../components/AreaLayout';
import { ReleaseList } from '../components/ReleaseList';
import { ErrorState, SkeletonGrid } from '../components/States';
import { TemplateCard } from '../components/TemplateCard';
import { formatCount, messageFor } from '../format';
import { useAuthStatus, useLoad, type Loaded } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { CollectionSummary, ListSort, TagCount, TemplateSummary } from '../types';

const RAIL = 3;
const NEWEST = 6;
const TEASER = 2;

/**
 * An answer that is not a list is a failed answer: the hub ships before the
 * backend that serves `/tags` and `/collections`, and must not crash on whatever
 * is there in the meantime.
 */
function listOf<T>(value: unknown): T[] {
  if (!Array.isArray(value)) throw new Error('unexpected response');
  return value as T[];
}

const templates = (sort: ListSort, limit: number) => async (signal: AbortSignal) =>
  listOf<TemplateSummary>((await api.listTemplates({ sort, limit }, signal))?.items);

/** The community hub: search, what people are sharing, and how to share. */
export function Community({ locale }: { locale: Locale }) {
  const t = COMMUNITY_STRINGS[locale];
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [attempt, setAttempt] = useState(0);
  const gallery = areaPath(locale, '/templates');

  return (
    <AreaLayout
      locale={locale}
      path={areaPath(locale, '/community')}
      eyebrow={t.hub.eyebrow}
      title={t.hub.title}
      lede={t.hub.lede}
      searchable
    >
      {/* A real GET form, so it works on the prerendered page before any script. */}
      <form
        className="area-toolbar hub-search"
        role="search"
        action={gallery}
        method="get"
        onSubmit={(e) => {
          e.preventDefault();
          const q = draft.trim();
          navigate(q ? `${gallery}?${new URLSearchParams({ q })}` : gallery);
        }}
      >
        <label className="area-field area-search">
          <span className="sr-only">{t.hub.searchLabel}</span>
          <input
            type="search"
            name="q"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t.hub.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            enterKeyHint="search"
          />
        </label>
        <button type="submit" className="btn btn-primary area-btn">
          {t.hub.searchButton}
        </button>
      </form>
      <p className="hub-browse">
        <Link to={gallery}>{t.hub.browseAll}</Link>
      </p>

      {/* The key reloads every section at once when "Try again" is pressed. */}
      <Shelves key={attempt} locale={locale} onRetry={() => setAttempt((n) => n + 1)} />

      <Section id="whats-new" title={t.news.title} note={t.news.teaserNote}>
        <ReleaseList releases={releases.slice(0, TEASER)} locale={locale} />
        <p className="hub-more">
          <Link to={areaPath(locale, '/whats-new')}>{t.news.all}</Link>
        </p>
      </Section>
    </AreaLayout>
  );
}

/**
 * Everything that comes from the API. Each section loads on its own and an extra
 * one that fails is simply left out; only the newest list, the one every backend
 * has, reports an error.
 */
function Shelves({ locale, onRetry }: { locale: Locale; onRetry: () => void }) {
  const t = COMMUNITY_STRINGS[locale];
  const a = STRINGS[locale];
  const gallery = areaPath(locale, '/templates');

  const newest = useLoad(templates('new', NEWEST)).state;
  const trending = useLoad(templates('trending', RAIL)).state;
  const top = useLoad(templates('top', RAIL)).state;
  const tags = useLoad(async (signal) => listOf<TagCount>((await api.listTags(signal))?.tags)).state;
  const collections = useLoad(async (signal) =>
    listOf<CollectionSummary>((await api.listCollections({ sort: 'top', limit: NEWEST }, signal))?.items),
  ).state;

  if (newest.status === 'ready' && newest.data.length === 0) return <Share locale={locale} first />;

  const cards = (items: TemplateSummary[]) => (
    <div className="area-grid">
      {items.map((item) => (
        <TemplateCard key={item.id} template={item} locale={locale} />
      ))}
    </div>
  );
  const skeleton = <SkeletonGrid count={RAIL} label={a.common.loading} />;
  // With no likes at all these two are just the newest list again, so they wait for one.
  const liked = (s: Loaded<TemplateSummary[]>) =>
    s.status === 'loading' || (s.status === 'ready' && s.data.some((item) => item.likes > 0));

  return (
    <>
      {newest.status !== 'error' && liked(trending) && (
        <Section id="trending" title={t.hub.trending} note={t.hub.trendingNote}>
          {trending.status === 'ready' ? cards(trending.data) : skeleton}
        </Section>
      )}

      <Section id="new" title={t.hub.newest} note={t.hub.newestNote}>
        {newest.status === 'loading' && skeleton}
        {newest.status === 'error' && (
          <ErrorState
            title={a.gallery.errorTitle}
            message={messageFor(newest.error, locale)}
            retryLabel={a.common.retry}
            onRetry={onRetry}
          />
        )}
        {newest.status === 'ready' && (
          <>
            {cards(newest.data)}
            <p className="hub-more">
              <Link to={gallery}>{t.hub.allNew}</Link>
            </p>
          </>
        )}
      </Section>

      {newest.status !== 'error' && liked(top) && (
        <Section id="top" title={t.hub.top} note={t.hub.topNote}>
          {top.status === 'ready' ? cards(top.data) : skeleton}
          <p className="hub-more">
            <Link to={`${gallery}?sort=top`}>{t.hub.allTop}</Link>
          </p>
        </Section>
      )}

      {tags.status === 'ready' && tags.data.length > 0 && (
        <Section id="tags" title={t.hub.tags} note={t.hub.tagsNote}>
          <ul className="hub-tags">
            {tags.data.map(({ tag, count }) => (
              <li key={tag}>
                <Link className="hub-tag" to={`${gallery}?tag=${encodeURIComponent(tag)}`}>
                  <bdi>{tag}</bdi>
                  <span className="hub-tag-count num" aria-hidden="true">
                    {formatCount(count, locale)}
                  </span>
                  <span className="sr-only">, {t.hub.tagCount(count)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Not links: collection pages are website #30. */}
      {collections.status === 'ready' && collections.data.length > 0 && (
        <Section id="collections" title={t.hub.collections} note={t.hub.collectionsNote}>
          <ul className="hub-collections">
            {collections.data.map((c) => (
              <li key={c.id} className="hub-collection">
                <h3>
                  <bdi>{c.name}</bdi>
                </h3>
                {c.description && <p dir="auto">{c.description}</p>}
                <p className="hub-collection-meta">
                  <span>
                    {a.common.by} <bdi>{c.owner.name || a.common.anonymous}</bdi>
                  </span>
                  <span>{t.hub.collectionCount(c.itemsCount)}</span>
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Share locale={locale} />
    </>
  );
}

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section className="hub-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p className="hub-note">{note}</p>
      {children}
    </section>
  );
}

/** How to publish. `first` is the fresh site: it stands where the lists would be. */
function Share({ locale, first = false }: { locale: Locale; first?: boolean }) {
  const t = COMMUNITY_STRINGS[locale].share;
  const authed = useAuthStatus() === 'authed';
  const next = new URLSearchParams({ mode: 'register', next: areaPath(locale, '/community') });
  return (
    <section className="hub-section hub-share" aria-labelledby="share">
      <h2 id="share">{first ? t.firstTitle : t.title}</h2>
      <p className="hub-note">{t.lead}</p>
      <ol>
        {t.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div className="btn-row">
        <a className="btn btn-primary area-btn" href={STORE_URL}>
          {t.install}
        </a>
        <Link
          className="btn btn-secondary area-btn"
          to={authed ? areaPath(locale, '/account/templates') : `${areaPath(locale, '/signin')}?${next}`}
        >
          {authed ? t.mine : t.signUp}
        </Link>
      </div>
    </section>
  );
}
