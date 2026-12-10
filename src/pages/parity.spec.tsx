import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { ROUTES } from '../routes';

/** What a page is made of, language aside: its headings, in order. */
function render(element: React.ReactElement, path: string) {
  const el = document.createElement('div');
  el.innerHTML = renderToStaticMarkup(<MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>);
  return {
    headings: [...el.querySelectorAll('main h1, main h2, main h3, main h4')].map((h) => h.tagName).join(' '),
    text: el.querySelector('main')?.textContent?.length ?? 0,
  };
}

const english = ROUTES.filter((r) => r.locale === 'en');

describe('every route, in both languages', () => {
  it('has exactly one twin each way', () => {
    for (const route of ROUTES) {
      const twins = ROUTES.filter((r) => r.twinOf === route.twinOf);
      expect(twins.map((r) => r.locale).sort(), route.path).toEqual(['en', 'he']);
    }
  });

  it.each(english.map((r) => [r.path, r] as const))('%s renders the same outline in Hebrew', (_path, en) => {
    const he = ROUTES.find((r) => r.twinOf === en.twinOf && r.locale === 'he')!;
    const a = render(en.element, en.path);
    const b = render(he.element, he.path);
    expect(b.headings).toBe(a.headings);
    // Loose on purpose: it catches a stub standing in for a page, not a shorter translation.
    expect(b.text).toBeGreaterThan(a.text * 0.5);
  });

  it('a Hebrew documentation page names its heading anchors and goes home in Hebrew', () => {
    const he = ROUTES.find((r) => r.path === '/he/about')!;
    const el = document.createElement('div');
    el.innerHTML = renderToStaticMarkup(<MemoryRouter initialEntries={[he.path]}>{he.element}</MemoryRouter>);
    expect(el.querySelector('.heading-anchor')!.getAttribute('aria-label')).toMatch(/^קישור אל /);
    expect(el.querySelector('a[href="/"]')).toBeNull();
    expect(el.querySelector('.site-nav-brand')!.getAttribute('href')).toBe('/he');
  });
});
