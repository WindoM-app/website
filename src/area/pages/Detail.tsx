import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import type { Locale } from '../../routes';
import { SITE } from '../../lib/site';
import { api } from '../api';
import { ApiError } from '../errors';
import { AreaLayout } from '../components/AreaLayout';
import { ErrorState } from '../components/States';
import { HeartIcon } from '../components/TemplateCard';
import { TemplatePreview } from '../components/TemplatePreview';
import { VerifyNotice } from '../components/VerifyNotice';
import { formatCount, formatDate, messageFor } from '../format';
import { useBootstrappedAuth, useCopy } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { ReportReason, TemplateData, TemplateDetail } from '../types';

type Load =
  | { status: 'loading' }
  | { status: 'ready'; template: TemplateDetail }
  | { status: 'missing' }
  | { status: 'error'; error: unknown };

const REASONS: ReportReason[] = ['spam', 'offensive', 'broken', 'other'];

/** `/templates/:id`: the large preview, what the template does, and the ways to take it into WindoM. */
export function Detail({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const { id = '' } = useParams();
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setLoad({ status: 'loading' });
    api.getTemplate(id, ctl.signal).then(
      (template) => setLoad({ status: 'ready', template }),
      (error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setLoad(error instanceof ApiError && error.status === 404 ? { status: 'missing' } : { status: 'error', error });
      },
    );
    return () => ctl.abort();
  }, [id, attempt]);

  const template = load.status === 'ready' ? load.template : null;

  useEffect(() => {
    if (template) document.title = `${template.name} - WindoM`;
  }, [template]);

  const heading =
    load.status === 'ready' ? (
      <bdi>{load.template.name}</bdi>
    ) : load.status === 'missing' ? (
      t.detail.notFoundTitle
    ) : load.status === 'error' ? (
      t.detail.errorTitle
    ) : (
      t.common.loading
    );

  return (
    <AreaLayout locale={locale} path={areaPath(locale, `/templates/${encodeURIComponent(id)}`)} title={heading}>
      <p className="area-back">
        <Link to={areaPath(locale, '/templates')}>
          <span aria-hidden="true">{locale === 'he' ? '→' : '←'}</span> {t.detail.back}
        </Link>
      </p>

      {load.status === 'loading' && (
        <div className="area-detail" role="status" aria-busy="true">
          <span className="sr-only">{t.common.loading}</span>
          <div className="area-skeleton-block area-detail-preview-skeleton" />
          <div>
            <div className="area-skeleton-line" />
            <div className="area-skeleton-line short" />
          </div>
        </div>
      )}

      {load.status === 'missing' && <p className="lede">{t.detail.notFoundBody}</p>}

      {load.status === 'error' && (
        <ErrorState
          title={t.detail.errorTitle}
          message={messageFor(load.error, locale)}
          retryLabel={t.common.retry}
          onRetry={() => setAttempt((n) => n + 1)}
        />
      )}

      {template && <DetailBody template={template} locale={locale} />}
    </AreaLayout>
  );
}

function DetailBody({ template, locale }: { template: TemplateDetail; locale: Locale }) {
  const t = STRINGS[locale];
  const author = template.author.name || t.common.anonymous;
  const off = template.off ?? [];
  const here = areaPath(locale, `/templates/${encodeURIComponent(template.id)}`);
  const link = `${SITE.origin}${here}`;

  return (
    <div className="area-detail">
      <div className="area-detail-preview">
        <TemplatePreview tiles={template.preview} locale={locale} className="area-preview-large" />
      </div>

      <div className="area-detail-info">
        <p className="area-detail-meta">
          {t.detail.by} <bdi>{author}</bdi>
          <span aria-hidden="true"> · </span>
          <span>
            {t.detail.shared} {formatDate(template.createdAt, locale)}
          </span>
          <span aria-hidden="true"> · </span>
          <span>{t.detail.tiles(new Set(template.preview.map((p) => p.i)).size)}</span>
        </p>

        {template.description && (
          <p className="area-description">
            <bdi>{template.description}</bdi>
          </p>
        )}

        {template.minApp && <p className="area-note">{t.detail.requires(template.minApp)}</p>}

        {template.tags.length > 0 && (
          <ul className="area-tags area-tags-links" aria-label={t.detail.tags}>
            {template.tags.map((tag) => (
              <li key={tag}>
                <Link className="area-tag" to={`${areaPath(locale, '/templates')}?tag=${encodeURIComponent(tag)}`}>
                  <bdi>{tag}</bdi>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <section aria-labelledby="turns-off">
          <h2 id="turns-off" className="area-h2">
            {t.detail.turnsOff}
          </h2>
          {off.length > 0 ? (
            <>
              <p className="area-note">{t.detail.turnsOffNote}</p>
              <ul className="area-tags">
                {off.map((w) => (
                  <li key={w} className="area-tag">
                    {t.widgets[w] ?? t.widgetUnknown}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="area-note">{t.detail.turnsOffNone}</p>
          )}
        </section>

        <div className="area-actions">
          <LikeButton template={template} locale={locale} />
          <ShareLink link={link} locale={locale} />
        </div>
      </div>

      <div className="area-detail-wide">
        <ApplyPanel id={template.id} locale={locale} />
        <div className="area-more-actions">
          <JsonView id={template.id} locale={locale} />
          <ReportForm id={template.id} locale={locale} />
        </div>
      </div>
    </div>
  );
}

function ShareLink({ link, locale }: { link: string; locale: Locale }) {
  const t = STRINGS[locale];
  const { copied, copy } = useCopy();
  return (
    <>
      <button type="button" className="btn btn-secondary area-btn" onClick={() => void copy(link)}>
        {copied ? t.common.copied : t.detail.copyLink}
      </button>
      <span className="sr-only" role="status">
        {copied ? t.common.copied : ''}
      </span>
    </>
  );
}

function LikeButton({ template, locale }: { template: TemplateDetail; locale: Locale }) {
  const t = STRINGS[locale];
  const status = useBootstrappedAuth();
  const location = useLocation();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(template.likes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  // Whether this visitor already likes it: the API has no per-template flag, so read their likes.
  useEffect(() => {
    if (status !== 'authed') return;
    let alive = true;
    (async () => {
      let cursor: string | null = null;
      for (let page = 0; page < 6; page += 1) {
        const res = await api.myLikes(cursor, 50);
        if (res.items.some((i) => i.id === template.id)) {
          if (alive) setLiked(true);
          return;
        }
        if (!res.nextCursor) return;
        cursor = res.nextCursor;
      }
    })().catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [status, template.id]);

  // Not yet known: neither "sign in" nor a working button, so a signed-in visitor sees no flash.
  if (status === 'unknown') {
    return (
      <button type="button" className="btn btn-secondary area-btn area-like" disabled>
        <HeartIcon /> {t.detail.like}
        <span className="num"> · {formatCount(likes, locale)}</span>
      </button>
    );
  }

  if (status !== 'authed') {
    const next = encodeURIComponent(location.pathname);
    return (
      <Link className="btn btn-secondary area-btn area-like" to={`${areaPath(locale, '/signin')}?next=${next}`}>
        <HeartIcon /> {t.detail.likeSignIn}
        <span className="num"> · {formatCount(likes, locale)}</span>
      </Link>
    );
  }

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.setLike(template.id, !liked);
      setLiked(res.liked);
      setLikes(res.likes);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={`btn btn-secondary area-btn area-like${liked ? ' is-liked' : ''}`}
        aria-pressed={liked}
        disabled={busy}
        onClick={() => void toggle()}
      >
        <HeartIcon filled={liked} /> {liked ? t.detail.liked : t.detail.like}
        <span className="num"> · {formatCount(likes, locale)}</span>
      </button>
      {error !== null && <ActionError error={error} locale={locale} />}
    </>
  );
}

/** A like or report that failed. An unverified address gets the explanation and the resend. */
function ActionError({ error, locale }: { error: unknown; locale: Locale }) {
  if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') return <VerifyNotice locale={locale} alert />;
  return (
    <p className="area-inline-error" role="alert">
      {messageFor(error, locale)}
    </p>
  );
}

function ApplyPanel({ id, locale }: { id: string; locale: Locale }) {
  const t = STRINGS[locale];
  const { copied, copy } = useCopy();
  return (
    <section className="area-apply" aria-labelledby="apply-title">
      <h2 id="apply-title" className="area-h2">
        {t.detail.applyTitle}
      </h2>
      <p className="area-note">{t.detail.applyLead}</p>
      <ol className="area-steps">
        <li>{t.detail.applyStep1}</li>
        <li>{t.detail.applyStep2}</li>
        <li>{t.detail.applyStep3}</li>
      </ol>
      <div className="area-copy-row">
        <input
          className="area-id"
          readOnly
          dir="ltr"
          value={id}
          aria-label={t.detail.copyId}
          onFocus={(e) => e.currentTarget.select()}
        />
        <button type="button" className="btn btn-primary area-btn" onClick={() => void copy(id)}>
          {copied ? t.common.copied : t.detail.copyId}
        </button>
        <span className="sr-only" role="status">
          {copied ? t.common.copied : ''}
        </span>
      </div>
    </section>
  );
}

function JsonView({ id, locale }: { id: string; locale: Locale }) {
  const t = STRINGS[locale];
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<TemplateData | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!open || data) return;
    const ctl = new AbortController();
    api.getTemplateData(id, ctl.signal).then(setData, (err: unknown) => {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setError(err);
    });
    return () => ctl.abort();
  }, [open, data, id]);

  return (
    <div className="area-disclosure">
      <button
        type="button"
        className="btn btn-secondary area-btn"
        aria-expanded={open}
        aria-controls="template-json"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? t.detail.hideJson : t.detail.viewJson}
      </button>
      {open && (
        <div id="template-json" className="area-panel">
          <p className="area-note">{t.detail.jsonLead}</p>
          {error !== null ? (
            <p className="area-inline-error" role="alert">
              {messageFor(error, locale)}
            </p>
          ) : data ? (
            // Text only: React escapes it, and it is JSON the visitor asked to read.
            <pre className="area-json" dir="ltr" tabIndex={0}>
              {JSON.stringify(data, null, 2)}
            </pre>
          ) : (
            <p role="status">{t.detail.jsonLoading}</p>
          )}
        </div>
      )}
    </div>
  );
}

function ReportForm({ id, locale }: { id: string; locale: Locale }) {
  const t = STRINGS[locale];
  const status = useBootstrappedAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('spam');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'sent' | 'already' | null>(null);
  const [error, setError] = useState<unknown>(null);

  if (status === 'unknown') {
    return (
      <button type="button" className="btn btn-secondary area-btn" disabled>
        {t.detail.report}
      </button>
    );
  }

  if (status !== 'authed') {
    return (
      <Link
        className="btn btn-secondary area-btn"
        to={`${areaPath(locale, '/signin')}?next=${encodeURIComponent(location.pathname)}`}
      >
        {t.detail.reportSignIn}
      </Link>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.report(id, reason);
      setResult(res?.alreadyReported ? 'already' : 'sent');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="area-disclosure">
      <button
        type="button"
        className="btn btn-secondary area-btn"
        aria-expanded={open}
        aria-controls="report-form"
        onClick={() => setOpen((v) => !v)}
      >
        {t.detail.report}
      </button>
      {open && (
        <form id="report-form" className="area-panel" onSubmit={(e) => void submit(e)}>
          <h2 className="area-h2">{t.detail.reportTitle}</h2>
          {result ? (
            <p role="status">{result === 'sent' ? t.detail.reportThanks : t.detail.reportAlready}</p>
          ) : (
            <>
              <label className="area-field">
                <span>{t.detail.reportReason}</span>
                <select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
                  {REASONS.map((r) => (
                    <option key={r} value={r}>
                      {t.detail.reasons[r]}
                    </option>
                  ))}
                </select>
              </label>
              {error !== null && <ActionError error={error} locale={locale} />}
              <button type="submit" className="btn btn-primary area-btn" disabled={busy}>
                {t.detail.reportSend}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
