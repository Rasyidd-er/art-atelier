import { useEffect, useMemo, useState } from 'react';
import { Ruler, UserPlus } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PaymentStatusBadge } from '../common/StatusBadge';
import {
  GARMENT_TYPES,
  MEASUREMENT_FIELDS,
  ORDER_STATUSES,
} from '../../utils/constants';
import {
  calculatePayment,
  formatRupiah,
  offsetISODate,
  toISODate,
} from '../../utils/formatters';

function buildInitialState(order, defaultCustomerId, customers) {
  if (order) {
    return {
      customerId: order.customerId,
      garmentType: order.garmentType,
      notes: order.notes || '',
      entryDate: order.entryDate || toISODate(),
      deadlineDate: order.deadlineDate || offsetISODate(7),
      status: order.status || 'Diukur',
      totalPrice: String(order.totalPrice ?? ''),
      depositAmount: String(order.depositAmount ?? ''),
    };
  }

  return {
    customerId: defaultCustomerId || customers[0]?.id || '',
    garmentType: GARMENT_TYPES[0],
    notes: '',
    entryDate: toISODate(),
    deadlineDate: offsetISODate(7),
    status: 'Diukur',
    totalPrice: '',
    depositAmount: '',
  };
}

export function OrderFormModal({
  open,
  onClose,
  onSubmit,
  customers,
  editingOrder = null,
  defaultCustomerId = '',
  onQuickAddCustomer,
}) {
  const [form, setForm] = useState(() =>
    buildInitialState(editingOrder, defaultCustomerId, customers)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(buildInitialState(editingOrder, defaultCustomerId, customers));
      setErrors({});
    }
  }, [open, editingOrder, defaultCustomerId, customers]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === form.customerId) || null,
    [customers, form.customerId]
  );

  const payment = useMemo(
    () => calculatePayment(form.totalPrice, form.depositAmount),
    [form.totalPrice, form.depositAmount]
  );

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.customerId) {
      nextErrors.customerId = 'Pilih pelanggan terlebih dahulu.';
    }
    if (!form.garmentType) {
      nextErrors.garmentType = 'Pilih jenis pakaian.';
    }
    if (!form.entryDate) {
      nextErrors.entryDate = 'Tanggal masuk wajib diisi.';
    }
    if (!form.deadlineDate) {
      nextErrors.deadlineDate = 'Tanggal deadline wajib diisi.';
    } else if (form.entryDate && form.deadlineDate < form.entryDate) {
      nextErrors.deadlineDate = 'Tanggal deadline tidak boleh sebelum tanggal masuk.';
    }

    const total = Number(form.totalPrice);
    const dp = Number(form.depositAmount || 0);
    if (!form.totalPrice || !Number.isFinite(total) || total <= 0) {
      nextErrors.totalPrice = 'Masukkan total biaya lebih dari Rp 0.';
    }
    if (!Number.isFinite(dp) || dp < 0) {
      nextErrors.depositAmount = 'Nominal DP tidak boleh negatif.';
    } else if (Number.isFinite(total) && total > 0 && dp > total) {
      nextErrors.depositAmount = 'Nominal DP tidak boleh melebihi total biaya.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit({
      ...form,
      totalPrice: Number(form.totalPrice),
      depositAmount: Number(form.depositAmount || 0),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingOrder ? `Edit Pesanan ${editingOrder.receiptNo}` : 'Catat Pesanan Baru'}
      subtitle="Pilih pelanggan untuk langsung melihat catatan ukuran badannya."
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
          >
            Batal
          </button>
          <button
            type="submit"
            form="order-form"
            disabled={customers.length === 0}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover disabled:opacity-50"
          >
            {editingOrder ? 'Simpan Perubahan' : 'Simpan Pesanan'}
          </button>
        </>
      }
    >
      <form id="order-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="order-customer" className="text-sm font-semibold text-ink">
              Pelanggan <span className="text-terracotta">*</span>
            </label>
            {onQuickAddCustomer && (
              <button
                type="button"
                onClick={onQuickAddCustomer}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-emerald-deep hover:bg-emerald-soft"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Pelanggan Baru</span>
              </button>
            )}
          </div>
          <select
            id="order-customer"
            value={form.customerId}
            onChange={(e) => updateField('customerId', e.target.value)}
            aria-invalid={Boolean(errors.customerId)}
            aria-describedby={errors.customerId ? 'order-customer-error' : undefined}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink"
          >
            {customers.length === 0 ? (
              <option value="">Belum ada pelanggan tersimpan</option>
            ) : (
              customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.phone})
                </option>
              ))
            )}
          </select>
          {errors.customerId && (
            <p id="order-customer-error" role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
              {errors.customerId}
            </p>
          )}
        </div>

        {/* Live Customer Measurement Summary */}
        {selectedCustomer && (
          <div className="rounded-xl border border-thread bg-linen p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <Ruler className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
              <span>Ringkasan Ukuran Badan: {selectedCustomer.name}</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {MEASUREMENT_FIELDS.map((field) => {
                const value = selectedCustomer.measurements?.[field.key];
                return (
                  <div
                    key={field.key}
                    className="rounded-lg border border-thread bg-paper px-2 py-2 text-center"
                  >
                    <span className="block text-[11px] font-semibold text-ink-soft">
                      {field.code}
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-semibold text-ink tabular-nums">
                      {value ? `${value}` : '-'}
                    </span>
                  </div>
                );
              })}
            </div>
            {selectedCustomer.measurements?.notes && (
              <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink">Catatan ukuran: </span>
                {selectedCustomer.measurements.notes}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="order-garment" className="text-sm font-semibold text-ink">
              Jenis Pakaian <span className="text-terracotta">*</span>
            </label>
            <select
              id="order-garment"
              value={form.garmentType}
              onChange={(e) => updateField('garmentType', e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink"
            >
              {GARMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="order-status" className="text-sm font-semibold text-ink">
              Tahap Pengerjaan
            </label>
            <select
              id="order-status"
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink"
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="order-notes" className="text-sm font-semibold text-ink">
            Deskripsi Model, Kain &amp; Detail Jahitan
          </label>
          <textarea
            id="order-notes"
            rows={3}
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="Contoh: Kemeja batik furing katun hero, kerah kaku, saku bobok kiri."
            className="mt-1.5 w-full rounded-lg border border-thread-strong bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/75"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="order-entry-date" className="text-sm font-semibold text-ink">
              Tanggal Masuk <span className="text-terracotta">*</span>
            </label>
            <input
              id="order-entry-date"
              type="date"
              value={form.entryDate}
              onChange={(e) => updateField('entryDate', e.target.value)}
              aria-invalid={Boolean(errors.entryDate)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink"
            />
            {errors.entryDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.entryDate}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="order-deadline-date" className="text-sm font-semibold text-ink">
              Tanggal Deadline <span className="text-terracotta">*</span>
            </label>
            <input
              id="order-deadline-date"
              type="date"
              value={form.deadlineDate}
              onChange={(e) => updateField('deadlineDate', e.target.value)}
              aria-invalid={Boolean(errors.deadlineDate)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink"
            />
            {errors.deadlineDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.deadlineDate}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="order-total" className="text-sm font-semibold text-ink">
              Total Biaya (Rp) <span className="text-terracotta">*</span>
            </label>
            <input
              id="order-total"
              type="number"
              min="0"
              step="5000"
              inputMode="numeric"
              value={form.totalPrice}
              onChange={(e) => updateField('totalPrice', e.target.value)}
              placeholder="Contoh: 450000"
              aria-invalid={Boolean(errors.totalPrice)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 font-mono text-sm text-ink tabular-nums placeholder:font-sans placeholder:text-ink-soft/75"
            />
            {errors.totalPrice && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.totalPrice}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="order-dp" className="text-sm font-semibold text-ink">
              Nominal DP Dibayar (Rp)
            </label>
            <input
              id="order-dp"
              type="number"
              min="0"
              step="5000"
              inputMode="numeric"
              value={form.depositAmount}
              onChange={(e) => updateField('depositAmount', e.target.value)}
              placeholder="Contoh: 200000"
              aria-invalid={Boolean(errors.depositAmount)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 font-mono text-sm text-ink tabular-nums placeholder:font-sans placeholder:text-ink-soft/75"
            />
            {errors.depositAmount && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.depositAmount}
              </p>
            )}
          </div>
        </div>

        {/* Live Payment Calculation Box */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-thread bg-silk/70 px-4 py-3">
          <div>
            <span className="block text-xs font-medium text-ink-muted">
              Sisa Pembayaran Otomatis
            </span>
            <span className="font-mono text-lg font-semibold text-ink tabular-nums">
              {formatRupiah(payment.remaining)}
            </span>
          </div>
          <PaymentStatusBadge isPaid={payment.isPaid} />
        </div>
      </form>
    </Modal>
  );
}
