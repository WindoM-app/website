import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { act } from 'react';
import { LocaleHint } from './LocaleHint';
import { LOCALE_KEY, writeLocalePref } from '../lib/locale-pref';

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>;
}

const mount = (path: string, locale: 'en' | 'he') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LocaleHint locale={locale} current={path} />
      <Where />
    </MemoryRouter>,
  );

const browser = (...languages: string[]) => vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('first-visit language hint', () => {
  it('suggests Hebrew, in Hebrew, to a Hebrew browser on an English page, and never redirects', () => {
    browser('he-IL', 'en');
    mount('/support', 'en');
    const link = screen.getByRole('link', { name: 'לעבור לעברית' });
    expect(link.getAttribute('href')).toBe('/he/support');
    expect(link.closest('aside')!.getAttribute('lang')).toBe('he');
    expect(link.closest('aside')!.getAttribute('dir')).toBe('rtl');
    expect(screen.getByTestId('where').textContent).toBe('/support');
  });

  it('suggests English on a Hebrew page to an English browser', () => {
    browser('en-US');
    mount('/he', 'he');
    expect(screen.getByRole('link', { name: 'Switch to English' }).getAttribute('href')).toBe('/');
  });

  it('says nothing when the languages agree, when a preference is stored, or when there is no twin', () => {
    browser('en-US');
    mount('/support', 'en');
    expect(screen.queryByRole('complementary')).toBeNull();
    cleanup();

    browser('he');
    localStorage.setItem(LOCALE_KEY, 'en');
    mount('/support', 'en');
    expect(screen.queryByRole('complementary')).toBeNull();
    cleanup();

    localStorage.clear();
    mount('/no-such-page', 'en');
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('stays dismissed', async () => {
    browser('he');
    const user = userEvent.setup();
    mount('/support', 'en');
    await user.click(screen.getByRole('button', { name: 'סגירת ההצעה' }));
    expect(screen.queryByRole('complementary')).toBeNull();
    cleanup();
    mount('/support', 'en');
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('taking the suggestion stores the choice and goes there', async () => {
    browser('he');
    const user = userEvent.setup();
    mount('/support', 'en');
    await user.click(screen.getByRole('link', { name: 'לעבור לעברית' }));
    expect(localStorage.getItem(LOCALE_KEY)).toBe('he');
    expect(screen.getByTestId('where').textContent).toBe('/he/support');
  });

  it('goes away when a choice is made in the Settings menu, Automatic included', () => {
    browser('he');
    mount('/support', 'en');
    act(() => writeLocalePref('auto'));
    expect(screen.queryByRole('complementary')).toBeNull();
    cleanup();
    mount('/support', 'en');
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});
