import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';

export const creatorPath = (locale: Locale, handle: string) => areaPath(locale, `/u/${encodeURIComponent(handle)}`);

/** A creator's name: a link only when the API gave a handle, which it does for public profiles alone. */
export function AuthorName({ name, handle, locale }: { name: string; handle?: string | null; locale: Locale }) {
  const shown = <bdi>{name || STRINGS[locale].common.anonymous}</bdi>;
  return handle ? (
    <Link className="area-author-link" to={creatorPath(locale, handle)}>
      {shown}
    </Link>
  ) : (
    shown
  );
}
