import { useEffect, useState } from 'react';
import { allReleases } from 'virtual:release-feed';
import type { Locale } from '../../routes';
import { BLOG_URL } from '../../lib/site';
import { fetchUpdates, type Update } from '../../lib/updates';
import { COMMUNITY_STRINGS } from '../communityStrings';
import { AreaLayout } from '../components/AreaLayout';
import { CHANGELOG_URL, ReleaseList, releaseDate } from '../components/ReleaseList';
import { areaPath } from '../paths';

/**
 * `/whats-new`: blog posts when that feed answers with any, and the releases from
 * CHANGELOG.md, which are in the prerendered page and need no request.
 */
export function WhatsNew({ locale }: { locale: Locale }) {
  const t = COMMUNITY_STRINGS[locale].news;
  const [posts, setPosts] = useState<Update[]>([]);

  useEffect(() => {
    const ctl = new AbortController();
    void fetchUpdates(6, ctl.signal).then((r) => {
      if (r.status === 'ok') setPosts(r.updates);
    });
    return () => ctl.abort();
  }, []);

  return (
    <AreaLayout
      locale={locale}
      path={areaPath(locale, '/whats-new')}
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      searchable
    >
      {posts.length > 0 && (
        <section className="hub-section" aria-labelledby="blog">
          <h2 id="blog">{t.blog}</h2>
          <ul className="hub-releases">
            {posts.map((post) => (
              <li key={post.slug} className="hub-release">
                <time className="hub-date" dateTime={post.publishedAt}>
                  {releaseDate(post.publishedAt, locale)}
                </time>
                <h3 dir="auto">
                  <a href={`${BLOG_URL}/${encodeURIComponent(post.slug)}`}>{post.title}</a>
                </h3>
                <p dir="auto">{post.excerpt}</p>
              </li>
            ))}
          </ul>
          <p className="hub-more">
            <a href={BLOG_URL}>{t.blogAll}</a>
          </p>
        </section>
      )}

      <section className="hub-section" aria-labelledby="releases">
        <h2 id="releases">{t.releases}</h2>
        {t.notesLanguage && <p className="hub-note">{t.notesLanguage}</p>}
        {allReleases.length > 0 ? (
          <ReleaseList releases={allReleases} locale={locale} />
        ) : (
          <p className="hub-note">{t.none}</p>
        )}
        <p className="hub-more">
          <a href={CHANGELOG_URL}>{t.changelog}</a>
        </p>
      </section>
    </AreaLayout>
  );
}
