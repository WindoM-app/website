import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { Privacy } from './Privacy';
import { Terms } from './Terms';
import { Privacy as PrivacyHe } from './he/Privacy';
import { Terms as TermsHe } from './he/Terms';

const text = (Page: () => React.ReactNode) => {
  const el = document.createElement('div');
  el.innerHTML = renderToStaticMarkup(
    <MemoryRouter>
      <Page />
    </MemoryRouter>,
  );
  return el.textContent ?? '';
};

describe('legal pages cover creator profiles and collections in both languages', () => {
  it.each([
    [
      'privacy en',
      Privacy,
      [/Public creator profiles/, /off until you turn it on/, /join month/i, /Collections/, /public unless/i],
    ],
    ['privacy he', PrivacyHe, [/פרופיל יוצר ציבורי/, /כבוי עד/, /חודש ההצטרפות/, /אוספים/, /ציבורי אלא/]],
    ['terms en', Terms, [/creator profile/i, /collection/i, /impersonates/]],
    ['terms he', TermsHe, [/פרופיל יוצר/, /אוסף/, /מתחזים/]],
  ] as const)('%s', (_name, Page, wanted) => {
    const body = text(Page);
    for (const re of wanted) expect(body).toMatch(re);
  });
});

describe('privacy covers the like network digest and the favicon permission', () => {
  it.each([
    ['en', Privacy, [/keyed digest of the network/, /after 30 days/, /favicon/, /Get icons from Google/]],
    ['he', PrivacyHe, [/תקציר עם מפתח של הרשת/, /אחרי 30 יום/, /favicon/, /Get icons from Google/]],
  ] as const)('%s', (_name, Page, wanted) => {
    const body = text(Page);
    for (const re of wanted) expect(body).toMatch(re);
  });
});
