import type { Locale } from '../../routes';
import { messageFor } from '../format';
import type { PagedState } from '../hooks';
import { STRINGS } from '../strings';

/** The "Load more" button of a paged list, with the error of the last attempt. */
export function LoadMore<T>({ list, locale }: { list: PagedState<T> & { loadMore: () => void }; locale: Locale }) {
  const t = STRINGS[locale].gallery;
  return (
    <>
      {list.moreError !== null && (
        <p className="area-inline-error" role="alert">
          {messageFor(list.moreError, locale)}
        </p>
      )}
      {list.next !== null && (
        <div className="area-more">
          <button
            type="button"
            className="btn btn-secondary area-btn"
            onClick={list.loadMore}
            disabled={list.loadingMore}
            aria-busy={list.loadingMore}
          >
            {list.loadingMore ? t.loadingMore : t.loadMore}
          </button>
        </div>
      )}
    </>
  );
}
