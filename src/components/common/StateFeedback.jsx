import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Memuat data rumah jahit ART...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl border border-thread bg-paper px-6 py-14 text-center"
    >
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-thread border-t-emerald-brand"
        aria-hidden="true"
      />
      <p className="mt-4 text-sm font-medium text-ink-muted">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry, onReset }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#C97A5F] bg-terracotta-soft p-6"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-deep"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-terracotta-deep">
            Terjadi kendala saat membaca data
          </h2>
          <p className="mt-1 text-sm text-ink">{message}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-terracotta px-4 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Coba Muat Ulang</span>
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
              >
                <span>Pulihkan Data Awal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-thread-strong bg-paper px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-silk text-ink-muted">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover active:bg-[#0D352C]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
