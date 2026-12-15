import { MessageCircle, Printer } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PaymentStatusBadge, WorkflowStatusBadge } from '../common/StatusBadge';
import { ATELIER_INFO, MEASUREMENT_FIELDS } from '../../utils/constants';
import {
  buildOrderWhatsAppUrl,
  calculatePayment,
  formatDateShort,
  formatRupiah,
} from '../../utils/formatters';

export function ReceiptModal({ open, onClose, order, customer }) {
  if (!order) return null;

  const payment = calculatePayment(order.totalPrice, order.depositAmount);
  const waUrl = buildOrderWhatsAppUrl(order, customer);

  const recordedMeasurements = MEASUREMENT_FIELDS.filter(
    (field) => customer?.measurements?.[field.key]
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Nota Digital ${order.receiptNo}`}
      subtitle="Pratinjau nota jahit siap cetak atau dikirim melalui WhatsApp."
      maxWidth="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
          >
            Tutup
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#5E9E8D] bg-emerald-soft px-4 text-sm font-semibold text-emerald-deep transition-colors hover:bg-[#D5EAE3]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Kirim WA</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak Nota</span>
          </button>
        </>
      }
    >
      <div
        id="printable-receipt"
        className="vintage-frame overflow-hidden rounded-xl bg-paper p-5 text-ink sm:p-7"
      >
        <div className="tape-rule -mx-5 -mt-5 mb-5 sm:-mx-7 sm:-mt-7" aria-hidden="true" />
        {/* Receipt Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-3xl font-semibold tracking-tight text-ink">
              {ATELIER_INFO.name}
            </p>
            <p className="text-xs font-semibold text-emerald-deep">
              {ATELIER_INFO.tagline}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{ATELIER_INFO.address}</p>
            <p className="font-mono text-xs text-ink-muted">
              Telp / WA: {ATELIER_INFO.phone}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold text-ink-soft">NOMOR NOTA</p>
            <p className="mt-0.5 font-mono text-base font-semibold text-ink">
              {order.receiptNo}
            </p>
            <div className="mt-2">
              <WorkflowStatusBadge status={order.status} />
            </div>
          </div>
        </div>

        <div className="stitch-rule my-5" aria-hidden="true" />

        {/* Customer & Schedule Details */}
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-ink-soft">PELANGGAN</p>
            <p className="mt-1 font-semibold text-ink">
              {customer?.name || 'Pelanggan tidak ditemukan'}
            </p>
            {customer?.phone && (
              <p className="font-mono text-xs text-ink-muted">{customer.phone}</p>
            )}
            {customer?.address && (
              <p className="mt-0.5 text-xs text-ink-muted">{customer.address}</p>
            )}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold text-ink-soft">JADWAL JAHIT</p>
            <p className="mt-1 text-xs text-ink-muted">
              Tanggal Masuk:{' '}
              <span className="font-semibold text-ink">
                {formatDateShort(order.entryDate)}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Target Selesai:{' '}
              <span className="font-semibold text-ink">
                {formatDateShort(order.deadlineDate)}
              </span>
            </p>
          </div>
        </div>

        {/* Garment Spec */}
        <div className="mt-5 rounded-lg border border-thread bg-linen/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-ink-soft">RINCIAN JAHITAN</p>
            <span className="rounded bg-paper px-2 py-0.5 text-xs font-semibold text-ink ring-1 ring-thread">
              {order.garmentType}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {order.notes || 'Tidak ada catatan model tambahan.'}
          </p>

          {recordedMeasurements.length > 0 && (
            <div className="mt-3 border-t border-thread pt-3">
              <p className="text-[11px] font-semibold text-ink-soft">
                ACUAN UKURAN BADAN (CM)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink tabular-nums">
                {recordedMeasurements.map((field) => (
                  <span key={field.key}>
                    {field.code}: <strong>{customer.measurements[field.key]}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="mt-5 space-y-2 border-t border-thread pt-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Total Biaya Jahit</span>
            <span className="font-mono font-semibold text-ink tabular-nums">
              {formatRupiah(payment.total)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Uang Muka (DP) / Terbayar</span>
            <span className="font-mono font-medium text-ink tabular-nums">
              {formatRupiah(payment.paid)}
            </span>
          </div>
          <div className="stitch-rule my-2" aria-hidden="true" />
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-ink">Sisa Pembayaran</span>
              <PaymentStatusBadge isPaid={payment.isPaid} />
            </div>
            <span className="font-mono text-lg font-semibold text-ink tabular-nums">
              {formatRupiah(payment.remaining)}
            </span>
          </div>
        </div>

        <p className="mt-6 border-t border-thread pt-4 text-center text-xs text-ink-soft">
          Harap tunjukkan nota digital atau cetak ini saat pengambilan busana di{' '}
          {ATELIER_INFO.name}. Terima kasih atas kepercayaan Anda.
        </p>
      </div>
    </Modal>
  );
}
