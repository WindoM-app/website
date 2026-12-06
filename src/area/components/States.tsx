import type { ReactNode } from 'react';

/**
 * The three states every list in the area has besides "here is the data".
 *
 * Loading keeps the grid's footprint (so the page does not jump when results
 * land), empty says why and what to do, error says what failed and offers the
 * retry. Each is announced: loading politely, an error assertively.
 */

export function SkeletonGrid({ count = 6, label }: { count?: number; label: string }) {
  return (
    <div className="area-grid" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, n) => (
        <div key={n} className="area-card area-skeleton" aria-hidden="true">
          <div className="area-skeleton-block" />
          <div className="area-skeleton-line" />
          <div className="area-skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="area-state">
      <h2 className="area-state-title">{title}</h2>
      <p>{body}</p>
      {children}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  retryLabel,
  onRetry,
}: {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}) {
  return (
    <div className="area-state area-state-error" role="alert">
      <h2 className="area-state-title">{title}</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-secondary area-btn" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}
