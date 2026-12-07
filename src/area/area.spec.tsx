import { describe, expect, it, vi, beforeEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach } from 'vitest';
import type { TemplateSummary } from './types';

vi.mock('./api', () => ({
  api: {
    listTemplates: vi.fn(),
    me: vi.fn(),
    deleteAccount: vi.fn(),
  },
}));

import { api } from './api';
import { previewLabel, TemplatePreview } from './components/TemplatePreview';
import { TemplateCard } from './components/TemplateCard';
import { EmptyState, ErrorState, SkeletonGrid } from './components/States';
import { Gallery } from './pages/Gallery';
import { DeleteAccount } from './pages/AccountData';
import { ApiError } from './errors';

afterEach(cleanup);

const tpl = (over: Partial<TemplateSummary> = {}): TemplateSummary => ({
  id: 't1',
  name: 'Calm focus',
  description: '',
  tags: ['minimal', 'focus', 'dark', 'extra'],
  v: 2,
  minApp: null,
  likes: 1204,
  author: { name: 'Dana' },
  preview: [
    { i: 'clock', x: 20, y: 8, w: 24, h: 10 },
    { i: 'todo', x: 2, y: 2, w: 10, h: 10 },
    { i: 'clock', x: 30, y: 30, w: 4, h: 4 },
  ],
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
  ...over,
});

describe('TemplatePreview', () => {
  it('draws one rect per tile inside a 64x36 viewBox', () => {
    const { container } = render(<TemplatePreview tiles={tpl().preview} locale="en" />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 64 36');
    expect(container.querySelectorAll('rect.area-preview-tile')).toHaveLength(3);
  });

  it('is an image whose name lists each widget once, in the page language', () => {
    expect(previewLabel(tpl().preview, 'en')).toBe('Layout preview: Clock and greeting, Tasks');
    expect(previewLabel(tpl().preview, 'he')).toContain('שעון וברכה, משימות');
    render(<TemplatePreview tiles={tpl().preview} locale="en" />);
    expect(screen.getByRole('img', { name: /Clock and greeting, Tasks/ })).toBeTruthy();
  });

  it('survives an unknown widget, an empty layout, and tiles outside the grid', () => {
    const { container } = render(
      <TemplatePreview
        tiles={[
          { i: 'mystery', x: 0, y: 0, w: 5, h: 5 },
          { i: 'clock', x: 60, y: 30, w: 20, h: 20 },
          { i: 'clock', x: 99, y: 99, w: 5, h: 5 },
          { i: 'clock', x: 1, y: 1, w: Number.NaN, h: 5 },
        ]}
        locale="en"
      />,
    );
    const rects = [...container.querySelectorAll('rect.area-preview-tile')];
    expect(rects).toHaveLength(2); // the off-grid and the NaN tile are dropped
    for (const r of rects) {
      expect(Number(r.getAttribute('x')) + Number(r.getAttribute('width'))).toBeLessThanOrEqual(64);
      expect(Number(r.getAttribute('y')) + Number(r.getAttribute('height'))).toBeLessThanOrEqual(36);
    }
    expect(previewLabel([], 'en')).toBe('Layout preview: empty layout');
    expect(previewLabel([{ i: 'mystery', x: 0, y: 0, w: 1, h: 1 }], 'en')).toContain('Widget');
  });
});

describe('TemplateCard', () => {
  const card = (t: TemplateSummary, locale: 'en' | 'he' = 'en') =>
    render(
      <MemoryRouter>
        <TemplateCard template={t} locale={locale} />
      </MemoryRouter>,
    );

  it('links to the template in the right language and shows author, likes and three tags', () => {
    card(tpl());
    const link = screen.getByRole('link', { name: 'Calm focus' });
    expect(link.getAttribute('href')).toBe('/templates/t1');
    expect(screen.getByText('Dana')).toBeTruthy();
    expect(screen.getByLabelText('1204 likes')).toBeTruthy();
    expect(screen.getByText('1,204')).toBeTruthy();
    expect(screen.queryByText('extra')).toBeNull();
  });

  it('Hebrew: link stays inside /he, names are in <bdi>', () => {
    const { container } = card(tpl({ name: 'פריסת פוקוס', author: { name: '' } }), 'he');
    expect(screen.getByRole('link', { name: 'פריסת פוקוס' }).getAttribute('href')).toBe('/he/templates/t1');
    expect(screen.getByText('אנונימי')).toBeTruthy();
    expect(container.querySelector('a bdi')?.textContent).toBe('פריסת פוקוס');
  });

  it('renders markup in a name as text, never as elements', () => {
    const { container } = card(tpl({ name: '<img src=x onerror=alert(1)>' }));
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('a template with no likes says 0 likes', () => {
    card(tpl({ likes: 0, tags: [] }));
    expect(screen.getByLabelText('0 likes')).toBeTruthy();
  });
});

describe('states', () => {
  it('loading is announced and hidden from the tree otherwise', () => {
    render(<SkeletonGrid label="Loading" />);
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-busy')).toBe('true');
    expect(status.querySelectorAll('.area-skeleton')).toHaveLength(6);
  });

  it('empty states why', () => {
    render(<EmptyState title="No templates found" body="Nothing matches." />);
    expect(screen.getByRole('heading', { name: 'No templates found' })).toBeTruthy();
  });

  it('error is an alert with a retry that works', async () => {
    const retry = vi.fn();
    render(<ErrorState title="Could not load" message="Offline" retryLabel="Try again" onRetry={retry} />);
    expect(screen.getByRole('alert').textContent).toContain('Offline');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe('Gallery', () => {
  beforeEach(() => vi.mocked(api.listTemplates).mockReset());

  const renderGallery = (entry = '/templates', locale: 'en' | 'he' = 'en') =>
    render(
      <MemoryRouter initialEntries={[entry]}>
        <Gallery locale={locale} />
      </MemoryRouter>,
    );

  it('shows cards, then loads the next page with the cursor and appends', async () => {
    vi.mocked(api.listTemplates)
      .mockResolvedValueOnce({ items: [tpl({ id: 'a', name: 'First' })], nextCursor: 'C1' })
      .mockResolvedValueOnce({ items: [tpl({ id: 'b', name: 'Second' })], nextCursor: null });
    renderGallery();
    expect(await screen.findByRole('link', { name: 'First' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findByRole('link', { name: 'Second' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'First' })).toBeTruthy();
    expect(vi.mocked(api.listTemplates).mock.calls[1]![0]).toMatchObject({ cursor: 'C1' });
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });

  it('reads search, tag and sort from the URL', async () => {
    vi.mocked(api.listTemplates).mockResolvedValue({ items: [tpl()], nextCursor: null });
    renderGallery('/templates?q=dark&tag=calm&sort=top');
    await screen.findByRole('link', { name: 'Calm focus' });
    expect(vi.mocked(api.listTemplates).mock.calls[0]![0]).toMatchObject({ q: 'dark', tag: 'calm', sort: 'top' });
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('dark');
    expect(screen.getByRole('button', { name: 'Top' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'calm' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('empty with a filter offers to clear it; empty without one says nobody has shared', async () => {
    vi.mocked(api.listTemplates).mockResolvedValue({ items: [], nextCursor: null });
    const { unmount } = renderGallery('/templates?q=zzz');
    expect(await screen.findByText(/Nothing matches that search/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Clear search and tag' })).toBeTruthy();
    unmount();
    renderGallery('/templates');
    expect(await screen.findByText(/No one has shared a template yet/)).toBeTruthy();
  });

  it('an error shows the message and Try again reloads', async () => {
    vi.mocked(api.listTemplates)
      .mockRejectedValueOnce(new ApiError(0, 'x', 'NETWORK'))
      .mockResolvedValueOnce({ items: [tpl()], nextCursor: null });
    renderGallery();
    expect((await screen.findByRole('alert')).textContent).toContain('Could not reach WindoM');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Calm focus' })).toBeTruthy();
  });

  it('Hebrew page is right-to-left and in Hebrew', async () => {
    vi.mocked(api.listTemplates).mockResolvedValue({ items: [tpl()], nextCursor: null });
    const { container } = renderGallery('/he/templates', 'he');
    await screen.findByRole('link', { name: 'Calm focus' });
    expect(container.querySelector('.area')!.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('תבניות הקהילה');
  });
});

describe('DeleteAccount', () => {
  const me = {
    id: 'u',
    email: 'a@b.co',
    name: 'D',
    createdAt: '2026-01-01T00:00:00Z',
    hasPassword: true,
    emailVerified: true,
  };

  it('stays disabled until DELETE is typed exactly and the password is given', async () => {
    const onDeleted = vi.fn();
    render(<DeleteAccount locale="en" me={me} onDeleted={onDeleted} />);
    const button = screen.getByRole('button', { name: 'Delete my account' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    await userEvent.type(screen.getByLabelText('Type DELETE to confirm'), 'delete');
    expect(button.disabled).toBe(true);
    await userEvent.clear(screen.getByLabelText('Type DELETE to confirm'));
    await userEvent.type(screen.getByLabelText('Type DELETE to confirm'), 'DELETE');
    expect(button.disabled).toBe(true); // password still missing
    await userEvent.type(screen.getByLabelText('Your password'), 'hunter22');
    expect(button.disabled).toBe(false);

    vi.mocked(api.deleteAccount).mockResolvedValueOnce(undefined);
    await userEvent.click(button);
    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
    expect(api.deleteAccount).toHaveBeenCalledWith('hunter22');
  });

  it('a Google-only account needs no password, and a 403 says the password is wrong', async () => {
    render(<DeleteAccount locale="en" me={{ ...me, hasPassword: false }} onDeleted={vi.fn()} />);
    expect(screen.queryByLabelText('Your password')).toBeNull();
    await userEvent.type(screen.getByLabelText('Type DELETE to confirm'), 'DELETE');
    vi.mocked(api.deleteAccount).mockRejectedValueOnce(new ApiError(403, 'Incorrect password'));
    await userEvent.click(screen.getByRole('button', { name: 'Delete my account' }));
    expect((await screen.findByRole('alert')).textContent).toContain('password is not right');
    expect(api.deleteAccount).toHaveBeenCalledWith(undefined);
  });
});
