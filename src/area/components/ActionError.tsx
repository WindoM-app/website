import type { Locale } from '../../routes';
import { collectionMessage } from '../collectionErrors';
import { ApiError } from '../errors';
import { VerifyNotice } from './VerifyNotice';

/** A like, report or collection change that failed. An unverified address gets the explanation and the resend. */
export function ActionError({ error, locale }: { error: unknown; locale: Locale }) {
  if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') return <VerifyNotice locale={locale} alert />;
  return (
    <p className="area-inline-error" role="alert">
      {collectionMessage(error, locale)}
    </p>
  );
}
