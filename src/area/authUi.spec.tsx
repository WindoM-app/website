import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

let status: 'unknown' | 'anon' | 'authed' = 'anon';
vi.mock('./hooks', async (original) => ({
  ...(await original<typeof import('./hooks')>()),
  useBootstrappedAuth: () => status,
}));
vi.mock('./api', () => ({
  api: {
    getTemplate: vi.fn(),
    myLikes: vi.fn(),
    setLike: vi.fn(),
    report: vi.fn(),
    resendVerification: vi.fn(),
  },
}));

import { api } from './api';
import { auth } from './auth';
import { ApiError } from './errors';
import { Detail } from './pages/Detail';
import { Signin } from './pages/Signin';

const template = {
  id: 't1',
  name: 'Calm',
  description: '',
  tags: [],
  v: 2,
  minApp: null,
  likes: 3,
  author: { name: 'Dana' },
  preview: [],
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
};

function Where() {
  const l = useLocation();
  return <p data-testid="where">{l.pathname + l.search}</p>;
}

const mount = (path: string, locale: 'en' | 'he' = 'en') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/signin" element={<Signin locale={locale} />} />
        <Route path="/templates/:id" element={<Detail locale={locale} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

const unverified = () => new ApiError(403, 'Verify your email address to do this', 'EMAIL_NOT_VERIFIED');

beforeEach(() => {
  status = 'anon';
  sessionStorage.clear();
  vi.mocked(api.getTemplate).mockResolvedValue(template as never);
  vi.mocked(api.myLikes).mockResolvedValue({ items: [], nextCursor: null });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('no signed-out flash while the session is being checked', () => {
  it('sign-in shows a checking state, not the form', () => {
    status = 'unknown';
    mount('/signin');
    expect(screen.getByRole('status').textContent).toMatch(/Checking/);
    expect(screen.queryByLabelText('Password')).toBeNull();
  });

  it('a template offers no sign-in link for like or report until the answer is in', async () => {
    status = 'unknown';
    mount('/templates/t1');
    const like = await screen.findByRole('button', { name: /Like/ });
    expect(like.hasAttribute('disabled')).toBe(true);
    expect(screen.queryByRole('link', { name: /Sign in to/ })).toBeNull();
  });
});

describe('?next=', () => {
  it('signed out, like and report lead to sign-in and back to this template', async () => {
    mount('/templates/t1');
    const like = await screen.findByRole('link', { name: /Sign in to like/ });
    expect(like.getAttribute('href')).toBe('/signin?next=%2Ftemplates%2Ft1');
    const report = screen.getByRole('link', { name: 'Sign in to report' });
    expect(report.getAttribute('href')).toBe('/signin?next=%2Ftemplates%2Ft1');
  });

  it('returns there after signing in', async () => {
    vi.spyOn(auth, 'login').mockResolvedValue(undefined);
    const user = userEvent.setup();
    mount('/signin?next=%2Fhe%2Faccount%2Fliked');
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'password1');
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1)!);
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/he/account/liked'));
  });
});

describe('Google web flow errors', () => {
  const flow = () =>
    sessionStorage.setItem('windom-google-flow', JSON.stringify({ verifier: 'v', next: '/account/liked' }));

  it('a cancelled consent says so and keeps the return path', async () => {
    flow();
    vi.spyOn(auth, 'login').mockResolvedValue(undefined);
    const user = userEvent.setup();
    mount('/signin?error=access_denied&state=s');
    expect((await screen.findByRole('alert')).textContent).toMatch(/Google sign-in did not finish/);
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'password1');
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1)!);
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/account/liked'));
  });

  it('a rejected exchange (state mismatch) says to try again, not that our server broke', async () => {
    flow();
    vi.spyOn(auth, 'completeGoogle').mockRejectedValue(new ApiError(400, 'Invalid state'));
    mount('/signin?code=c&state=wrong');
    expect((await screen.findByRole('alert')).textContent).toMatch(/Google sign-in did not finish/);
  });

  it('a return with no flow in this tab says the same', async () => {
    mount('/signin?code=c&state=s');
    expect((await screen.findByRole('alert')).textContent).toMatch(/Google sign-in did not finish/);
  });
});

describe('unverified email', () => {
  beforeEach(() => {
    status = 'authed';
  });

  it('liking explains why, and can resend the link', async () => {
    vi.mocked(api.setLike).mockRejectedValue(unverified());
    vi.mocked(api.resendVerification).mockResolvedValue({});
    const user = userEvent.setup();
    mount('/templates/t1');
    await user.click(await screen.findByRole('button', { name: /Like/ }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/liking, reporting and publishing/i);
    await user.click(screen.getByRole('button', { name: 'Send the link again' }));
    expect(api.resendVerification).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/Verification email sent/)).toBeTruthy();
  });

  it('reporting does too, and says when the address is already verified', async () => {
    vi.mocked(api.report).mockRejectedValue(unverified());
    vi.mocked(api.resendVerification).mockRejectedValue(new ApiError(400, 'x', 'ALREADY_VERIFIED'));
    const user = userEvent.setup();
    mount('/templates/t1');
    await user.click(await screen.findByRole('button', { name: 'Report' }));
    await user.click(screen.getByRole('button', { name: 'Send report' }));
    await user.click(await screen.findByRole('button', { name: 'Send the link again' }));
    expect(await screen.findByText(/already verified/i)).toBeTruthy();
  });
});
