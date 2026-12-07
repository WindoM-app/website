import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

let status: 'unknown' | 'anon' | 'authed' = 'anon';
vi.mock('./hooks', async (orig) => ({
  ...(await orig<typeof import('./hooks')>()),
  useBootstrappedAuth: () => status,
}));
vi.mock('./auth', () => ({ auth: { logout: vi.fn(), clear: vi.fn() } }));
vi.mock('./api', () => ({
  api: {
    me: vi.fn(),
    sessions: vi.fn(),
    activity: vi.fn(),
    myTemplates: vi.fn(),
    myLikes: vi.fn(),
  },
}));
vi.mock('../components/SiteNav', () => ({ SiteNav: () => null }));

import { api } from './api';
import { Account } from './pages/Account';
import { AccountRail } from './components/AccountRail';
import { ACCOUNT_SECTIONS, accountPath, sectionFromPath, signinFor } from './sections';
import { ROUTES, routeFor, areTwins } from '../routes';

afterEach(cleanup);
beforeEach(() => {
  status = 'anon';
  vi.mocked(api.me).mockResolvedValue({
    id: 'u1',
    name: 'Dana',
    email: 'dana@example.com',
    emailVerified: true,
    createdAt: '2026-11-01T00:00:00Z',
  } as never);
  vi.mocked(api.sessions).mockResolvedValue([]);
  vi.mocked(api.activity).mockResolvedValue([] as never);
});

function Where() {
  const l = useLocation();
  return <output data-testid="where">{l.pathname + l.search}</output>;
}

describe('section routing', () => {
  it('maps every section to a URL and back, in both languages', () => {
    for (const s of ACCOUNT_SECTIONS) {
      for (const locale of ['en', 'he'] as const) {
        expect(sectionFromPath(accountPath(locale, s))).toBe(s);
      }
    }
    expect(accountPath('en', 'overview')).toBe('/account');
    expect(accountPath('en', 'data')).toBe('/account/data');
    expect(accountPath('he', 'liked')).toBe('/he/account/liked');
  });

  it('accepts the trailing-slash and .html shapes and rejects strangers', () => {
    expect(sectionFromPath('/account/')).toBe('overview');
    expect(sectionFromPath('/account/sessions.html')).toBe('sessions');
    expect(sectionFromPath('/he/account/activity/')).toBe('activity');
    expect(sectionFromPath('/account/overview')).toBeUndefined();
    expect(sectionFromPath('/account/nope')).toBeUndefined();
    expect(sectionFromPath('/accounts')).toBeUndefined();
    expect(sectionFromPath('/templates')).toBeUndefined();
  });

  it('every section is a noindex route with a Hebrew twin, so it is prerendered but not in the sitemap', () => {
    for (const s of ACCOUNT_SECTIONS) {
      const en = routeFor(accountPath('en', s));
      const he = routeFor(accountPath('he', s));
      expect(en?.noindex).toBe(true);
      expect(he?.noindex).toBe(true);
      expect(he?.locale).toBe('he');
      expect(areTwins(accountPath('en', s), accountPath('he', s))).toBe(true);
    }
    expect(ROUTES.filter((r) => r.path.includes('/account') && !r.path.includes('/guide'))).toHaveLength(16);
  });

  it('the profile menu targets resolve to routes', () => {
    for (const p of [
      '/account',
      '/account/profile',
      '/account/templates',
      '/account/liked',
      '/account/collections',
      '/account/data',
    ]) {
      expect(routeFor(p)).toBeTruthy();
      expect(routeFor(`/he${p}`)).toBeTruthy();
    }
  });
});

describe('AccountRail', () => {
  const mount = (section: (typeof ACCOUNT_SECTIONS)[number], locale: 'en' | 'he' = 'en') =>
    render(
      <MemoryRouter>
        <AccountRail locale={locale} section={section} />
      </MemoryRouter>,
    );

  it('marks exactly the current section', () => {
    for (const s of ACCOUNT_SECTIONS) {
      mount(s);
      const current = screen.getAllByRole('link').filter((l) => l.getAttribute('aria-current') === 'page');
      expect(current).toHaveLength(1);
      expect(current[0]!.getAttribute('href')).toBe(accountPath('en', s));
      cleanup();
    }
  });

  it('links stay inside /he in Hebrew and the soon slot is text, not a link', () => {
    mount('data', 'he');
    for (const l of screen.getAllByRole('link')) expect(l.getAttribute('href')!.startsWith('/he/account')).toBe(true);
    expect(screen.getAllByRole('link')).toHaveLength(ACCOUNT_SECTIONS.length);
    expect(screen.getByText('בקרוב')).toBeTruthy();
  });
});

describe('Account page', () => {
  const mount = (section: (typeof ACCOUNT_SECTIONS)[number], locale: 'en' | 'he' = 'en') => {
    const here = accountPath(locale, section);
    return render(
      <MemoryRouter initialEntries={[here]}>
        <Where />
        <Routes>
          <Route path="*" element={<Account locale={locale} section={section} />} />
        </Routes>
      </MemoryRouter>,
    );
  };

  it('signed out goes to /signin?next= with the section it was on', async () => {
    mount('liked');
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/signin?next=%2Faccount%2Fliked'));
    expect(signinFor('en', '/account/liked')).toBe('/signin?next=%2Faccount%2Fliked');
  });

  it('signed out in Hebrew goes to the Hebrew sign-in and comes back to the Hebrew section', async () => {
    mount('sessions', 'he');
    await waitFor(() =>
      expect(screen.getByTestId('where').textContent).toBe('/he/signin?next=%2Fhe%2Faccount%2Fsessions'),
    );
  });

  it('does not redirect while the status is unknown', () => {
    status = 'unknown';
    mount('overview');
    expect(screen.getByTestId('where').textContent).toBe('/account');
  });

  it('signed in shows the rail and the section, with no redirect', async () => {
    status = 'authed';
    mount('overview');
    expect(await screen.findByText('dana@example.com')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Account sections' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByTestId('where').textContent).toBe('/account');
  });

  it('shows email on the overview only', async () => {
    status = 'authed';
    mount('sessions');
    expect(await screen.findByText('Signed-in devices')).toBeTruthy();
    expect(screen.queryByText('dana@example.com')).toBeNull();
    expect(screen.getByRole('link', { name: 'Sessions' }).getAttribute('aria-current')).toBe('page');
  });
});
