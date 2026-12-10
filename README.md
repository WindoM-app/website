# windom.app

The site for [WindoM](https://github.com/WindoM-app/windom): landing page, guide, local-setup docs, and the legal pages. English and Hebrew. React + Vite, prerendered to static HTML and deployed to GitHub Pages.

The extension and backend live in [`WindoM-app/windom`](https://github.com/WindoM-app/windom). This repo reads exactly two files from it at build time: `CHANGELOG.md` (the release feed) and `web/manifest.json` (the extension version).

## Develop

```bash
npm ci
bash scripts/fetch-product.sh   # clones the product repo into ./product (REF=<tag> to pin)
npm run dev
```

`PRODUCT_DIR` overrides where the product checkout is read from.

| Command | What it does |
|---|---|
| `npm run lint` / `format:check` / `typecheck` | Static checks |
| `npm test` | Unit tests: `node --test` for `*.test.ts`, then Vitest (jsdom, Testing Library) for `*.spec.ts(x)` |
| `npm run build` | Typecheck, build, prerender every route, sitemap |
| `bash scripts/verify-dist.sh` | Every public URL still exists |
| `npm run audit:overflow` | No horizontal overflow at any scroll position (needs Playwright Chromium) |

## Two languages, one component

Each route has one component taking `locale`. The landing page reads every word from `src/pages/home/strings.ts`; documentation pages are built by `docsPage()` (`src/components/DocsPage.tsx`) from an English body in `src/pages/` and a Hebrew one in `src/pages/he/`. `src/pages/parity.spec.tsx` fails when the two outlines drift.

## Community area (`src/area/`)

`/templates` (open gallery), `/templates/:id`, `/signin` and `/account`, English and Hebrew. These are client-rendered against the WindoM API: the build prerenders only the shell, title and meta (sign-in and account are `noindex` and not in the sitemap), and `/templates/:id` is drawn by the router from the 404 shell, since no file exists per template.

- **API host**: `https://api.windom.app` (same-site with windom.app, so the HttpOnly refresh cookie is first-party). Until its DNS and certificate exist, build with `VITE_API_URL=https://windom-api.fly.dev`; the cookie is then cross-site and may be blocked, so signed-in visitors sign in again each visit. Browsing needs no account. `src/lib/site.ts` holds both and builds the page's CSP `connect-src` from them.
- **Tokens**: the access token lives in memory only; the single-flight silent refresh is `src/area/auth.ts`. The only thing stored is a boolean "has signed in here" hint, so anonymous visitors never call the API for a session.
- **Tests**: `src/area/*.spec.ts(x)`.

## Deploy

Merging to `main` does **not** deploy. Publishing is a tag: after looking at the merged `main`, run `git tag vX.Y.Z && git push origin vX.Y.Z` and the Deploy workflow ships that tag. It also redeploys the newest tag nightly and whenever the product repo cuts a release (it starts the deploy with `workflow_dispatch`), so a new release reaches the feed.

## Things that must be edited by hand

When the product changes, mirror it here: env vars (`src/lib/env-reference.ts` and the Local Setup pages), features (`src/data/features.ts` and the Hebrew list in `src/pages/home/strings.ts`), and the glass styles/time helpers noted in their file headers.

MIT licensed. See [CONTRIBUTING](https://github.com/WindoM-app/windom/blob/main/CONTRIBUTING.md) and the org [security policy](https://github.com/WindoM-app/.github/blob/main/SECURITY.md).
