import type { Locale } from '../routes';
import { ApiError } from './errors.ts';
import { STRINGS } from './strings.ts';

/** BCP 47 tag for `Intl`. Hebrew is the Israeli locale; digits stay Western, as on the rest of the site. */
export const intlTag = (locale: Locale): string => (locale === 'he' ? 'he-IL' : 'en');

export function formatCount(n: number, locale: Locale): string {
  return new Intl.NumberFormat(intlTag(locale)).format(n);
}

export function formatDate(iso: string, locale: Locale, withTime = false): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(intlTag(locale), {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(d);
}

/**
 * A sentence for a failed call, in the visitor's language. The server's own message is
 * English and meant for developers, so only the code and status decide the wording.
 */
export function messageFor(err: unknown, locale: Locale): string {
  const t = STRINGS[locale].common;
  if (!(err instanceof ApiError)) return t.serverError;
  if (err.status === 0) return t.networkError;
  if (err.code === 'EMAIL_NOT_VERIFIED') return t.notVerified;
  if (err.status === 401) return t.signedOut;
  if (err.status === 429) return t.rateLimited;
  return t.serverError;
}

/** Tags as the API wants them: lowercase slugs of 2-24 characters, at most five, no duplicates. */
export function parseTags(input: string): string[] {
  const slugs = input
    .toLowerCase()
    .split(/[\s,]+/)
    .map((s) => s.replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, ''))
    .filter((s) => s.length >= 2 && s.length <= 24);
  return [...new Set(slugs)].slice(0, 5);
}

/** The `next` a sign-in should return to: a path on this site, never an address elsewhere. */
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  return next;
}
