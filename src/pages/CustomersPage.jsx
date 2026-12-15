import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Receipt,
  Ruler,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { MEASUREMENT_FIELDS } from '../utils/constants';
import {
  buildCustomerWhatsAppUrl,
  calculatePayment,
  formatDateShort,
  formatRupiah,
  getInitials,
} from '../utils/formatters';
import {
  SPRING_GENTLE,
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import {
  OrderSourceBadge,
  PaymentStatusBadge,
  WorkflowStatusBadge,
} from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/StateFeedback';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export function CustomersPage({
  onNewCustomer,
  onEditCustomer,
  onCreateOrderForCustomer,
  onOpenReceipt,
}) {
  const { customers, orders, deleteCustomer } = useAtelier();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(customers[0]?.id || '');
  const [pendingDelete, setPendingDelete] = useState(null);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((customer) =>
      [customer.name, customer.phone, customer.address, customer.measurements?.notes]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [customers, searchQuery]);

  useEffect(() => {
    if (filteredCustomers.length === 0) {
      setSelectedId('');
      return;
    }
    const stillVisible = filteredCustomers.some((c) => c.id === selectedId);
    if (!stillVisible) {
      setSelectedId(filteredCustomers[0].id);
    }
  }, [filteredCustomers, selectedId]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) || null,
    [customers, selectedId]
  );

  const customerOrderMap = useMemo(() => {
    const map = new Map();
    for (const order of orders) {
      const list = map.get(order.customerId) || [];
      list.push(order);
      map.set(order.customerId, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => b.entryDate.localeCompare(a.entryDate));
      map.set(key, list);
    }
    return map;
  }, [orders]);

  const selectedOrders = selectedCustomer
    ? customerOrderMap.get(selectedCustomer.id) || []
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold text-terracotta-deep">
            LEVEL ADMIN &middot; ARSIP UKURAN BADAN
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Pelanggan &amp; Buku Ukuran
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Simpan kontak pelanggan, ukuran standar jahit dalam cm, dan riwayat busana.
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          transition={SPRING_SNAPPY}
          type="button"
          onClick={onNewCustomer}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Pelanggan</span>
        </motion.button>
      </div>

      {customers.length === 0 ? (
        <EmptyState
          title="Buku pelanggan masih kosong"
          description="Tambahkan pelanggan pertama beserta ukuran badannya agar pencatatan pesanan berikutnya lebih cepat."
          actionLabel="Tambah Pelanggan Pertama"
          onAction={onNewCustomer}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Directory */}
          <section
            aria-label="Daftar pelanggan"
            className="flex flex-col rounded-xl border border-thread bg-paper p-4 lg:col-span-4"
          >
            <div className="relative">
              <label htmlFor="customer-search" className="sr-only">
                Cari nama atau nomor WhatsApp pelanggan
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                id="customer-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau no. WA..."
                className="min-h-11 w-full rounded-lg border border-thread-strong bg-linen/50 pr-3 pl-10 text-sm text-ink placeholder:text-ink-soft/75"
              />
            </div>

            <p className="mt-3 px-1 text-xs font-medium text-ink-soft">
              Menampilkan {filteredCustomers.length} dari {customers.length} pelanggan
            </p>

            {filteredCustomers.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-thread-strong p-6 text-center">
                <p className="text-sm font-medium text-ink">
                  Pelanggan tidak ditemukan
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-thread-strong px-3 text-xs font-semibold text-ink hover:bg-silk"
                >
                  Hapus Pencarian
                </button>
              </div>
            ) : (
              <ul className="mt-3 space-y-1.5">
                <AnimatePresence mode="popLayout">
                  {filteredCustomers.map((customer) => {
                    const isSelected = customer.id === selectedId;
                    const count = (customerOrderMap.get(customer.id) || []).length;

                    return (
                      <motion.li
                        key={customer.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={SPRING_SNAPPY}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedId(customer.id)}
                          aria-current={isSelected ? 'true' : undefined}
                          className={`flex min-h-[60px] w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'border-emerald-brand bg-emerald-soft/65 text-ink'
                              : 'border-transparent bg-paper text-ink hover:border-thread hover:bg-linen'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold ${
                              isSelected
                                ? 'bg-emerald-brand text-white'
                                : 'bg-silk text-ink'
                            }`}
                          >
                            {getInitials(customer.name)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">
                              {customer.name}
                            </span>
                            <span className="block truncate font-mono text-xs text-ink-muted">
                              {customer.phone}
                            </span>
                          </span>
                          <span className="shrink-0 rounded bg-paper px-2 py-0.5 font-mono text-xs font-medium text-ink-muted ring-1 ring-thread">
                            {count} ord
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
          </section>

          {/* Right Detail: Vintage Measurements Card + Order History */}
          <section
            aria-label="Detail pelanggan dan ukuran badan"
            className="space-y-6 lg:col-span-8"
          >
            <AnimatePresence mode="wait">
              {selectedCustomer ? (
                <motion.div
                  key={selectedCustomer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={SPRING_GENTLE}
                  className="space-y-6"
                >
                  <div className="vintage-frame overflow-hidden rounded-xl bg-paper p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3.5">
                        <div
                          aria-hidden="true"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-brand font-display text-lg font-semibold text-white"
                        >
                          {getInitials(selectedCustomer.name)}
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-display text-2xl font-semibold text-ink">
                            {selectedCustomer.name}
                          </h2>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                            <span className="inline-flex items-center gap-1.5 font-mono">
                              <Phone className="h-3.5 w-3.5 text-emerald-brand" aria-hidden="true" />
                              {selectedCustomer.phone}
                            </span>
                            {selectedCustomer.address && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
                                {selectedCustomer.address}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildCustomerWhatsAppUrl(selectedCustomer)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#5E9E8D] bg-emerald-soft px-3.5 text-xs font-semibold text-emerald-deep transition-colors hover:bg-[#D5E6DF]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Chat WA</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onEditCustomer(selectedCustomer)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-thread-strong bg-paper px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-silk"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          <span>Edit Data</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(selectedCustomer)}
                          aria-label={`Hapus pelanggan ${selectedCustomer.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-thread-strong bg-paper text-terracotta-deep transition-colors hover:border-[#C97A5F] hover:bg-terracotta-soft"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="stitch-rule my-5" aria-hidden="true" />

                    {/* Staggered Standard Indonesian Tailoring Measurements */}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                          <Ruler className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
                          <span>Catatan Ukuran Badan Standar (cm)</span>
                        </h3>
                        <span className="text-xs text-ink-soft">
                          Terdaftar: {formatDateShort(selectedCustomer.createdAt)}
                        </span>
                      </div>

                      <motion.div
                        variants={STAGGER_CONTAINER}
                        initial="hidden"
                        animate="visible"
                        className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
                      >
                        {MEASUREMENT_FIELDS.map((field) => {
                          const val = selectedCustomer.measurements?.[field.key];
                          return (
                            <motion.div
                              key={field.key}
                              variants={STAGGER_ITEM}
                              className="rounded-lg border border-thread bg-linen/80 p-3"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-medium text-ink-muted">
                                  {field.label}
                                </span>
                                <span className="rounded bg-silk px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-soft">
                                  {field.code}
                                </span>
                              </div>
                              <p className="mt-2 font-mono text-xl font-semibold text-ink tabular-nums">
                                {val ? `${val} cm` : '-'}
                              </p>
                            </motion.div>
                          );
                        })}
                      </motion.div>

                      <div className="mt-4 rounded-lg border border-thread bg-silk/60 p-3.5">
                        <p className="text-xs font-semibold text-ink-muted">
                          Catatan Khusus Postur &amp; Preferensi Potongan
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink">
                          {selectedCustomer.measurements?.notes ||
                            'Belum ada catatan khusus ukuran untuk pelanggan ini.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Customer Order History */}
                  <div className="rounded-xl border border-thread bg-paper p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-ink">
                          Riwayat Pesanan ({selectedOrders.length})
                        </h3>
                        <p className="mt-0.5 text-sm text-ink-muted">
                          Seluruh pesanan jahit yang pernah dibuat atas nama{' '}
                          {selectedCustomer.name}.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCreateOrderForCustomer(selectedCustomer.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Buat Pesanan</span>
                      </button>
                    </div>

                    <div className="stitch-rule my-4" aria-hidden="true" />

                    {selectedOrders.length === 0 ? (
                      <EmptyState
                        title="Belum ada riwayat pesanan"
                        description={`Pelanggan ${selectedCustomer.name} belum memiliki catatan pesanan jahit di ART-ELIER.`}
                        actionLabel="Buat Pesanan untuk Pelanggan Ini"
                        onAction={() => onCreateOrderForCustomer(selectedCustomer.id)}
                      />
                    ) : (
                      <ul className="divide-y divide-thread">
                        {selectedOrders.map((order) => {
                          const payment = calculatePayment(
                            order.totalPrice,
                            order.depositAmount
                          );
                          return (
                            <li
                              key={order.id}
                              className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-semibold text-ink-soft">
                                    {order.receiptNo}
                                  </span>
                                  <WorkflowStatusBadge status={order.status} />
                                  <PaymentStatusBadge isPaid={payment.isPaid} />
                                  <OrderSourceBadge source={order.source} />
                                </div>
                                <p className="mt-1 text-sm font-semibold text-ink">
                                  {order.garmentType}
                                </p>
                                {order.notes && (
                                  <p className="mt-0.5 text-xs text-ink-muted">
                                    {order.notes}
                                  </p>
                                )}
                                <p className="mt-1.5 text-xs text-ink-soft">
                                  Masuk: {formatDateShort(order.entryDate)} &middot;
                                  Tenggat: {formatDateShort(order.deadlineDate)} &middot;
                                  Total:{' '}
                                  <span className="font-mono font-semibold text-ink tabular-nums">
                                    {formatRupiah(payment.total)}
                                  </span>
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenReceipt(order)}
                                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-thread-strong bg-paper px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-silk"
                              >
                                <Receipt className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                                <span>Lihat Nota</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </motion.div>
              ) : (
                <EmptyState
                  key="empty-selected"
                  title="Pilih pelanggan"
                  description="Pilih nama pelanggan pada daftar di samping untuk melihat ukuran badan dan riwayat pesanannya."
                />
              )}
            </AnimatePresence>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Hapus Data Pelanggan?"
        message={
          pendingDelete
            ? `Data ${pendingDelete.name} beserta seluruh riwayat pesanannya akan dihapus permanen dari penyimpanan lokal.`
            : ''
        }
        confirmLabel="Ya, Hapus Pelanggan"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (pendingDelete) {
            await deleteCustomer(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
