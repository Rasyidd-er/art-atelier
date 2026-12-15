export const APP_ROLES = [
  {
    id: 'pelanggan',
    label: 'Pelanggan',
    shortLabel: 'Pelanggan',
    description: 'Etalase karya & pesan langsung lewat WhatsApp tanpa login',
  },
  {
    id: 'penjahit',
    label: 'Penjahit',
    shortLabel: 'Penjahit',
    description: 'Kelola galeri hasil jahitan, desain busana & meja jahit',
  },
  {
    id: 'admin',
    label: 'Admin',
    shortLabel: 'Admin',
    description: 'Kelola pelanggan, pesanan, keuangan, nota & cadangan data',
  },
];

export const ORDER_STATUSES = [
  'Diukur',
  'Dipotong',
  'Dijahit',
  'Selesai',
  'Diambil',
];

export const STATUS_META = {
  Diukur: {
    label: 'Diukur',
    nextLabel: 'Lanjut ke Dipotong',
    bg: 'bg-silk',
    text: 'text-ink',
    border: 'border-thread-strong',
    dot: 'bg-ink-muted',
  },
  Dipotong: {
    label: 'Dipotong',
    nextLabel: 'Lanjut ke Dijahit',
    bg: 'bg-ochre-soft',
    text: 'text-ochre-deep',
    border: 'border-[#C48F35]',
    dot: 'bg-[#A66510]',
  },
  Dijahit: {
    label: 'Dijahit',
    nextLabel: 'Tandai Selesai',
    bg: 'bg-terracotta-soft',
    text: 'text-terracotta-deep',
    border: 'border-[#C97A5F]',
    dot: 'bg-terracotta',
  },
  Selesai: {
    label: 'Selesai',
    nextLabel: 'Tandai Diambil',
    bg: 'bg-emerald-soft',
    text: 'text-emerald-deep',
    border: 'border-[#5E9E8D]',
    dot: 'bg-emerald-brand',
  },
  Diambil: {
    label: 'Diambil',
    nextLabel: null,
    bg: 'bg-[#EAECE9]',
    text: 'text-[#3C4540]',
    border: 'border-[#8B948F]',
    dot: 'bg-[#565D59]',
  },
};

export const GARMENT_TYPES = [
  'Kemeja',
  'Gamis',
  'Kebaya',
  'Celana',
  'Jas',
  'Blazer',
  'Rok',
  'Dress / Gaun',
  'Seragam',
  'Lainnya',
];

export const SHOWCASE_CATEGORIES = [
  'Semua',
  'Kebaya',
  'Kemeja',
  'Gamis',
  'Blazer',
  'Jas',
  'Lainnya',
];

export const MEASUREMENT_FIELDS = [
  { key: 'ld', code: 'LD', label: 'Lingkar Dada', unit: 'cm', placeholder: '96' },
  { key: 'lp', code: 'LP', label: 'Lingkar Pinggang', unit: 'cm', placeholder: '80' },
  { key: 'lpg', code: 'LPg', label: 'Lingkar Pinggul', unit: 'cm', placeholder: '100' },
  { key: 'lb', code: 'LB', label: 'Lebar Bahu', unit: 'cm', placeholder: '42' },
  { key: 'pl', code: 'PL', label: 'Panjang Lengan', unit: 'cm', placeholder: '58' },
  { key: 'pb', code: 'PB', label: 'Panjang Baju', unit: 'cm', placeholder: '70' },
  { key: 'pc', code: 'PC', label: 'Panjang Celana', unit: 'cm', placeholder: '98' },
];

export const ATELIER_INFO = {
  name: 'ART-ELIER',
  tagline: 'Rumah Jahit Assyifa',
  address: 'Damuli kebun, Labuhanbatu Utara, Sumatera Utara',
  phone: '0822-7430-3119 - Mamak Syifa',
  whatsappNumber: '082274303119',
};

export const SHOWCASE_IMAGE_PRESETS = [
  { label: 'Kebaya Brokat Klasik', path: '/showcase/kebaya-brokat.jpg' },
  { label: 'Kemeja Batik Parang (Pola)', path: '/showcase/kemeja-batik.svg' },
  { label: 'Gamis Sutra Sage', path: '/showcase/gamis-sutra.jpg' },
  { label: 'Blazer Semi-Wool Oatmeal', path: '/showcase/blazer-wool.jpg' },
  { label: 'Setelan Jas Formal (Pola)', path: '/showcase/jas-klasik.svg' },
];

export function getNextStatus(currentStatus) {
  const index = ORDER_STATUSES.indexOf(currentStatus);
  if (index === -1 || index >= ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[index + 1];
}
