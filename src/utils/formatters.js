import { ATELIER_INFO, MEASUREMENT_FIELDS } from './constants';

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const longDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatRupiah(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 'Rp 0';
  return rupiahFormatter.format(Math.max(0, Math.round(numeric)));
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '-';
  const parsed = parseLocalDate(isoDate);
  if (!parsed) return isoDate;
  return dateFormatter.format(parsed);
}

export function formatDateLong(isoDate) {
  if (!isoDate) return '-';
  const parsed = parseLocalDate(isoDate);
  if (!parsed) return isoDate;
  return longDateFormatter.format(parsed);
}

// Parse YYYY-MM-DD in local time so timezone offsets never shift the calendar day.
export function parseLocalDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function toISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetISODate(days) {
  const target = new Date();
  target.setDate(target.getDate() + days);
  return toISODate(target);
}

export function getDaysUntilDeadline(deadlineISO) {
  const deadline = parseLocalDate(deadlineISO);
  if (!deadline) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = deadline.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getDeadlineUrgency(order) {
  if (order.status === 'Diambil') {
    return { level: 'done', label: 'Sudah diambil', days: null };
  }
  const days = getDaysUntilDeadline(order.deadlineDate);
  if (days === null) {
    return { level: 'normal', label: 'Tanpa tenggat', days: null };
  }
  if (order.status === 'Selesai') {
    return {
      level: 'ready',
      label: days < 0 ? `Siap diambil (${Math.abs(days)} hr lewat)` : 'Siap diambil',
      days,
    };
  }
  if (days < 0) {
    return {
      level: 'overdue',
      label: `Terlambat ${Math.abs(days)} hari`,
      days,
    };
  }
  if (days === 0) {
    return { level: 'urgent', label: 'Deadline hari ini', days: 0 };
  }
  if (days <= 3) {
    return { level: 'soon', label: `${days} hari lagi`, days };
  }
  return { level: 'normal', label: `${days} hari lagi`, days };
}

export function calculatePayment(totalPrice, depositAmount) {
  const total = Math.max(0, Number(totalPrice) || 0);
  const paid = Math.min(total, Math.max(0, Number(depositAmount) || 0));
  const remaining = Math.max(0, total - paid);
  const isPaid = total > 0 && remaining === 0;
  return { total, paid, remaining, isPaid };
}

export function getInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PL';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function normalizeWhatsAppNumber(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function buildOrderWhatsAppUrl(order, customer) {
  const waNumber = normalizeWhatsAppNumber(customer?.phone || '');
  const { total, paid, remaining, isPaid } = calculatePayment(
    order.totalPrice,
    order.depositAmount
  );

  const paymentLine = isPaid
    ? 'Status Pembayaran: LUNAS'
    : `DP Dibayar: ${formatRupiah(paid)}\nSisa Pembayaran: ${formatRupiah(remaining)}`;

  const statusNote =
    order.status === 'Selesai'
      ? 'Pesanan Anda sudah selesai dan siap diambil di rumah jahit kami.'
      : `Saat ini pesanan Anda berada pada tahap: *${order.status}*.`;

  const message = [
    `Halo Kak ${customer?.name || 'Pelanggan'},`,
    '',
    `Kami dari *${ATELIER_INFO.name}* (${ATELIER_INFO.tagline}) ingin menginformasikan pembaruan pesanan jahitan Anda:`,
    '',
    `No. Nota: ${order.receiptNo}`,
    `Jenis Pakaian: ${order.garmentType}`,
    `Target Selesai: ${formatDateShort(order.deadlineDate)}`,
    `Status Terkini: ${order.status}`,
    `Total Biaya: ${formatRupiah(total)}`,
    paymentLine,
    '',
    statusNote,
    `Terima kasih telah mempercayakan busana Anda kepada ${ATELIER_INFO.name}.`,
  ].join('\n');

  const base = waNumber ? `https://wa.me/${waNumber}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppUrl(customer) {
  const waNumber = normalizeWhatsAppNumber(customer?.phone || '');
  const message = `Halo Kak ${customer?.name || 'Pelanggan'}, kami dari ${ATELIER_INFO.tagline} (${ATELIER_INFO.name}). Ada yang bisa kami bantu terkait pesanan jahitan Anda?`;
  const base = waNumber ? `https://wa.me/${waNumber}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

// Customer-to-Atelier WhatsApp confirmation message for no-login bookings.
export function buildCustomerBookingWhatsAppUrl({
  order,
  customer,
  showcaseTitle,
  measureMode,
}) {
  const atelierWa = normalizeWhatsAppNumber(
    ATELIER_INFO.whatsappNumber || ATELIER_INFO.phone
  );

  const filledMeasures = MEASUREMENT_FIELDS.filter(
    (field) => customer?.measurements?.[field.key]
  ).map((field) => `${field.code}: ${customer.measurements[field.key]} cm`);

  const measureLine =
    measureMode === 'at_atelier' || filledMeasures.length === 0
      ? 'Pengukuran: Ukur langsung di rumah jahit'
      : `Ukuran Awal: ${filledMeasures.join(', ')}`;

  const lines = [
    `Halo ${ATELIER_INFO.tagline} (${ATELIER_INFO.name}),`,
    'Saya ingin konfirmasi pesanan jahitan yang baru saya kirim lewat website:',
    '',
    `No. Nota: *${order.receiptNo}*`,
    `Nama: ${customer.name}`,
    `No. WA: ${customer.phone}`,
    customer.address ? `Alamat: ${customer.address}` : null,
    `Jenis Pakaian: ${order.garmentType}`,
    showcaseTitle ? `Referensi Karya: ${showcaseTitle}` : null,
    `Target Selesai: ${formatDateShort(order.deadlineDate)}`,
    `Estimasi Biaya: ${formatRupiah(order.totalPrice)}`,
    measureLine,
    order.notes ? `Catatan Model/Kain: ${order.notes}` : null,
    '',
    'Mohon konfirmasi jadwal ukur atau antrean jahitnya ya. Terima kasih.',
  ].filter(Boolean);

  return `https://wa.me/${atelierWa}?text=${encodeURIComponent(lines.join('\n'))}`;
}
