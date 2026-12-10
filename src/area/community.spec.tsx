import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import type { CollectionSummary, TemplateSummary } from './types';

vi.mock('virtual:release-feed', () => {
  const releases = [3, 2, 1].map((n) => ({
    version: `1.${n}.0`,
    date: `2026-1${n - 1}-07`,
    summary: `Release ${n} summary.`,
    anchor: `1${n}0`,
  }));
  return { default: releases.slice(0, 2), allReleases: releases };
});

vi.mock('./api', () => ({
  api: { listTemplates: vi.fn(), listTags: vi.fn(), listCollections: vi.fn() },
}));

vi.mock('../lib/updates', () => ({ fetchUpdates: vi.fn() }));

import { api, type Client } from './api';
import { fetchUpdates } from '../lib/updates';
import { ApiError } from './errors';
import { Community } from './pages/Community';
import { WhatsNew } from './pages/WhatsNew';
import { NAV_LINKS, translatedPath } from '../lib/docs';
import { routeFor } from '../routes';

const tpl = (id: string, over: Partial<TemplateSummary> = {}): TemplateSummary => ({
  id,
  name: `Template ${id}`,
  description: '',
  tags: [],
  v: 2,
  minApp: null,
  likes: 3,
  author: { name: 'Dana' },
  preview: [],
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
  ...over,
});

const shelf: CollectionSummary = {
  id: 'c1',
  name: 'Quiet mornings',
  description: 'Calm layouts',
  visibility: 'public',
  itemsCount: 4,
  owner: { name: 'Noa', handle: 'noa' },
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
};

const list = vi.mocked(api.listTemplates);
const tags = vi.mocked(api.listTags);
const collections = vi.mocked(api.listCollections);
const posts = vi.mocked(fetchUpdates);
const page = (items: TemplateSummary[]) => ({ items, nextCursor: null });
const notThere = () => Promise.reject(new ApiError(404, 'Not Found'));

beforeEach(() => {
  list.mockReset().mockImplementation((p) => Promise.resolve(page([tpl(`${p.sort}-1`)])));
  tags.mockReset().mockResolvedValue({ tags: [{ tag: 'minimal', count: 7 }] });
  collections.mockReset().mockResolvedValue({ items: [shelf], nextCursor: null });
  posts.mockReset().mockResolvedValue({ status: 'unavailable' });
});
afterEach(cleanup);

function Where() {
  const l = useLocation();
  return <p data-testid="where">{l.pathname + l.search}</p>;
}

const hub = (locale: 'en' | 'he' = 'en') =>
  render(
    <MemoryRouter initialEntries={[locale === 'he' ? '/he/community' : '/community']}>
      <Routes>
        <Route path="*" element={<Community locale={locale} />} />
        <Route path="/templates" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

const heading = (name: string) => screen.queryByRole('heading', { level: 2, name });
const hrefs = (c: HTMLElement) => [...c.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '');

describe('Community hub', () => {
  it('shows trending, new, top, tags, collections and the what is new teaser', async () => {
    const { container } = hub();
    await screen.findByRole('link', { name: 'Template trending-1' });
    await screen.findByRole('link', { name: 'Template top-1' });
    expect(screen.getByRole('link', { name: 'Template new-1' })).toBeTruthy();
    expect(list.mock.calls.map((c) => c[0].sort).sort()).toEqual(['new', 'top', 'trending']);
    expect((await screen.findByRole('link', { name: /minimal/ })).getAttribute('href')).toBe('/templates?tag=minimal');
    expect(await screen.findByText('Quiet mornings')).toBeTruthy();
    expect(screen.getByText('Version 1.3.0')).toBeTruthy();
    expect(hrefs(container)).toContain('/whats-new');
    expect(hrefs(container)).toContain('/templates?sort=top');
    expect(heading('Share your layout')).toBeTruthy();
  });

  it('links collection cards, public owners and the collections page', async () => {
    const { container } = hub();
    expect((await screen.findByRole('link', { name: 'Quiet mornings' })).getAttribute('href')).toBe('/collections/c1');
    expect(screen.getByRole('link', { name: 'Noa' }).getAttribute('href')).toBe('/u/noa');
    expect(hrefs(container)).toContain('/collections');
  });

  it('drops the sections an older backend does not have, without an error', async () => {
    list.mockImplementation((p) =>
      p.sort === 'trending'
        ? Promise.reject(new ApiError(400, 'bad sort'))
        : Promise.resolve(page([tpl(`${p.sort}-1`)])),
    );
    tags.mockImplementation(notThere);
    collections.mockImplementation(notThere);
    hub();
    await screen.findByRole('link', { name: 'Template new-1' });
    await waitFor(() => {
      expect(heading('Trending this week')).toBeNull();
      expect(heading('Popular tags')).toBeNull();
      expect(heading('Collections')).toBeNull();
    });
    expect(heading('Top of all time')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('with the API down shows one error, keeps the rest of the page, and retries', async () => {
    const down = () => Promise.reject(new ApiError(0, 'Network error'));
    list.mockImplementation(down);
    tags.mockImplementation(down);
    collections.mockImplementation(down);
    hub();
    await screen.findByRole('alert');
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(heading('Share your layout')).toBeTruthy();
    expect(screen.getByText('Version 1.3.0')).toBeTruthy();
    list.mockImplementation((p) => Promise.resolve(page([tpl(`${p.sort}-1`)])));
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Template new-1' })).toBeTruthy();
  });

  it('survives a 200 with a shape it does not know', async () => {
    tags.mockResolvedValue({} as never);
    collections.mockResolvedValue('<html>' as never);
    hub();
    await screen.findByRole('link', { name: 'Template new-1' });
    await waitFor(() => expect(heading('Popular tags')).toBeNull());
    expect(heading('Collections')).toBeNull();
  });

  it('with no templates at all explains how to publish instead of empty rows', async () => {
    list.mockResolvedValue(page([]));
    tags.mockResolvedValue({ tags: [] });
    collections.mockResolvedValue({ items: [], nextCursor: null });
    hub();
    expect(await screen.findByRole('heading', { name: 'Be the first to share a layout' })).toBeTruthy();
    expect(screen.getByText(/Publish current layout/)).toBeTruthy();
    for (const name of ['Trending this week', 'New', 'Top of all time', 'Popular tags', 'Collections']) {
      expect(heading(name)).toBeNull();
    }
    expect(heading('Share your layout')).toBeNull();
  });

  it('hides trending and top while nothing has a like: they would only repeat New', async () => {
    list.mockImplementation((p) => Promise.resolve(page([tpl(`${p.sort}-1`, { likes: 0 })])));
    hub();
    await screen.findByRole('link', { name: 'Template new-1' });
    await waitFor(() => expect(heading('Trending this week')).toBeNull());
    expect(heading('Top of all time')).toBeNull();
  });

  it('searches in the gallery', async () => {
    hub();
    await userEvent.type(screen.getByRole('searchbox'), '  dark mode {Enter}');
    expect(screen.getByTestId('where').textContent).toBe('/templates?q=dark+mode');
  });

  it('is Hebrew, right to left, with Hebrew links', async () => {
    const { container } = hub('he');
    await screen.findByRole('link', { name: 'Template new-1' });
    expect(container.querySelector('.area')!.getAttribute('dir')).toBe('rtl');
    expect(heading('חדשות')).toBeTruthy();
    expect(hrefs(container)).toContain('/he/whats-new');
    expect(hrefs(container)).toContain('/he/templates');
  });
});

describe("What's new", () => {
  const show = (locale: 'en' | 'he' = 'en') =>
    render(
      <MemoryRouter>
        <WhatsNew locale={locale} />
      </MemoryRouter>,
    );

  it('lists every release with its date and changelog anchor, and no blog section when the feed fails', async () => {
    const { container } = show();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Version 1.3.0',
      'Version 1.2.0',
      'Version 1.1.0',
    ]);
    expect(screen.getByText('7 Dec 2026')).toBeTruthy();
    expect(hrefs(container).some((h) => h.endsWith('CHANGELOG.md#130'))).toBe(true);
    await waitFor(() => expect(posts).toHaveBeenCalled());
    expect(heading('From the blog')).toBeNull();
  });

  it('adds blog posts when the feed answers', async () => {
    posts.mockResolvedValue({
      status: 'ok',
      updates: [{ slug: 'a', title: 'A post', excerpt: 'x', publishedAt: '2026-12-01', tags: [] }],
    });
    show();
    expect(await screen.findByRole('heading', { name: 'A post' })).toBeTruthy();
    expect(heading('From the blog')).toBeTruthy();
  });

  it('marks the English release notes as English on the Hebrew page', () => {
    show('he');
    expect(screen.getByText('Release 3 summary.').getAttribute('lang')).toBe('en');
    expect(screen.getByText('גרסה 1.3.0')).toBeTruthy();
  });
});

describe('routes and navigation', () => {
  it('points Community at the hub and keeps the gallery under it', () => {
    const community = NAV_LINKS.find((l) => l.label === 'Community')!;
    expect(community.path).toBe('/community');
    expect(community.also).toEqual(expect.arrayContaining(['/templates', '/templates/*', '/whats-new']));
    expect(translatedPath('/community', 'he')).toBe('/he/community');
  });

  it.each(['/community', '/he/community', '/whats-new', '/he/whats-new'])('%s is an indexable route', (path) => {
    expect(routeFor(path)?.noindex).toBeFalsy();
    expect(routeFor(path)?.twinOf).toBe(path.replace(/^\/he/, ''));
  });
});

describe('the new API calls', () => {
  it('asks for tags, collections and trending without credentials', async () => {
    const { createClient } = await vi.importActual<typeof import('./api')>('./api');
    const calls: [string, RequestInit][] = [];
    const client: Client = createClient({
      baseUrl: 'https://api.test',
      auth: { token: null, ensure: vi.fn(), refresh: vi.fn(), clear: vi.fn() },
      fetch: (async (url: string, init: RequestInit) => {
        calls.push([url, init]);
        return new Response('{}');
      }) as typeof fetch,
    });
    await client.listTags();
    await client.listCollections({ sort: 'top', limit: 6 });
    await client.listTemplates({ sort: 'trending', limit: 3 });
    expect(calls.map((c) => c[0])).toEqual([
      'https://api.test/tags',
      'https://api.test/collections?sort=top&limit=6',
      'https://api.test/templates?sort=trending&limit=3',
    ]);
    expect(calls.every((c) => c[1].credentials === 'omit')).toBe(true);
  });
});
