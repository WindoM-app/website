import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import releases from 'virtual:release-feed';
import { fetchUpdates, formatDate, type Update } from '../lib/updates';
import { BLOG_URL, GITHUB_URL } from '../lib/site';
import { areaPath } from '../area/paths';
import { releaseDate } from '../area/components/ReleaseList';
import type { Locale } from '../routes';
import { HOME_STRINGS } from '../pages/home/strings';

const CHANGELOG_URL = `${GITHUB_URL}/blob/main/CHANGELOG.md`;

/**
 * Replaces the hand-maintained changelog that previously lived inline in the
 * landing page and had drifted about six months out of date.
 *
 * Two sources, in order of preference:
 *
 * 1. Posts in the personal site's `windom` blog collection, when that API
 *    answers this origin with any. Written prose, so it wins when it exists.
 * 2. The newest releases from CHANGELOG.md, parsed at build time
 *    (`virtual:release-feed`). Always present, because the changelog is written
 *    as part of cutting a release.
 *
 * Until #374 the blog was the only source, and it has never once answered -
 * no CORS header for windom.app, a response shape this did not parse, and an
 * empty collection - so eleven releases shipped and the section showed none of
 * them. The changelog is the floor that keeps that from recurring: the section
 * renders real releases in the prerendered HTML, before any script runs, and a
 * blog that is unreachable or empty changes nothing visible.
 */
export function Updates({ locale }: { locale: Locale }) {
  const t = HOME_STRINGS[locale].updates;
  const date = (iso: string) => (locale === 'he' ? releaseDate(iso, locale) : formatDate(iso));
  // Release notes and posts are written in English on either page.
  const english = locale === 'he' ? ({ lang: 'en', dir: 'ltr' } as const) : {};
  const [posts, setPosts] = useState<Update[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchUpdates(4, controller.signal).then((r) => {
      if (r.status === 'ok') setPosts(r.updates);
    });
    return () => controller.abort();
  }, []);

  return (
    /* The id keeps old `/#updates` bookmarks landing here; the full list is /whats-new. */
    <section className="section" id="updates" aria-labelledby="updates-heading">
      <div className="wrap">
        <span className="eyebrow">{t.eyebrow}</span>
        <h2 id="updates-heading">
          {t.title.before}
          <span className="gradient-text">{t.title.accent}</span>
        </h2>

        {posts ? (
          <>
            <ul className="updates-list">
              {posts.map((u) => (
                <li key={u.slug}>
                  <a className="update" href={`${BLOG_URL}/${u.slug}`}>
                    <time className="update-date" dateTime={u.publishedAt}>
                      {date(u.publishedAt)}
                    </time>
                    <h3 {...english}>{u.title}</h3>
                    <p className="muted" {...english}>
                      {u.excerpt}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
            <a className="btn btn-secondary" href={BLOG_URL}>
              {t.allPosts}
            </a>
          </>
        ) : (
          <>
            <ul className="updates-list">
              {releases.map((r) => (
                <li key={r.version}>
                  <a className="update" href={`${CHANGELOG_URL}#${r.anchor}`}>
                    <time className="update-date" dateTime={r.date}>
                      {date(r.date)}
                    </time>
                    <h3>{t.version(r.version)}</h3>
                    <p className="muted" {...english}>
                      {r.summary}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
            <Link className="btn btn-secondary" to={areaPath(locale, '/whats-new')}>
              {t.allReleases}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
