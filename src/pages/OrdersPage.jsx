import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  MessageCircle,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { ORDER_STATUSES, getNextStatus } from '../utils/constants';
import {
  buildOrderWhatsAppUrl,
  calculatePayment,
  formatDateShort,
  formatRupiah,
  getDeadlineUrgency,
} from '../utils/formatters';
import {
  SPRING_GENTLE,
  SPRING_SHARED,
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import {
  DeadlineBadge,
  OrderSourceBadge,
  PaymentStatusBadge,
  WorkflowStatusBadge,
} from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/StateFeedback';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

function WorkflowStepper({ currentStatus }) {
  const currentIdx = ORDER_STATUSES.indexOf(currentStatus);

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Tahap ${currentIdx + 1} dari ${ORDER_STATUSES.length}: ${currentStatus}`}
    >
      {ORDER_STATUSES.map((stage, idx) => {
        const isReached = idx <= currentIdx;
        return (
          <motion.span
            key={stage}
            layout
            title={stage}
            transition={SPRING_SNAPPY}
            className={`h-1.5 flex-1 rounded-full ${
              isReached
                ? currentStatus === 'Selesai' || currentStatus === 'Diambil'
                  ? 'bg-emerald-brand'
                  : 'bg-terracotta'
                : 'bg-thread'
            }`}
          />
        );
      })}
    </div>
  );
}

export function OrdersPage({
  statusFilter,
  onStatusFilterChange,
  onNewOrder,
  onEditOrder,
  onOpenReceipt,
}) {
  const {
    orders,
    customerMap,
    advanceOrderStatus,
    markOrderPaid,
    deleteOrder,
  } = useAtelier();

  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('Semua');
  const [pendingDelete, setPendingDelete] = useState(null);

  const statusCounts = useMemo(() => {
    const counts = { Semua: orders.length };
    for (const status of ORDER_STATUSES) counts[status] = 0;
    for (const order of orders) {
      if (counts[order.status] !== undefined) counts[order.status] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders
      .filter((order) => {
        if (statusFilter !== 'Semua' && order.status !== statusFilter) {
          return false;
        }
        if (paymentFilter !== 'Semua') {
          const { isPaid } = calculatePayment(
            order.totalPrice,
            order.depositAmount
          );
          if (paymentFilter === 'Lunas' && !isPaid) return false;
          if (paymentFilter === 'Belum Lunas' && isPaid) return false;
        }
        if (!q) return true;

        const customer = customerMap.get(order.customerId);
        const haystack = [
          order.receiptNo,
          order.garmentType,
          order.notes,
          order.status,
          customer?.name,
          customer?.phone,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      })
      .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate));
  }, [orders, customerMap, statusFilter, paymentFilter, searchQuery]);

  const hasActiveFilters =
    statusFilter !== 'Semua' ||
    paymentFilter !== 'Semua' ||
    searchQuery.trim() !== '';

  const clearFilters = () => {
    onStatusFilterChange('Semua');
    setPaymentFilter('Semua');
    setSearchQuery('');
  };

  return (
    <LayoutGroup id="orders-page">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold text-terracotta-deep">
              LEVEL ADMIN &middot; BUKU ANTREAN JAHIT
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Manajemen Pesanan
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Kelola antrean jahitan dari pengukuran hingga pengambilan dan pelunasan.
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={onNewOrder}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Pesanan</span>
          </motion.button>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="space-y-4 rounded-xl border border-thread bg-paper p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <label htmlFor="order-search" className="sr-only">
                Cari pesanan berdasarkan nota, pelanggan, atau model
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                id="order-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor nota, nama pelanggan, jenis pakaian, atau catatan..."
                className="min-h-11 w-full rounded-lg border border-thread-strong bg-linen/50 pr-3 pl-10 text-sm text-ink placeholder:text-ink-soft/75"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="payment-filter" className="text-xs font-semibold text-ink-muted">
                Pembayaran:
              </label>
              <select
                id="payment-filter"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="min-h-11 rounded-lg border border-thread-strong bg-paper px-3 text-sm font-medium text-ink"
              >
                <option value="Semua">Semua</option>
                <option value="Belum Lunas">Belum Lunas</option>
                <option value="Lunas">Lunas</option>
              </select>
            </div>
          </div>

          {/* Status Filter Strip with Shared Element Active Pill */}
          <div
            role="group"
            aria-label="Filter status pengerjaan"
            className="flex flex-wrap gap-2"
          >
            {['Semua', ...ORDER_STATUSES].map((status) => {
              const isSelected = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onStatusFilterChange(status)}
                  className={`relative inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-emerald-brand text-white'
                      : 'border-thread bg-linen text-ink-muted hover:border-thread-strong hover:text-ink'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="order-status-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-emerald-brand"
                    />
                  )}
                  <span className="relative z-10">{status}</span>
                  <span
                    className={`relative z-10 rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-paper text-ink-soft'
                    }`}
                  >
                    {statusCounts[status] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results with Layout Animation + Stagger + Exit Animation */}
        {orders.length === 0 ? (
          <EmptyState
            title="Belum ada pesanan tercatat"
            description="Mulai catat pesanan jahitan pertama agar tenggat waktu dan tagihan pelanggan terpantau."
            actionLabel="Catat Pesanan Pertama"
            onAction={onNewOrder}
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            title="Tidak ada pesanan yang cocok"
            description="Coba ubah kata kunci pencarian atau pilih status pengerjaan lainnya."
            actionLabel={hasActiveFilters ? 'Reset Filter' : undefined}
            onAction={hasActiveFilters ? clearFilters : undefined}
          />
        ) : (
          <motion.div
            variants={STAGGER_CONTAINER}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredOrders.map((order) => {
                const customer = customerMap.get(order.customerId);
                const payment = calculatePayment(
                  order.totalPrice,
                  order.depositAmount
                );
                const urgency = getDeadlineUrgency(order);
                const nextStatus = getNextStatus(order.status);
                const waUrl = buildOrderWhatsAppUrl(order, customer);

                return (
                  <motion.article
                    key={order.id}
                    layout
                    variants={STAGGER_ITEM}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={SPRING_SHARED}
                    className="rounded-xl border border-thread bg-paper p-4 transition-colors hover:border-thread-strong sm:p-5"
                  >
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-center">
                      {/* Column 1: Order & Customer Identity */}
                      <div className="min-w-0 xl:col-span-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-ink-soft">
                            {order.receiptNo}
                          </span>
                          <span className="rounded bg-silk px-2 py-0.5 text-xs font-semibold text-ink">
                            {order.garmentType}
                          </span>
                          <DeadlineBadge urgency={urgency} />
                          <OrderSourceBadge source={order.source} />
                        </div>
                        <h2 className="mt-1.5 text-base font-semibold text-ink">
                          {customer?.name || 'Pelanggan dihapus'}
                        </h2>
                        {order.notes && (
                          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                            {order.notes}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-ink-soft">
                          Masuk: {formatDateShort(order.entryDate)} &middot; Tenggat:{' '}
                          <strong className="text-ink">
                            {formatDateShort(order.deadlineDate)}
                          </strong>
                        </p>
                      </div>

                      {/* Column 2: Workflow Stage & Quick Advance Morph */}
                      <div className="space-y-2.5 xl:col-span-3">
                        <div className="flex items-center justify-between gap-2">
                          <WorkflowStatusBadge status={order.status} />
                          <span className="text-xs text-ink-soft">
                            Tahap {ORDER_STATUSES.indexOf(order.status) + 1}/5
                          </span>
                        </div>
                        <WorkflowStepper currentStatus={order.status} />
                        {nextStatus && (
                          <motion.button
                            layout
                            whileTap={{ scale: 0.97 }}
                            transition={SPRING_SNAPPY}
                            type="button"
                            onClick={() => advanceOrderStatus(order.id)}
                            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover"
                          >
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={nextStatus}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.16 }}
                                className="inline-flex items-center gap-1.5"
                              >
                                <span>Lanjut Tahap: {nextStatus}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </motion.span>
                            </AnimatePresence>
                          </motion.button>
                        )}
                      </div>

                      {/* Column 3: Financial Breakdown & Morphing Lunasi Button */}
                      <div className="rounded-lg border border-thread bg-linen/75 p-3 xl:col-span-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-ink-muted">
                            Total Biaya
                          </span>
                          <PaymentStatusBadge isPaid={payment.isPaid} />
                        </div>
                        <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
                          {formatRupiah(payment.total)}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-xs text-ink-muted">
                          <span>DP: {formatRupiah(payment.paid)}</span>
                          <span
                            className={
                              payment.remaining > 0
                                ? 'font-mono font-semibold text-terracotta-deep tabular-nums'
                                : 'font-mono text-emerald-deep tabular-nums'
                            }
                          >
                            Sisa: {formatRupiah(payment.remaining)}
                          </span>
                        </div>

                        <div className="mt-2.5">
                          <AnimatePresence mode="wait">
                            {!payment.isPaid ? (
                              <motion.button
                                key="btn-lunasi"
                                layout
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.94 }}
                                whileTap={{ scale: 0.97 }}
                                transition={SPRING_GENTLE}
                                type="button"
                                onClick={() => markOrderPaid(order.id)}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#5E9E8D] bg-paper px-3 text-xs font-semibold text-emerald-deep transition-colors hover:bg-emerald-soft"
                              >
                                <Banknote className="h-4 w-4" aria-hidden="true" />
                                <span>Lunasi Pembayaran</span>
                              </motion.button>
                            ) : (
                              <motion.div
                                key="stamp-lunas"
                                layout
                                initial={{ opacity: 0, scale: 0.92 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={SPRING_GENTLE}
                                className="vintage-stamp flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-emerald-soft/75 px-3 text-xs font-semibold text-emerald-deep"
                              >
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>TERBAYAR LUNAS</span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Column 4: Receipt, WA, Edit, Delete */}
                      <div className="flex flex-wrap items-center gap-2 xl:col-span-2 xl:justify-end">
                        <button
                          type="button"
                          onClick={() => onOpenReceipt(order)}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-thread-strong bg-paper px-3 text-xs font-semibold text-ink transition-colors hover:bg-silk xl:w-full xl:flex-none"
                        >
                          <Receipt className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                          <span>Lihat Nota</span>
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#5E9E8D] bg-emerald-soft px-3 text-xs font-semibold text-emerald-deep transition-colors hover:bg-[#D5E6DF] xl:w-full xl:flex-none"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Kirim WA</span>
                        </a>
                        <div className="flex items-center gap-1.5 xl:w-full xl:justify-end">
                          <button
                            type="button"
                            onClick={() => onEditOrder(order)}
                            aria-label={`Edit pesanan ${order.receiptNo}`}
                            title="Edit Pesanan"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-ink-muted transition-colors hover:bg-silk hover:text-ink"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(order)}
                            aria-label={`Hapus pesanan ${order.receiptNo}`}
                            title="Hapus Pesanan"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-terracotta-deep transition-colors hover:border-[#C97A5F] hover:bg-terracotta-soft"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        <ConfirmDialog
          open={Boolean(pendingDelete)}
          title="Hapus Pesanan?"
          message={
            pendingDelete
              ? `Pesanan ${pendingDelete.receiptNo} (${pendingDelete.garmentType}) akan dihapus permanen dari daftar pesanan.`
              : ''
          }
          confirmLabel="Ya, Hapus Pesanan"
          onCancel={() => setPendingDelete(null)}
          onConfirm={async () => {
            if (pendingDelete) {
              await deleteOrder(pendingDelete.id);
            }
            setPendingDelete(null);
          }}
        />
      </div>
    </LayoutGroup>
  );
}
