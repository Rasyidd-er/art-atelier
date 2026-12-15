import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Ruler,
  Scissors,
  Trash2,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import {
  MEASUREMENT_FIELDS,
  SHOWCASE_CATEGORIES,
  getNextStatus,
} from '../utils/constants';
import {
  formatDateShort,
  formatRupiah,
  getDeadlineUrgency,
} from '../utils/formatters';
import {
  SPRING_SHARED,
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import { RollingNumber } from '../components/common/RollingNumber';
import {
  DeadlineBadge,
  OrderSourceBadge,
  WorkflowStatusBadge,
} from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/StateFeedback';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ShowcaseDetailModal } from '../components/showcase/ShowcaseDetailModal';
import { ShowcaseFormModal } from '../components/showcase/ShowcaseFormModal';

export function TailorStudioPage() {
  const {
    showcaseItems,
    orders,
    customerMap,
    addShowcaseItem,
    updateShowcaseItem,
    toggleShowcasePublished,
    deleteShowcaseItem,
    advanceOrderStatus,
  } = useAtelier();

  const [activeTab, setActiveTab] = useState('gallery');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [inspectingItem, setInspectingItem] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const publishedCount = useMemo(
    () => showcaseItems.filter((item) => item.published !== false).length,
    [showcaseItems]
  );

  const featuredCount = useMemo(
    () => showcaseItems.filter((item) => item.featured).length,
    [showcaseItems]
  );

  const filteredShowcase = useMemo(() => {
    if (categoryFilter === 'Semua') return showcaseItems;
    return showcaseItems.filter((item) => item.category === categoryFilter);
  }, [showcaseItems, categoryFilter]);

  const workbenchOrders = useMemo(() => {
    return orders
      .filter((order) => order.status !== 'Diambil')
      .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));
  }, [orders]);

  const openNewShowcase = () => {
    setEditingItem(null);
    setFormModalOpen(true);
  };

  const openEditShowcase = (item) => {
    setEditingItem(item);
    setFormModalOpen(true);
  };

  const handleShowcaseSubmit = async (payload) => {
    if (editingItem) {
      await updateShowcaseItem(editingItem.id, payload);
    } else {
      await addShowcaseItem(payload);
    }
  };

  return (
    <LayoutGroup id="tailor-studio">
      <div className="space-y-6 sm:space-y-8">
        {/* Studio Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-terracotta-deep">
              LEVEL PENJAHIT &middot; STUDIO KARYA &amp; MEJA JAHIT
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Studio Karya Penjahit
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Pamerkan hasil jahitan terbaik ke etalase pelanggan dan pantau antrean
              meja kerja beserta catatan ukuran badan.
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={openNewShowcase}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Karya / Desain</span>
          </motion.button>
        </div>

        {/* Tailor Metrics with Rolling Numbers */}
        <section
          aria-label="Ringkasan studio penjahit"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="rounded-xl border border-thread bg-paper p-5">
            <span className="text-xs font-semibold text-ink-muted">
              Total Koleksi Karya
            </span>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">
              <RollingNumber value={showcaseItems.length} />
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              <RollingNumber value={publishedCount} className="font-mono font-semibold" />{' '}
              tampil di etalase pelanggan
            </p>
          </div>

          <div className="rounded-xl border border-thread bg-paper p-5">
            <span className="text-xs font-semibold text-ink-muted">
              Karya Pilihan Unggulan
            </span>
            <p className="mt-2 font-display text-3xl font-semibold text-terracotta-deep">
              <RollingNumber value={featuredCount} />
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Disorot di halaman depan pelanggan
            </p>
          </div>

          <div className="rounded-xl border border-[#5E9E8D] bg-emerald-soft/65 p-5">
            <span className="text-xs font-semibold text-emerald-deep">
              Antrean Meja Jahit
            </span>
            <p className="mt-2 font-display text-3xl font-semibold text-emerald-deep">
              <RollingNumber value={workbenchOrders.length} />
            </p>
            <p className="mt-1 text-xs text-emerald-deep">
              Pesanan aktif belum diambil
            </p>
          </div>
        </section>

        {/* Sub-view Switcher with Shared Element */}
        <div
          role="tablist"
          aria-label="Mode kerja penjahit"
          className="inline-flex rounded-xl border border-thread bg-paper p-1.5"
        >
          {[
            { id: 'gallery', label: 'Galeri Karya & Desain', icon: BookOpen },
            { id: 'workbench', label: 'Meja Kerja & Ukuran', icon: Scissors },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                  isSelected ? 'text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="tailor-subtab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-emerald-brand"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'gallery' ? (
            <motion.div
              key="tailor-gallery-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SHARED}
              className="space-y-5"
            >
              {/* Category Pills */}
              <div className="flex flex-wrap gap-2">
                {SHOWCASE_CATEGORIES.map((category) => {
                  const isSelected = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setCategoryFilter(category)}
                      className={`min-h-11 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-emerald-brand bg-emerald-brand text-white'
                          : 'border-thread bg-paper text-ink-muted hover:border-thread-strong hover:text-ink'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {filteredShowcase.length === 0 ? (
                <EmptyState
                  title="Belum ada karya di kategori ini"
                  description="Tambahkan foto hasil jahitan atau sketsa desain baru untuk dipajang di etalase pelanggan."
                  actionLabel="Tambah Karya Pertama"
                  onAction={openNewShowcase}
                />
              ) : (
                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredShowcase.map((item) => (
                      <motion.article
                        key={item.id}
                        layout
                        layoutId={`showcase-card-${item.id}`}
                        variants={STAGGER_ITEM}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={SPRING_SHARED}
                        className={`flex flex-col overflow-hidden rounded-xl border bg-paper transition-colors ${
                          item.published === false
                            ? 'border-dashed border-thread-strong opacity-85'
                            : 'border-thread hover:border-thread-strong'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setInspectingItem(item)}
                          aria-label={`Lihat detail karya ${item.title}`}
                          className="group relative aspect-[4/3] w-full overflow-hidden bg-silk text-left"
                        >
                          <motion.img
                            layoutId={`showcase-image-${item.id}`}
                            transition={SPRING_SHARED}
                            src={item.imageUrl}
                            alt={item.title}
                            width={800}
                            height={600}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                            <span className="rounded-md border border-thread bg-paper/95 px-2.5 py-1 text-xs font-semibold text-ink">
                              {item.category}
                            </span>
                            {item.published === false && (
                              <span className="rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white">
                                Tersembunyi
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="flex flex-1 flex-col p-4">
                          <motion.h2
                            layoutId={`showcase-title-${item.id}`}
                            transition={SPRING_SHARED}
                            className="font-display text-lg font-semibold text-ink"
                          >
                            {item.title}
                          </motion.h2>
                          <p className="mt-1 text-xs text-ink-soft">
                            {item.fabric || 'Bahan fleksibel'} &middot; ~
                            {item.estimatedDays} hari
                          </p>
                          <p className="mt-1.5 font-mono text-sm font-semibold text-emerald-deep tabular-nums">
                            Mulai {formatRupiah(item.startingPrice)}
                          </p>

                          <div className="mt-4 flex items-center gap-2 border-t border-thread pt-3">
                            <button
                              type="button"
                              onClick={() => toggleShowcasePublished(item.id)}
                              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-thread-strong bg-linen px-3 text-xs font-semibold text-ink transition-colors hover:bg-silk"
                            >
                              {item.published === false ? (
                                <>
                                  <Eye className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
                                  <span>Tampilkan</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                                  <span>Sembunyikan</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditShowcase(item)}
                              aria-label={`Edit karya ${item.title}`}
                              title="Edit karya"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-ink-muted transition-colors hover:bg-silk hover:text-ink"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              aria-label={`Hapus karya ${item.title}`}
                              title="Hapus karya"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-terracotta-deep transition-colors hover:border-[#C97A5F] hover:bg-terracotta-soft"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="tailor-workbench-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SHARED}
              className="space-y-4"
            >
              {workbenchOrders.length === 0 ? (
                <EmptyState
                  title="Meja kerja jahit sedang kosong"
                  description="Semua pesanan aktif sudah selesai diambil oleh pelanggan."
                />
              ) : (
                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  <AnimatePresence mode="popLayout">
                    {workbenchOrders.map((order) => {
                      const customer = customerMap.get(order.customerId);
                      const urgency = getDeadlineUrgency(order);
                      const nextStatus = getNextStatus(order.status);

                      return (
                        <motion.article
                          key={order.id}
                          layout
                          variants={STAGGER_ITEM}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          transition={SPRING_SHARED}
                          className="rounded-xl border border-thread bg-paper p-5"
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-ink-soft">
                                  {order.receiptNo}
                                </span>
                                <WorkflowStatusBadge status={order.status} />
                                <DeadlineBadge urgency={urgency} />
                                <OrderSourceBadge source={order.source} />
                              </div>

                              <h2 className="font-display text-xl font-semibold text-ink">
                                {order.garmentType} &middot;{' '}
                                {customer?.name || 'Pelanggan dihapus'}
                              </h2>

                              <p className="text-sm leading-relaxed text-ink-muted">
                                {order.notes || 'Tidak ada catatan model tambahan.'}
                              </p>

                              <p className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Target selesai:{' '}
                                <strong className="text-ink">
                                  {formatDateShort(order.deadlineDate)}
                                </strong>
                              </p>
                            </div>

                            {nextStatus && (
                              <motion.button
                                whileTap={{ scale: 0.97 }}
                                transition={SPRING_SNAPPY}
                                type="button"
                                onClick={() => advanceOrderStatus(order.id)}
                                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                              >
                                <span>Lanjut ke {nextStatus}</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </motion.button>
                            )}
                          </div>

                          {/* Tailor Quick Measurement Strip */}
                          {customer && (
                            <div className="mt-4 rounded-xl border border-thread bg-linen/80 p-3.5">
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                                <Ruler className="h-3.5 w-3.5 text-emerald-brand" aria-hidden="true" />
                                Ukuran Badan {customer.name} (cm)
                              </span>
                              <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
                                {MEASUREMENT_FIELDS.map((field) => (
                                  <div
                                    key={field.key}
                                    className="rounded-lg border border-thread bg-paper px-2 py-1.5 text-center"
                                  >
                                    <span className="block text-[10px] font-semibold text-ink-soft">
                                      {field.code}
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                                      {customer.measurements?.[field.key] || '-'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {customer.measurements?.notes && (
                                <p className="mt-2 text-xs text-ink-muted">
                                  <strong className="text-ink">Postur:</strong>{' '}
                                  {customer.measurements.notes}
                                </p>
                              )}
                            </div>
                          )}
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <ShowcaseDetailModal
          item={inspectingItem}
          onClose={() => setInspectingItem(null)}
          mode="tailor"
          onEditThis={openEditShowcase}
        />

        <ShowcaseFormModal
          open={formModalOpen}
          onClose={() => {
            setFormModalOpen(false);
            setEditingItem(null);
          }}
          onSubmit={handleShowcaseSubmit}
          editingItem={editingItem}
        />

        <ConfirmDialog
          open={Boolean(pendingDelete)}
          title="Hapus Karya dari Galeri?"
          message={
            pendingDelete
              ? `Karya "${pendingDelete.title}" akan dihapus dari katalog penjahit dan etalase pelanggan.`
              : ''
          }
          confirmLabel="Ya, Hapus Karya"
          onCancel={() => setPendingDelete(null)}
          onConfirm={async () => {
            if (pendingDelete) {
              await deleteShowcaseItem(pendingDelete.id);
            }
            setPendingDelete(null);
          }}
        />
      </div>
    </LayoutGroup>
  );
}
