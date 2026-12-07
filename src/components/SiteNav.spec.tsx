import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

vi.mock('./ProfileMenu', () => ({ ProfileMenu: () => <button type="button">profile</button> }));

import { SiteNav } from './SiteNav';

afterEach(cleanup);

const mount = () =>
  render(
    <MemoryRouter>
      <SiteNav />
      <a href="/behind">behind the menu</a>
    </MemoryRouter>,
  );

describe('mobile menu focus', () => {
  const link = (name: string) => screen.getByRole('link', { name });

  it('moves focus into the panel when it opens, and keeps Tab among the links and the toggle', async () => {
    const user = userEvent.setup();
    mount();
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    await user.click(toggle);
    expect(document.activeElement).toBe(link('Docs'));
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(link('Community'));
    await user.tab();
    expect(document.activeElement).toBe(toggle);
    await user.tab();
    expect(document.activeElement).toBe(link('Docs'));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(toggle);
  });

  it('Escape closes it and returns focus to the toggle', async () => {
    const user = userEvent.setup();
    mount();
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    await user.click(toggle);
    await user.keyboard('{Escape}');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('a tap on the scrim does the same', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    await user.click(toggle);
    await user.click(container.querySelector('.nav-scrim')!);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });
});
