import type { ReactNode } from 'react';
import { DocsLayout } from './DocsLayout';
import { areaPath } from '../area/paths';
import type { Locale } from '../routes';

/** One language of a documentation page: its header words and its body. */
export interface DocsDoc {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  /**
   * The body's markup. Called as a function, not rendered as `<Body />`:
   * `DocsLayout` walks its children to anchor the headings and build the outline,
   * and cannot see inside a component.
   */
  Body: () => ReactNode;
}

/**
 * The route component of a documentation page, in either language. The shell, path
 * and direction are decided here, once; each language brings only its words. Both
 * are required by the type, so a page cannot exist in one language alone.
 */
export function docsPage(path: string, docs: Record<Locale, DocsDoc>) {
  return function DocsPage({ locale }: { locale: Locale }) {
    const { Body: renderBody, ...head } = docs[locale];
    // Before the shell, so a body with hooks (the guide's old-anchor redirect) runs them here.
    const body = renderBody();
    return (
      // Keyed: switching language rebuilds the shell, whose outline and scroll spy read the new headings.
      <DocsLayout key={locale} path={areaPath(locale, path)} {...head} dir={locale === 'he' ? 'rtl' : 'ltr'}>
        {body}
      </DocsLayout>
    );
  };
}
