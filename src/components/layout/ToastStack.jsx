import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';

export function ToastStack() {
  const { toasts, dismissToast } = useAtelier();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="no-print pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-5"
    >
      {toasts.map((toast) => {
        const isError = toast.tone === 'error';
        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${
              isError
                ? 'border-[#B54A28] bg-terracotta-soft text-terracotta-deep'
                : 'border-[#5E9E8D] bg-paper text-ink'
            }`}
          >
            {isError ? (
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-deep"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-brand"
                aria-hidden="true"
              />
            )}
            <p className="flex-1 text-sm font-medium leading-snug">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-silk hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
