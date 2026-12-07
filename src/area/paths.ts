import type { Locale } from '../routes';

/** An area path in the visitor's language: `/templates` or `/he/templates`. */
export function areaPath(locale: Locale, path: string): string {
  return locale === 'he' ? `/he${path}` : path;
}

/**
 * The area's dynamic paths, which are not in the route table because they are not
 * files: `/templates/<id>` and its Hebrew twin. GitHub Pages answers them with the
 * 404 shell, and the client router takes over from there.
 */
const DYNAMIC = /^\/(he\/)?templates\/(?!index\.html$)[^/]+\/?$/;

export function dynamicRoute(pathname: string): { locale: Locale } | undefined {
  const m = DYNAMIC.exec(pathname);
  return m ? { locale: m[1] ? 'he' : 'en' } : undefined;
}
