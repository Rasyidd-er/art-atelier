import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  Pencil,
  Scissors,
  MessageCircle,
  X,
} from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';
import { SPRING_SHARED, SPRING_SNAPPY } from '../../utils/motion';

export function ShowcaseDetailModal({
  item,
  onClose,
  mode = 'customer',
  onOrderThis,
  onEditThis,
}) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;

    const frame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="showcase-detail-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-4"
          role="presentation"
        >
          <motion.article
            layoutId={`showcase-card-${item.id}`}
            transition={SPRING_SHARED}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`showcase-dialog-title-${item.id}`}
            className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-thread bg-paper shadow-2xl sm:rounded-xl"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-silk sm:aspect-[16/10]">
              <motion.img
                layoutId={`showcase-image-${item.id}`}
                transition={SPRING_SHARED}
                src={item.imageUrl}
                alt={item.title}
                width={800}
                height={600}
                className="h-full w-full object-cover"
              />
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Tutup detail karya"
                className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-thread bg-paper/95 text-ink shadow-md transition-colors hover:bg-silk"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
                <span className="rounded-md border border-thread bg-paper/95 px-2.5 py-1 text-xs font-semibold text-ink">
                  {item.category}
                </span>
                {item.featured && (
                  <span className="vintage-stamp rounded-md bg-ochre-soft/95 px-2.5 py-1 text-xs font-semibold text-ochre-deep">
                    Karya Pilihan
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <motion.h2
                layoutId={`showcase-title-${item.id}`}
                transition={SPRING_SHARED}
                id={`showcase-dialog-title-${item.id}`}
                className="font-display text-2xl font-semibold text-ink"
              >
                {item.title}
              </motion.h2>

              <p className="mt-1 text-xs font-medium text-ink-soft">
                Dijahit oleh {item.tailorName}
              </p>

              <div className="stitch-rule my-4" aria-hidden="true" />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-thread bg-linen/80 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                    <Scissors className="h-3.5 w-3.5 text-emerald-brand" aria-hidden="true" />
                    Bahan &amp; Konstruksi
                  </span>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {item.fabric || 'Disesuaikan dengan kain pilihan pelanggan'}
                  </p>
                </div>

                <div className="rounded-lg border border-thread bg-linen/80 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                    <CalendarClock className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                    Estimasi Pengerjaan &amp; Jasa
                  </span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    Sekitar {item.estimatedDays} hari kerja &middot;{' '}
                    <span className="font-mono text-emerald-deep tabular-nums">
                      Mulai {formatRupiah(item.startingPrice)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-thread bg-silk/55 p-4">
                <p className="text-xs font-semibold text-ink-muted">
                  Catatan Detail Penjahit
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {item.tailorNotes ||
                    'Jahitan custom mengikuti bentuk postur dan kenyamanan gerak pelanggan.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-thread bg-linen/80 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
              >
                Tutup
              </button>

              {mode === 'customer' && onOrderThis && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  type="button"
                  onClick={() => {
                    onOrderThis(item);
                    onClose();
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Pesan Model Ini</span>
                </motion.button>
              )}

              {mode === 'tailor' && onEditThis && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  type="button"
                  onClick={() => {
                    onEditThis(item);
                    onClose();
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Karya Ini</span>
                </motion.button>
              )}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
