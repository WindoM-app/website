import type { Locale } from '../routes';
import { areaPath } from './paths';

/** The account hub's sections, in rail order. Each one is its own URL under `/account`. */
export const ACCOUNT_SECTIONS = [
  'overview',
  'profile',
  'templates',
  'liked',
  'collections',
  'sessions',
  'activity',
  'data',
] as const;
export type AccountSection = (typeof ACCOUNT_SECTIONS)[number];

/** `/account` for the overview, `/account/<section>` for the rest, `/he/...` in Hebrew. */
export function accountPath(locale: Locale, section: AccountSection): string {
  return areaPath(locale, section === 'overview' ? '/account' : `/account/${section}`);
}

/**
 * The section a pathname belongs to. Accepts every shape that reaches the page (`/he/` prefix,
 * trailing slash, `.html`, `/index.html`). Undefined for anything outside the hub.
 */
export function sectionFromPath(pathname: string): AccountSection | undefined {
  const clean = pathname
    .replace(/^\/he(?=\/|$)/, '')
    .replace(/\/+$/, '')
    .replace(/\.html$/, '')
    .replace(/\/index$/, '');
  if (clean === '/account') return 'overview';
  const m = /^\/account\/([a-z]+)$/.exec(clean);
  return ACCOUNT_SECTIONS.find((s) => s !== 'overview' && s === m?.[1]);
}

/** The sign-in address that returns to `here` afterwards. */
export function signinFor(locale: Locale, here: string): string {
  return `${areaPath(locale, '/signin')}?next=${encodeURIComponent(here)}`;
}
