import { describe, expect, it } from 'vitest';
import { safeNext } from './format';

describe('safeNext: only a path on this site, whatever is thrown at it', () => {
  it.each([
    '/account',
    '/he/templates/abc123',
    '/templates?tag=dark&q=a%20b',
    '/templates/%2F%2Fevil.com',
    '/account#sessions',
  ])('keeps %s', (next) => {
    expect(safeNext(next, '/fallback')).toBe(next);
  });

  it.each([
    null,
    undefined,
    '',
    'account',
    'https://evil.com',
    'javascript:alert(1)',
    'data:text/html,x',
    '//evil.com',
    '///evil.com',
    '/\\evil.com',
    '\\\\evil.com',
    // The URL parser strips tab and newline, so each of these is really `//evil.com`.
    '/\t/evil.com',
    '/\n/evil.com',
    '/\r/evil.com',
    ' //evil.com',
    '/ /evil.com',
    '/\u0000/evil.com',
    // Dot segments collapse to a protocol-relative path.
    '/..//evil.com',
    '/.//evil.com',
    '/%2e%2e//evil.com',
    '/a/..//evil.com',
    // Back to the sign-in page itself would loop.
    '/signin',
    '/he/signin?next=/signin',
    '/signin/',
    '/signin.html',
  ])('refuses %j', (next) => {
    expect(safeNext(next, '/fallback')).toBe('/fallback');
  });

  it('refuses what URLSearchParams decodes a hostile query into', () => {
    for (const q of ['next=%2F%09%2Fevil.com', 'next=%2F%5Cevil.com', 'next=%2F%2Fevil.com']) {
      expect(safeNext(new URLSearchParams(q).get('next'), '/fallback')).toBe('/fallback');
    }
  });
});
