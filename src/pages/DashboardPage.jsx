import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Receipt,
  Scissors,
  Wallet,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import {
  ATELIER_INFO,
  ORDER_STATUSES,
  STATUS_META,
  getNextStatus,
} from '../utils/constants';
import {
  buildOrderWhatsAppUrl,
  calculatePayment,
  formatDateLong,
  formatDateShort,
  formatRupiah,
  getDeadlineUrgency,
  toISODate,
} from '../utils/formatters';
import {
  SPRING_GENTLE,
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
import { RollingNumber } from '../components/common/RollingNumber';

export function DashboardPage({
  onNavigateOrders,
  onNewOrder,
  onOpenReceipt,
}) {
  const {
    orders,
    customerMap,
    advanceOrderStatus,
    handleExportJSON,
    handleExportCSV,
  } = useAtelier();

  const stats = useMemo(() => {
    let activeCount = 0;
    let readyCount = 0;
    let totalIncome = 0;
    let totalReceivable = 0;
    let unpaidCount = 0;

    const byStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));

    for (const order of orders) {
      if (byStatus[order.status] !== undefined) {
        byStatus[order.status] += 1;
      }
      if (order.status !== 'Diambil') {
        activeCount += 1;
      }
      if (order.status === 'Selesai') {
        readyCount += 1;
      }

      const payment = calculatePayment(order.totalPrice, order.depositAmount);
      totalIncome += payment.paid;
      totalReceivable += payment.remaining;
      if (!payment.isPaid) {
        unpaidCount += 1;
      }
    }

    return {
      activeCount,
      readyCount,
      totalIncome,
      totalReceivable,
      unpaidCount,
      byStatus,
      totalOrders: orders.length,
    };
  }, [orders]);

  const urgentOrders = useMemo(() => {
    return orders
      .filter((order) => order.status !== 'Diambil' && order.status !== 'Selesai')
      .map((order) => ({
        order,
        urgency: getDeadlineUrgency(order),
      }))
      .sort((a, b) => {
        const aDays = a.urgency.days ?? 999;
        const bDays = b.urgency.days ?? 999;
        return aDays - bDays;
      })
      .slice(0, 6);
  }, [orders]);

  const readyToPickupOrders = useMemo(
    () => orders.filter((order) => order.status === 'Selesai'),
    [orders]
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold text-terracotta-deep">
            {formatDateLong(toISODate())} &middot; LEVEL ADMIN
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Ringkasan {ATELIER_INFO.tagline}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Pantau tenggat pengerjaan, pesanan masuk dari web pelanggan, dan arus
            pembayaran harian.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-thread-strong bg-paper px-3.5 text-sm font-medium text-ink transition-colors hover:bg-silk"
          >
            <FileSpreadsheet className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-thread-strong bg-paper px-3.5 text-sm font-medium text-ink transition-colors hover:bg-silk"
          >
            <Download className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Backup JSON</span>
          </button>
        </div>
      </div>

      {/* Asymmetric Vintage Ledger Band with Rolling Numbers */}
      <motion.section
        aria-label="Statistik utama"
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-12"
      >
        <motion.div
          variants={STAGGER_ITEM}
          className="rounded-xl bg-emerald-brand p-5 text-white md:col-span-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-soft">
              Total Pemasukan (DP + Lunas)
            </span>
            <Wallet className="h-4 w-4 text-emerald-soft" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            <RollingNumber value={stats.totalIncome} format="currency" />
          </p>
          <p className="mt-2 text-xs text-emerald-soft">
            Dihitung langsung dari{' '}
            <RollingNumber value={stats.totalOrders} className="font-mono font-semibold" />{' '}
            pesanan yang tercatat di buku nota.
          </p>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="vintage-frame rounded-xl bg-paper p-5 md:col-span-6 lg:col-span-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-muted">
              Sisa Tagihan (Piutang)
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                stats.totalReceivable > 0 ? 'text-terracotta' : 'text-ink-soft'
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-3 font-display text-2xl font-semibold sm:text-3xl ${
              stats.totalReceivable > 0 ? 'text-terracotta-deep' : 'text-ink'
            }`}
          >
            <RollingNumber value={stats.totalReceivable} format="currency" />
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            {stats.unpaidCount > 0 ? (
              <>
                <RollingNumber value={stats.unpaidCount} className="font-mono font-semibold" />{' '}
                pesanan belum lunas
              </>
            ) : (
              'Seluruh pesanan sudah lunas'
            )}
          </p>
        </motion.div>

        <motion.div
          variants={STAGGER_ITEM}
          className="grid grid-cols-2 gap-4 md:col-span-12 lg:col-span-4"
        >
          <motion.button
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={() => onNavigateOrders('Semua')}
            className="flex flex-col justify-between rounded-xl border border-thread bg-paper p-5 text-left transition-colors hover:border-thread-strong hover:bg-silk/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-muted">
                Pesanan Aktif
              </span>
              <Scissors className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <span className="font-display text-3xl font-semibold text-ink">
                <RollingNumber value={stats.activeCount} />
              </span>
              <span className="mt-1 block text-xs text-ink-soft">
                Sedang berjalan
              </span>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={() => onNavigateOrders('Selesai')}
            className="flex flex-col justify-between rounded-xl border border-[#5E9E8D] bg-emerald-soft/65 p-5 text-left transition-colors hover:bg-emerald-soft"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-deep">
                Siap Diambil
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <span className="font-display text-3xl font-semibold text-emerald-deep">
                <RollingNumber value={stats.readyCount} />
              </span>
              <span className="mt-1 block text-xs text-emerald-deep">
                Siap hubungi WA
              </span>
            </div>
          </motion.button>
        </motion.div>
      </motion.section>

      {/* Main Operational Split: Urgent Deadlines + Stage Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="deadline-heading"
          className="vintage-frame rounded-xl bg-paper p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="deadline-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Deadline Terdekat &amp; Terlambat
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Urutan prioritas pengerjaan berdasarkan target tanggal selesai.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateOrders('Semua')}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-emerald-deep hover:bg-emerald-soft"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="stitch-rule my-4" aria-hidden="true" />

          {urgentOrders.length === 0 ? (
            <EmptyState
              title="Tidak ada tenggat mendesak"
              description="Semua pesanan aktif sudah selesai dikerjakan atau belum ada pesanan masuk."
              actionLabel="Catat Pesanan Baru"
              onAction={onNewOrder}
            />
          ) : (
            <ul className="divide-y divide-thread">
              <AnimatePresence mode="popLayout">
                {urgentOrders.map(({ order, urgency }) => {
                  const customer = customerMap.get(order.customerId);
                  const payment = calculatePayment(
                    order.totalPrice,
                    order.depositAmount
                  );
                  const nextStatus = getNextStatus(order.status);

                  return (
                    <motion.li
                      key={order.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -24, height: 0 }}
                      transition={SPRING_GENTLE}
                      className="py-4 first:pt-1 last:pb-1"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-ink-soft">
                              {order.receiptNo}
                            </span>
                            <DeadlineBadge urgency={urgency} />
                            <WorkflowStatusBadge status={order.status} />
                            <OrderSourceBadge source={order.source} />
                          </div>
                          <p className="mt-1.5 text-base font-semibold text-ink">
                            {customer?.name || 'Pelanggan dihapus'}{' '}
                            <span className="font-normal text-ink-muted">
                              ({order.garmentType})
                            </span>
                          </p>
                          {order.notes && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                              {order.notes}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
                            <span>
                              Tenggat:{' '}
                              <strong className="text-ink">
                                {formatDateShort(order.deadlineDate)}
                              </strong>
                            </span>
                            <span>
                              Sisa:{' '}
                              <strong className="font-mono text-ink tabular-nums">
                                {formatRupiah(payment.remaining)}
                              </strong>
                            </span>
                            <PaymentStatusBadge isPaid={payment.isPaid} />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                          {nextStatus && (
                            <motion.button
                              whileTap={{ scale: 0.96 }}
                              transition={SPRING_SNAPPY}
                              type="button"
                              onClick={() => advanceOrderStatus(order.id)}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover"
                            >
                              <span>Lanjut: {nextStatus}</span>
                            </motion.button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(order)}
                            aria-label={`Lihat nota ${order.receiptNo}`}
                            title="Lihat Nota"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-ink transition-colors hover:bg-silk"
                          >
                            <Receipt className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>

        {/* Right Column: Workflow Progress + Ready to Pickup */}
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="progress-heading"
            className="rounded-xl border border-thread bg-paper p-5 sm:p-6"
          >
            <h2
              id="progress-heading"
              className="font-display text-xl font-semibold text-ink"
            >
              Progres Alur Jahitan
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              Pilih tahap untuk membuka daftar pesanan terkait.
            </p>

            <div className="mt-5 space-y-3">
              {ORDER_STATUSES.map((status, index) => {
                const count = stats.byStatus[status] || 0;
                const pct =
                  stats.totalOrders > 0
                    ? Math.round((count / stats.totalOrders) * 100)
                    : 0;
                const meta = STATUS_META[status];

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onNavigateOrders(status)}
                    className="group block w-full rounded-lg border border-transparent p-2.5 text-left transition-colors hover:border-thread hover:bg-linen"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <span className="font-mono text-xs text-ink-soft">
                          0{index + 1}
                        </span>
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                        {count} pesanan ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-silk">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={SPRING_GENTLE}
                        className={`h-full rounded-full ${
                          status === 'Selesai'
                            ? 'bg-emerald-brand'
                            : status === 'Dijahit'
                              ? 'bg-terracotta'
                              : status === 'Dipotong'
                                ? 'bg-[#B7791F]'
                                : 'bg-ink-muted'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            aria-labelledby="pickup-heading"
            className="rounded-xl border border-thread bg-silk/70 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="pickup-heading"
                className="font-display text-lg font-semibold text-ink"
              >
                Siap Diambil Pelanggan
              </h2>
              <ClipboardList className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
            </div>

            {readyToPickupOrders.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                Belum ada busana berstatus Selesai yang menunggu pengambilan.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                <AnimatePresence mode="popLayout">
                  {readyToPickupOrders.map((order) => {
                    const customer = customerMap.get(order.customerId);
                    const payment = calculatePayment(
                      order.totalPrice,
                      order.depositAmount
                    );

                    return (
                      <motion.li
                        key={order.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        className="rounded-lg border border-thread bg-paper p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {customer?.name || 'Pelanggan dihapus'}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {order.garmentType} ({order.receiptNo})
                            </p>
                          </div>
                          <PaymentStatusBadge isPaid={payment.isPaid} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <a
                            href={buildOrderWhatsAppUrl(order, customer)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#5E9E8D] bg-emerald-soft px-3 text-xs font-semibold text-emerald-deep transition-colors hover:bg-[#D5E6DF]"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Kabari via WA</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => advanceOrderStatus(order.id)}
                            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover"
                          >
                            Tandai Diambil
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}

            <button
              type="button"
              onClick={onNewOrder}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Catat Pesanan Baru</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
