# ART | Aplikasi Manajemen Pesanan & Ukuran Rumah Jahit

Aplikasi web manajemen pesanan jahit, buku ukuran badan pelanggan, dan nota digital siap cetak untuk usaha jahit **ART**. Dibangun menggunakan React (Vite), Tailwind CSS, dan Lucide React dengan arsitektur penyimpanan modular yang siap ditingkatkan ke REST API atau Supabase.

## Fitur Utama

- **Dashboard Ringkasan**: Total Pemasukan (DP + Lunas), Sisa Tagihan (Piutang), Pesanan Aktif, Pesanan Siap Diambil, daftar Deadline Terdekat & Terlambat, serta progres alur pengerjaan 5 tahap.
- **Manajemen Pesanan (CRUD + Workflow)**: Pencatatan, penyuntingan, penghapusan, pencarian, filter status (`Diukur`, `Dipotong`, `Dijahit`, `Selesai`, `Diambil`) dan status pembayaran, pratinjau otomatis ukuran badan pelanggan saat memilih pelanggan, kalkulasi sisa pembayaran otomatis, tombol cepat **Lanjut Tahap** dan **Lunasi Pembayaran**.
- **Database Pelanggan & Ukuran Badan**: Data kontak pelanggan, 7 ukuran standar jahit Indonesia dalam sentimeter (LD, LP, LPg, LB, PL, PB, PC), catatan khusus postur/potongan, dan riwayat pesanan per pelanggan.
- **Nota Digital & Integrasi WhatsApp**: Modal nota rapi dengan aturan `@media print` untuk cetak bersih serta tombol **Kirim WA** (`https://wa.me/...`) berisi ringkasan nota, status terkini, dan sisa pembayaran.
- **Manajemen Data**: Ekspor cadangan penuh ke JSON dan ekspor daftar pesanan ke CSV (UTF-8 BOM, siap dibuka di Excel).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Struktur Direktori

```text
src/
├── components/
│   ├── common/      # Modal, ConfirmDialog, StatusBadge, StateFeedback
│   ├── customers/   # CustomerFormModal
│   ├── layout/      # AppShell, ToastStack
│   └── orders/      # OrderFormModal, ReceiptModal
├── context/         # AtelierContext (state global & notifikasi toast)
├── data/            # seedData.js (data contoh awal)
├── pages/           # DashboardPage, OrdersPage, CustomersPage
├── services/        # atelierStorage.js (repository lokal modular)
└── utils/           # constants.js, formatters.js, exporters.js
```
