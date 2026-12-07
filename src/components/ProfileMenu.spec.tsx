import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

let status: 'unknown' | 'anon' | 'authed' = 'anon';
vi.mock('../area/hooks', () => ({ useBootstrappedAuth: () => status }));
vi.mock('../area/auth', () => ({ auth: { logout: vi.fn() } }));

import { ProfileMenu } from './ProfileMenu';
import { NAV_LINKS } from '../lib/docs';
import { autoLocale, readLocalePref, writeLocalePref } from '../lib/locale-pref';

const mount = (path = '/support', locale: 'en' | 'he' = 'en') =>
  render(
    <MemoryRouter>
      <ProfileMenu locale={locale} current={path} />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  status = 'anon';
});
afterEach(cleanup);

describe('nav config', () => {
  it('has at most three links, each with a Hebrew label', () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual(['Docs', 'Support', 'Community']);
    expect(NAV_LINKS.every((l) => l.labelHe.length > 0)).toBe(true);
  });
});

describe('ProfileMenu', () => {
  it('is closed until opened, and Escape closes it and returns focus', async () => {
    const user = userEvent.setup();
    mount();
    const button = screen.getByRole('button', { name: 'Profile and settings' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    await user.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('closes on an outside click', async () => {
    const user = userEvent.setup();
    mount();
    const button = screen.getByRole('button', { name: 'Profile and settings' });
    await user.click(button);
    await user.click(document.body);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('offers sign in and create account when signed out', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Profile and settings' }));
    expect(screen.getByRole('link', { name: 'Create account' }).getAttribute('href')).toBe('/signin?mode=register');
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  });

  it('offers the account links when signed in, and nothing while unknown', async () => {
    const user = userEvent.setup();
    status = 'authed';
    mount();
    await user.click(screen.getByRole('button', { name: 'Profile and settings' }));
    expect(screen.getByRole('link', { name: 'My templates' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Profile' }).getAttribute('href')).toBe('/account/profile');
    expect(screen.getByRole('link', { name: 'My collections' }).getAttribute('href')).toBe('/account/collections');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
    cleanup();
    status = 'unknown';
    mount();
    await user.click(screen.getByRole('button', { name: 'Profile and settings' }));
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
  });

  it('keeps focus on its button when the session ends under an open menu', async () => {
    const user = userEvent.setup();
    status = 'authed';
    const view = mount();
    const button = screen.getByRole('button', { name: 'Profile and settings' });
    await user.click(button);
    screen.getByRole('link', { name: 'My templates' }).focus();
    status = 'anon';
    view.rerender(
      <MemoryRouter>
        <ProfileMenu locale="en" current="/support" />
      </MemoryRouter>,
    );
    expect(document.activeElement).toBe(button);
  });

  it('stores the language choice', async () => {
    const user = userEvent.setup();
    mount('/support');
    await user.click(screen.getByRole('button', { name: 'Profile and settings' }));
    await user.click(screen.getByRole('radio', { name: 'עברית' }));
    expect(localStorage.getItem('windom-locale')).toBe('he');
  });
});

describe('ProfileMenu link targets', () => {
  const targets = async (locale: 'en' | 'he') => {
    const user = userEvent.setup();
    const { container } = mount('/support', locale);
    await user.click(container.querySelector<HTMLButtonElement>('.profile-trigger')!);
    const hrefs = [...container.querySelectorAll('.profile-panel a')].map((a) => a.getAttribute('href'));
    cleanup();
    return hrefs;
  };

  it.each([
    ['en', ''],
    ['he', '/he'],
  ] as const)('%s: every link stays in the language and points at its page', async (locale, p) => {
    status = 'authed';
    expect(await targets(locale)).toEqual([
      `${p}/account`,
      `${p}/account/profile`,
      `${p}/account/templates`,
      `${p}/account/liked`,
      `${p}/account/collections`,
      `${p}/account/data`,
    ]);
    status = 'anon';
    expect(await targets(locale)).toEqual([`${p}/signin`, `${p}/signin?mode=register`]);
  });
});

describe('locale preference', () => {
  it('round-trips and treats auto as unset', () => {
    expect(readLocalePref()).toBe('auto');
    writeLocalePref('he');
    expect(readLocalePref()).toBe('he');
    writeLocalePref('auto');
    expect(localStorage.getItem('windom-locale')).toBeNull();
  });
  it('resolves auto from the browser languages', () => {
    expect(autoLocale(['fr-FR', 'he-IL'])).toBe('he');
    expect(autoLocale(['iw'])).toBe('he');
    expect(autoLocale(['de'])).toBe('en');
  });
});
