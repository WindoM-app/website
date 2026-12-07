import type { Locale } from '../../routes';
import type { Release } from '../../lib/changelog';
import { GITHUB_URL } from '../../lib/site';
import { COMMUNITY_STRINGS } from '../communityStrings';
import { intlTag } from '../format';

export const CHANGELOG_URL = `${GITHUB_URL}/blob/main/CHANGELOG.md`;

/**
 * UTC, because the dates are bare `YYYY-MM-DD`: in local time a reader west of
 * Greenwich would see the day before, and the prerendered page would not hydrate.
 */
export function releaseDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const tag = locale === 'he' ? intlTag(locale) : 'en-GB';
  return new Intl.DateTimeFormat(tag, { dateStyle: 'medium', timeZone: 'UTC' }).format(d);
}

/** Releases as cards. The notes come from CHANGELOG.md, so they are English on either page. */
export function ReleaseList({ releases, locale }: { releases: Release[]; locale: Locale }) {
  const t = COMMUNITY_STRINGS[locale].news;
  return (
    <ul className="hub-releases">
      {releases.map((r) => (
        <li key={r.version} className="hub-release">
          <time className="hub-date" dateTime={r.date}>
            {releaseDate(r.date, locale)}
          </time>
          <h3>{t.version(r.version)}</h3>
          <p lang="en" dir="ltr">
            {r.summary}
          </p>
          <a href={`${CHANGELOG_URL}#${r.anchor}`} aria-label={t.readLabel(r.version)}>
            {t.read}
          </a>
        </li>
      ))}
    </ul>
  );
}
