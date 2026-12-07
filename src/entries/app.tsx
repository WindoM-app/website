import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { ROUTES, legacyPathOf } from '../routes';
import { RouteChrome } from '../components/RouteChrome';
import { NotFound } from '../pages/NotFound';
import { TemplateDetail } from '../pages/TemplateDetail';
import { TemplateDetail as TemplateDetailHe } from '../pages/he/TemplateDetail';
import { CollectionDetail } from '../pages/CollectionDetail';
import { CollectionDetail as CollectionDetailHe } from '../pages/he/CollectionDetail';
import { Creator } from '../pages/Creator';
import { Creator as CreatorHe } from '../pages/he/Creator';
import { dynamicRoute } from '../area/paths';
import '../styles/base.css';
import '../styles/pages.css';
import '../styles/hero.css';
import '../styles/docs.css';
import '../styles/stage.css';
import '../styles/motion.css';
import '../styles/written.css';
import '../styles/area.css';
import '../styles/community.css';

/**
 * One entry for the whole site, replacing thirteen.
 *
 * Every route is registered twice - at its clean path and at the `.html` path
 * someone else holds: the Chrome Web Store listing, the guide link compiled into
 * the extension, and `/index.html` from the multi-page site this replaced. A
 * visitor arriving on either lands on the same page rather than on a redirect.
 * The rule is "every file the build emits has a route", and the way it breaks is
 * one shape being derivable from the route table while another is not.
 *
 * `hydrateRoot` rather than `createRoot`: each route is prerendered to real
 * HTML, and rendering into a populated container would throw that away and
 * draw it again.
 */
const router = createBrowserRouter([
  {
    element: <RouteChrome />,
    children: [
      ...ROUTES.flatMap((route) => {
        const entries = [{ path: route.path, element: route.element }];
        /* Every route is also registered at its `.html` address, because the
           prerender writes that file for every route (see emittedPaths() in
           routes.tsx) - an unregistered one would hydrate into "Page not found"
           over a correctly served page. For the home page that address is
           `/index.html`, a real URL on the previous multi-page site. */
        entries.push({ path: legacyPathOf(route.path), element: route.element });
        return entries;
      }),
      // Dynamic: no file exists for one template, collection or creator, so GitHub Pages answers
      // with the 404 shell and these routes draw the page. See area/paths.ts.
      { path: '/templates/:id', element: <TemplateDetail /> },
      { path: '/he/templates/:id', element: <TemplateDetailHe /> },
      { path: '/collections/:id', element: <CollectionDetail /> },
      { path: '/he/collections/:id', element: <CollectionDetailHe /> },
      { path: '/u/:handle', element: <Creator /> },
      { path: '/he/u/:handle', element: <CreatorHe /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

const root = document.getElementById('root');
if (!root) throw new Error('#root is missing');

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

// A dynamic page arrives inside the prerendered 404 shell, which is not the tree this
// route renders: hydrating over it would be a mismatch, so it is drawn from scratch.
if (dynamicRoute(window.location.pathname)) {
  root.replaceChildren();
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
