import type { Locale } from '../routes';

/** An area path in the visitor's language: `/templates` or `/he/templates`. */
export function areaPath(locale: Locale, path: string): string {
  return locale === 'he' ? `/he${path}` : path;
}

/**
 * The area's dynamic paths, which are not in the route table because they are not
 * files: `/templates/<id>`, `/collections/<id>`, `/u/<handle>` and their Hebrew twins.
 * GitHub Pages answers them with the 404 shell, and the client router takes over.
 */
const DYNAMIC = /^\/(he\/)?(templates|collections|u)\/(?!index\.html$)[^/]+\/?$/;

export type DynamicKind = 'templates' | 'collections' | 'u';

export function dynamicRoute(pathname: string): { locale: Locale; kind: DynamicKind } | undefined {
  const m = DYNAMIC.exec(pathname);
  return m ? { locale: m[1] ? 'he' : 'en', kind: m[2] as DynamicKind } : undefined;
}
