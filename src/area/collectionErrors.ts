import type { Locale } from '../routes';
import { CREATOR_STRINGS } from './creatorStrings';
import { ApiError } from './errors';
import { messageFor } from './format';

/** A 404 from a list or a create means the backend does not have the feature yet. */
export const notDeployed = (err: unknown): boolean => err instanceof ApiError && err.status === 404;

/** A sentence for a failed collection call: its own codes first, then the general ones. */
export function collectionMessage(err: unknown, locale: Locale): string {
  const code = err instanceof ApiError ? err.code : undefined;
  return (code && CREATOR_STRINGS[locale].mine.errors[code]) || messageFor(err, locale);
}
