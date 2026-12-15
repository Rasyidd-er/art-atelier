# ART-ELIER | Rumah Jahit Assyifa

Aplikasi web rumah jahit bergaya vintage atelier yang ramah pengguna dengan tiga level akses (**Pelanggan**, **Penjahit**, dan **Admin**), dibangun menggunakan React (Vite), Tailwind CSS, Framer Motion, dan Lucide React.

## 3 Level Akses

1. **Pelanggan (Tanpa Login, Konfirmasi via WhatsApp)**
   - Menjelajahi **Galeri Hasil Jahitan & Desain** dengan animasi *shared element* saat membuka detail karya.
   - Mengisi **Formulir Pesan Jahitan Tanpa Login** (bisa memilih referensi karya penjahit, ukur di tempat atau isi ukuran sendiri), lalu langsung mendapat nomor nota dan tombol konfirmasi otomatis ke WhatsApp **Rumah Jahit Assyifa**.
   - **Lacak Pesanan Tanpa Login** menggunakan nomor nota atau nomor WhatsApp.
2. **Penjahit (Studio Karya & Meja Jahit)**
   - Mengelola **Galeri Karya & Desain** (tambah, edit, unggah foto atau pilih visual studio, tampilkan/sembunyikan di etalase pelanggan, hapus).
   - **Meja Kerja & Ukuran** untuk melihat antrean jahitan aktif beserta 7 ukuran badan pelanggan (LD, LP, LPg, LB, PL, PB, PC) dan tombol cepat **Lanjut Tahap**.
3. **Admin (Pengelola Utama)**
   - **Dashboard Ringkasan** dengan *rolling numbers* untuk Total Pemasukan, Sisa Tagihan (Piutang), Pesanan Aktif, dan Siap Diambil, serta daftar Deadline Terdekat & Terlambat.
   - **Manajemen Pesanan** (CRUD, filter status & pembayaran, penanda pesanan web dari pelanggan, tombol cepat Lanjut Tahap & Lunasi, Nota Digital siap cetak, dan Kirim WA).
   - **Database Pelanggan & Ukuran** lengkap dengan riwayat pesanan per pelanggan.
   - **Manajemen Data**: Ekspor backup JSON, ekspor daftar pesanan CSV, dan reset data contoh.

## Interaksi & Animasi (Framer Motion)

- **Shared Element (`layoutId`)**: Transisi halus kartu galeri karya ke modal detail, tab role switcher, dan filter kategori/status.
- **Spring Physics**: Kurva pegas responsif pada modal, tab, dan tombol aksi.
- **Morph**: Formulir pemesanan pelanggan berubah menjadi tiket konfirmasi WhatsApp, serta tombol Lunasi berubah menjadi stempel Lunas.
- **Stagger**: Kemunculan bertahap pada kartu galeri, pesanan, dan 7 kartu ukuran badan.
- **Layout Animation**: Penataan ulang mulus saat memfilter galeri atau daftar pesanan.
- **Rolling Numbers**: Animasi angka berjalan pada KPI pemasukan, piutang, dan jumlah pesanan/karya.
- **Exit Animation**: Transisi keluar mulus saat menutup modal/drawer, menghapus item, atau berpindah peran.
- **Reduced Motion**: Mendukung `prefers-reduced-motion` otomatis dan dilengkapi sakelar **Gerakan: Penuh / Minimal** langsung di header.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```
