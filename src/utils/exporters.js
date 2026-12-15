import { calculatePayment, toISODate } from './formatters';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportBackupJSON({ customers, orders, showcaseItems = [] }) {
  const payload = {
    app: 'ART-ELIER (Rumah Jahit Assyifa)',
    version: 2,
    exportedAt: new Date().toISOString(),
    summary: {
      totalCustomers: customers.length,
      totalOrders: orders.length,
      totalShowcaseItems: showcaseItems.length,
    },
    customers,
    orders,
    showcaseItems,
  };

  const filename = `art-elier-backup-${toISODate()}.json`;
  triggerDownload(
    JSON.stringify(payload, null, 2),
    filename,
    'application/json;charset=utf-8'
  );
  return filename;
}

export function exportOrdersCSV(orders, customers) {
  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const headers = [
    'No. Nota',
    'Sumber',
    'Nama Pelanggan',
    'No. WhatsApp',
    'Jenis Pakaian',
    'Catatan Model & Kain',
    'Tanggal Masuk',
    'Tanggal Deadline',
    'Status Pengerjaan',
    'Total Biaya (IDR)',
    'DP Dibayar (IDR)',
    'Sisa Pembayaran (IDR)',
    'Status Pembayaran',
  ];

  const rows = orders.map((order) => {
    const customer = customerMap.get(order.customerId);
    const { total, paid, remaining, isPaid } = calculatePayment(
      order.totalPrice,
      order.depositAmount
    );

    return [
      order.receiptNo,
      order.source === 'pelanggan' ? 'Pelanggan (Web)' : 'Admin',
      customer?.name || 'Pelanggan dihapus',
      customer?.phone || '-',
      order.garmentType,
      order.notes || '',
      order.entryDate,
      order.deadlineDate,
      order.status,
      total,
      paid,
      remaining,
      isPaid ? 'Lunas' : 'Belum Lunas',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prefix UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly.
  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
  const filename = `art-elier-daftar-pesanan-${toISODate()}.csv`;
  triggerDownload(csvContent, filename, 'text/csv;charset=utf-8');
  return filename;
}
