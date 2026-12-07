import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import type { MeProfile, OwnCollection, TemplateSummary } from './types';

let status: 'unknown' | 'anon' | 'authed' = 'anon';
vi.mock('./hooks', async (orig) => ({
  ...(await orig<typeof import('./hooks')>()),
  useBootstrappedAuth: () => status,
  useAuthStatus: () => status,
}));
vi.mock('./auth', () => ({ auth: { logout: vi.fn(), clear: vi.fn() } }));
vi.mock('./api', () => ({
  api: {
    getCreator: vi.fn(),
    listCollections: vi.fn(),
    getCollection: vi.fn(),
    reportCollection: vi.fn(),
    myCollections: vi.fn(),
    myCollection: vi.fn(),
    createCollection: vi.fn(),
    updateCollection: vi.fn(),
    deleteCollection: vi.fn(),
    setCollectionItem: vi.fn(),
    updateProfile: vi.fn(),
    changeEmail: vi.fn(),
    listTemplates: vi.fn(),
    listTags: vi.fn(),
    getTemplate: vi.fn(),
  },
}));
vi.mock('../components/SiteNav', () => ({ SiteNav: () => null }));

import { api } from './api';
import { ApiError } from './errors';
import { Creator } from './pages/Creator';
import { Collections } from './pages/Collections';
import { Detail } from './pages/Detail';
import { CollectionPage } from './pages/CollectionPage';
import { Gallery } from './pages/Gallery';
import { ProfileSettings } from './pages/AccountProfile';
import { MyCollections } from './pages/AccountCollections';
import { ChangeEmail } from './pages/ChangeEmail';
import { TemplateCard } from './components/TemplateCard';
import { dynamicRoute } from './paths';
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

const shelf = (over: Partial<OwnCollection> = {}): OwnCollection => ({
  id: 'c1',
  name: 'Quiet mornings',
  description: 'Calm layouts',
  visibility: 'public',
  itemsCount: 1,
  owner: { name: 'Noa', handle: 'noa' },
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
  status: 'visible',
  ...over,
});

const me = (over: Partial<MeProfile> = {}): MeProfile => ({
  id: 'u1',
  name: 'Noa',
  email: 'noa@example.com',
  createdAt: '2026-11-01T00:00:00Z',
  hasPassword: true,
  emailVerified: true,
  handle: null,
  bio: '',
  profilePublic: false,
  ...over,
});

const page = <T,>(items: T[]) => ({ items, nextCursor: null });
const gone = () => Promise.reject(new ApiError(404, 'Not Found'));

const at = (path: string, route: string, el: React.ReactElement) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={el} />
      </Routes>
    </MemoryRouter>,
  );
const bare = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>);
const href = (name: string | RegExp) => screen.getByRole('link', { name }).getAttribute('href');

beforeEach(() => {
  // jsdom has no modal dialogs; opening one only has to reveal it.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  status = 'anon';
  vi.resetAllMocks();
});
afterEach(cleanup);

describe('routes', () => {
  it('draws creators and collections from the 404 shell, in both languages', () => {
    expect(dynamicRoute('/u/noa')).toEqual({ locale: 'en', kind: 'u' });
    expect(dynamicRoute('/he/collections/abc/')).toEqual({ locale: 'he', kind: 'collections' });
    expect(dynamicRoute('/templates/x')).toEqual({ locale: 'en', kind: 'templates' });
    expect(dynamicRoute('/collections')).toBeUndefined();
    expect(dynamicRoute('/collections/index.html')).toBeUndefined();
    expect(translatedPath('/u/noa', 'he')).toBe('/he/u/noa');
  });

  it('lists collections as an indexable page under Community', () => {
    for (const p of ['/collections', '/he/collections']) expect(routeFor(p)?.noindex).toBeFalsy();
    const community = NAV_LINKS.find((l) => l.label === 'Community')!;
    expect(community.also).toEqual(expect.arrayContaining(['/collections', '/collections/*', '/u/*']));
  });
});

describe('creator page', () => {
  const profile = {
    handle: 'noa',
    name: 'Noa',
    bio: 'Calm screens',
    joined: '2026-10',
    totals: { templates: 1, likes: 3, collections: 2 },
    templates: page([tpl('t1')]),
  };

  it('shows who they are and what they published', async () => {
    vi.mocked(api.getCreator).mockResolvedValue(profile);
    at('/u/noa', '/u/:handle', <Creator locale="en" />);
    expect(await screen.findByText('Calm screens')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Noa' })).toBeTruthy();
    expect(screen.getByText(/October 2026/)).toBeTruthy();
    expect(href('Template t1')).toBe('/templates/t1');
    expect(vi.mocked(api.getCreator).mock.calls[0]![0]).toBe('noa');
  });

  it('says there is no public profile for a private or unknown handle', async () => {
    vi.mocked(api.getCreator).mockImplementation(gone);
    at('/he/u/nobody', '/he/u/:handle', <Creator locale="he" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'אין כאן פרופיל ציבורי' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('offers a retry when the API is down, and survives an unknown shape', async () => {
    vi.mocked(api.getCreator).mockResolvedValueOnce('<html>' as never);
    at('/u/noa', '/u/:handle', <Creator locale="en" />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});

describe('collections', () => {
  it('lists public collections with links to them and to public owners only', async () => {
    vi.mocked(api.listCollections).mockResolvedValue(
      page([shelf(), shelf({ id: 'c2', name: 'Loud', owner: { name: 'Gil', handle: null } })]),
    );
    bare(<Collections locale="en" />);
    await screen.findByRole('link', { name: 'Quiet mornings' });
    expect(href('Quiet mornings')).toBe('/collections/c1');
    expect(href('Noa')).toBe('/u/noa');
    expect(screen.queryByRole('link', { name: 'Gil' })).toBeNull();
  });

  it('fails soft when the backend does not have collections yet', async () => {
    vi.mocked(api.listCollections).mockImplementation(gone);
    bare(<Collections locale="en" />);
    expect(await screen.findByText('Collections are not available yet')).toBeTruthy();
  });

  it('shows one collection with its templates', async () => {
    vi.mocked(api.getCollection).mockResolvedValue({ ...shelf(), items: [tpl('t1')] });
    at('/collections/c1', '/collections/:id', <CollectionPage locale="en" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Quiet mornings' })).toBeTruthy();
    expect(href('Template t1')).toBe('/templates/t1');
    expect(href('Noa')).toBe('/u/noa');
    expect(href('Sign in to report')).toBe('/signin?next=%2Fcollections%2Fc1');
  });

  it('says a private or unknown collection is not found', async () => {
    vi.mocked(api.getCollection).mockImplementation(gone);
    at('/collections/zz', '/collections/:id', <CollectionPage locale="en" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Collection not found' })).toBeTruthy();
  });
});

describe('tags in the gallery', () => {
  it('offers the tags the API counts, and the built-in ones when it has none', async () => {
    vi.mocked(api.listTemplates).mockResolvedValue(page([tpl('t1')]));
    vi.mocked(api.listTags).mockResolvedValue({ tags: [{ tag: 'retro', count: 2 }] });
    bare(<Gallery locale="en" />);
    await userEvent.click(await screen.findByRole('button', { name: 'retro' }));
    await waitFor(() => expect(vi.mocked(api.listTemplates).mock.lastCall![0].tag).toBe('retro'));
    cleanup();
    vi.mocked(api.listTags).mockImplementation(gone);
    bare(<Gallery locale="en" />);
    expect(await screen.findByRole('button', { name: 'minimal' })).toBeTruthy();
  });
});

describe('profile settings', () => {
  it('previews what strangers see as you type, and nothing while private', async () => {
    bare(<ProfileSettings locale="en" me={me()} onProfile={vi.fn()} />);
    const preview = screen.getByRole('region', { name: 'What strangers see' });
    expect(within(preview).getByText(/Nobody can open a profile page/)).toBeTruthy();
    await userEvent.type(screen.getByLabelText('Handle'), 'Noa-K');
    await userEvent.type(screen.getByLabelText('Bio'), 'Calm screens');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Public profile' }));
    expect(within(preview).getByText('windom.app/u/noa-k')).toBeTruthy();
    expect(within(preview).getByText('Calm screens')).toBeTruthy();
    expect(preview.textContent).not.toContain('example.com');
  });

  it('hides a display name that looks like an address', () => {
    bare(
      <ProfileSettings
        locale="en"
        me={me({ name: 'a@b.c', profilePublic: true, handle: 'noa' })}
        onProfile={vi.fn()}
      />,
    );
    expect(screen.getByText('Anonymous')).toBeTruthy();
  });

  it('saves only what changed', async () => {
    const saved = me({ handle: 'noa', profilePublic: true });
    vi.mocked(api.updateProfile).mockResolvedValue(saved);
    const onProfile = vi.fn();
    bare(<ProfileSettings locale="en" me={me()} onProfile={onProfile} />);
    await userEvent.type(screen.getByLabelText('Handle'), 'noa');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Public profile' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(api.updateProfile).toHaveBeenCalledWith({ handle: 'noa', profilePublic: true });
    expect(onProfile).toHaveBeenCalledWith(saved);
  });

  it.each([
    ['HANDLE_TAKEN', 409, 'That handle is taken. Try another.'],
    ['RESERVED_HANDLE', 400, 'That handle is reserved. Try another.'],
    ['HANDLE_COOLDOWN', 429, 'A handle can be changed once every 30 days. Try again later.'],
    ['INVALID_HANDLE', 400, 'Use 3 to 24 letters a-z, digits or single hyphens, not at either end.'],
  ])('explains %s next to the handle', async (code, st, text) => {
    vi.mocked(api.updateProfile).mockRejectedValue(new ApiError(st, 'x', code));
    bare(<ProfileSettings locale="en" me={me()} onProfile={vi.fn()} />);
    await userEvent.type(screen.getByLabelText('Handle'), 'noa');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect((await screen.findByRole('alert')).textContent).toBe(text);
    expect(screen.getByLabelText('Handle').getAttribute('aria-invalid')).toBe('true');
  });

  it('refuses a badly shaped handle without asking the server', async () => {
    bare(<ProfileSettings locale="en" me={me()} onProfile={vi.fn()} />);
    await userEvent.type(screen.getByLabelText('Handle'), 'a--b');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(api.updateProfile).not.toHaveBeenCalled();
  });

  it('says it is not available on a backend without profiles', () => {
    bare(<ProfileSettings locale="en" me={me({ handle: undefined, profilePublic: undefined })} onProfile={vi.fn()} />);
    expect(screen.getByText('Public profiles are not available yet')).toBeTruthy();
    expect(screen.queryByLabelText('Handle')).toBeNull();
  });
});

describe('my collections', () => {
  it('creates, renames and deletes', async () => {
    vi.mocked(api.myCollections).mockResolvedValue(page([shelf()]));
    vi.mocked(api.createCollection).mockResolvedValue({ id: 'c9' });
    vi.mocked(api.updateCollection).mockResolvedValue({ id: 'c1' });
    vi.mocked(api.deleteCollection).mockResolvedValue({ success: true });
    bare(<MyCollections locale="en" />);
    await screen.findByRole('heading', { name: 'Quiet mornings' });

    await userEvent.click(screen.getByRole('button', { name: 'New collection' }));
    await userEvent.type(screen.getByLabelText('Name'), 'Work');
    await userEvent.click(screen.getByRole('checkbox', { name: /Private/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(api.createCollection).toHaveBeenCalledWith({ name: 'Work', description: '', visibility: 'private' });
    await waitFor(() => expect(api.myCollections).toHaveBeenCalledTimes(2));

    await userEvent.click(await screen.findByRole('button', { name: /^Edit/ }));
    await userEvent.clear(screen.getByLabelText('Name'));
    await userEvent.type(screen.getByLabelText('Name'), 'Dawn');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(api.updateCollection).toHaveBeenCalledWith('c1', {
      name: 'Dawn',
      description: 'Calm layouts',
      visibility: 'public',
    });
    expect(await screen.findByRole('heading', { name: 'Dawn' })).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: /^Delete/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete collection' }));
    expect(api.deleteCollection).toHaveBeenCalledWith('c1');
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Dawn' })).toBeNull());
  });

  it('opens the templates inside and takes one out', async () => {
    vi.mocked(api.myCollections).mockResolvedValue(page([shelf()]));
    vi.mocked(api.myCollection).mockResolvedValue({ ...shelf(), items: [tpl('t1')] });
    vi.mocked(api.setCollectionItem).mockResolvedValue({ inCollection: false, itemsCount: 0 });
    bare(<MyCollections locale="en" />);
    await userEvent.click(await screen.findByRole('button', { name: /Show templates/ }));
    await userEvent.click(await screen.findByRole('button', { name: /^Remove/ }));
    expect(api.setCollectionItem).toHaveBeenCalledWith('c1', 't1', false);
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Template t1' })).toBeNull());
  });

  it('explains the limit', async () => {
    vi.mocked(api.myCollections).mockResolvedValue(page([]));
    vi.mocked(api.createCollection).mockRejectedValue(new ApiError(409, 'x', 'COLLECTION_LIMIT'));
    bare(<MyCollections locale="en" />);
    await userEvent.click(await screen.findByRole('button', { name: 'New collection' }));
    await userEvent.type(screen.getByLabelText('Name'), 'Work');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect((await screen.findByRole('alert')).textContent).toContain('20');
  });

  it('fails soft when the backend does not have collections yet', async () => {
    vi.mocked(api.myCollections).mockImplementation(gone);
    bare(<MyCollections locale="en" />);
    expect(await screen.findByText('Collections are not available yet')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'New collection' })).toBeNull();
  });
});

describe('add to collection', () => {
  it('is offered on a card only when signed in', () => {
    bare(<TemplateCard template={tpl('t1')} locale="en" />);
    expect(screen.queryByRole('button', { name: /Add to collection/ })).toBeNull();
  });

  it('adds the template to a chosen collection', async () => {
    status = 'authed';
    vi.mocked(api.myCollections).mockResolvedValue(page([shelf()]));
    vi.mocked(api.setCollectionItem).mockResolvedValue({ inCollection: true, itemsCount: 2 });
    bare(<TemplateCard template={tpl('t1')} locale="en" />);
    await userEvent.click(screen.getByRole('button', { name: /Add to collection/ }));
    await userEvent.click(await screen.findByRole('button', { name: /^Add ?Quiet mornings/ }));
    expect(api.setCollectionItem).toHaveBeenCalledWith('c1', 't1', true);
    expect(await screen.findByRole('button', { name: /^Remove ?Quiet mornings/ })).toBeTruthy();
  });

  it('links a creator name only when the summary carries a handle', () => {
    bare(<TemplateCard template={tpl('t1', { author: { name: 'Noa', handle: 'noa' } })} locale="he" />);
    expect(href('Noa')).toBe('/he/u/noa');
  });

  it('shows a private creator (null handle) as plain text', () => {
    bare(<TemplateCard template={tpl('t1', { author: { name: 'Dana', handle: null } })} locale="en" />);
    expect(screen.getByText('Dana').closest('a')).toBeNull();
  });

  it('links the creator on the template page too', async () => {
    vi.mocked(api.getTemplate).mockResolvedValue(tpl('t1', { author: { name: 'Noa', handle: 'noa' } }) as never);
    at('/templates/t1', '/templates/:id', <Detail locale="en" />);
    expect((await screen.findByRole('link', { name: 'Noa' })).getAttribute('href')).toBe('/u/noa');
  });
});

describe('change email', () => {
  it('explains why a Google-only account cannot', () => {
    bare(<ChangeEmail locale="en" me={me({ hasPassword: false })} />);
    expect(screen.getByText(/signs in with Google and has no password/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  const fill = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Change email' }));
    await userEvent.type(screen.getByLabelText('New email'), 'new@example.com');
    await userEvent.type(screen.getByLabelText('Current password'), 'hunter22!');
    await userEvent.click(screen.getByRole('button', { name: 'Send confirmation link' }));
  };

  it('asks for the new address and the password, then says to check the mail', async () => {
    vi.mocked(api.changeEmail).mockResolvedValue({ ok: true });
    bare(<ChangeEmail locale="en" me={me()} />);
    await fill();
    expect(api.changeEmail).toHaveBeenCalledWith('new@example.com', 'hunter22!');
    const done = await screen.findByRole('status');
    expect(done.textContent).toContain('new@example.com');
    expect(done.textContent).toContain('signs you out everywhere');
  });

  it.each([
    ['WRONG_PASSWORD', 403, 'That password is not right.'],
    ['SAME_EMAIL', 400, 'That is already your address.'],
    ['EMAIL_CHANGE_LIMIT', 429, 'Too many address changes today. Try again tomorrow.'],
    [undefined, 404, 'Changing the address is not available yet.'],
  ])('explains %s', async (code, st, text) => {
    vi.mocked(api.changeEmail).mockRejectedValue(new ApiError(st, 'x', code));
    bare(<ChangeEmail locale="en" me={me()} />);
    await fill();
    expect((await screen.findByRole('alert')).textContent).toBe(text);
  });
});
