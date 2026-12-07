import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { CREATOR_STRINGS } from '../creatorStrings';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { CollectionSummary } from '../types';
import { AuthorName } from './AuthorName';

export const collectionPath = (locale: Locale, id: string) =>
  areaPath(locale, `/collections/${encodeURIComponent(id)}`);

/** One collection in a list: the name's link covers the card, the owner's link sits above it. */
export function CollectionCard({ collection: c, locale }: { collection: CollectionSummary; locale: Locale }) {
  return (
    <li className="hub-collection">
      <h3>
        <Link className="area-card-link hub-collection-link" to={collectionPath(locale, c.id)}>
          <bdi>{c.name}</bdi>
        </Link>
      </h3>
      {c.description && <p dir="auto">{c.description}</p>}
      <p className="hub-collection-meta">
        <span>
          {STRINGS[locale].common.by} <AuthorName name={c.owner.name} handle={c.owner.handle} locale={locale} />
        </span>
        <span>{CREATOR_STRINGS[locale].collections.count(c.itemsCount)}</span>
      </p>
    </li>
  );
}
