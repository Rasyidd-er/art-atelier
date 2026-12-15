import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowDown,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Receipt,
  Ruler,
  Scissors,
  Search,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import {
  ATELIER_INFO,
  GARMENT_TYPES,
  MEASUREMENT_FIELDS,
  ORDER_STATUSES,
  SHOWCASE_CATEGORIES,
} from '../utils/constants';
import {
  buildCustomerBookingWhatsAppUrl,
  buildOrderWhatsAppUrl,
  calculatePayment,
  formatDateShort,
  formatRupiah,
  normalizeWhatsAppNumber,
  offsetISODate,
  toISODate,
} from '../utils/formatters';
import {
  MORPH_TRANSITION,
  SPRING_GENTLE,
  SPRING_SHARED,
  SPRING_SNAPPY,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import {
  PaymentStatusBadge,
  WorkflowStatusBadge,
} from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/StateFeedback';
import { ShowcaseDetailModal } from '../components/showcase/ShowcaseDetailModal';
import { RollingNumber } from '../components/common/RollingNumber';

const EMPTY_MEASUREMENTS = {
  ld: '',
  lp: '',
  lpg: '',
  lb: '',
  pl: '',
  pb: '',
  pc: '',
  notes: '',
};

export function CustomerStorefrontPage({ onOpenReceipt }) {
  const {
    showcaseItems,
    orders,
    customerMap,
    submitCustomerBooking,
  } = useAtelier();

  const bookingSectionRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [inspectingItem, setInspectingItem] = useState(null);

  // Booking form state (morphs from form -> confirmed WA ticket)
  const [selectedShowcase, setSelectedShowcase] = useState(null);
  const [measureMode, setMeasureMode] = useState('at_atelier');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    garmentType: GARMENT_TYPES[2], // Kebaya default
    deadlineDate: offsetISODate(10),
    notes: '',
    measurements: { ...EMPTY_MEASUREMENTS },
  });
  const [errors, setErrors] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);

  // No-login order tracker
  const [trackQuery, setTrackQuery] = useState('');
  const [hasSearchedTrack, setHasSearchedTrack] = useState(false);

  const publishedItems = useMemo(
    () => showcaseItems.filter((item) => item.published !== false),
    [showcaseItems]
  );

  const heroFeaturedItem = useMemo(
    () => publishedItems.find((item) => item.featured) || publishedItems[0] || null,
    [publishedItems]
  );

  const filteredShowcase = useMemo(() => {
    if (activeCategory === 'Semua') return publishedItems;
    return publishedItems.filter((item) => item.category === activeCategory);
  }, [publishedItems, activeCategory]);

  const trackedOrders = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return [];
    const normalizedDigits = normalizeWhatsAppNumber(q);

    return orders.filter((order) => {
      const customer = customerMap.get(order.customerId);
      const matchesReceipt = order.receiptNo.toLowerCase().includes(q);
      const matchesPhone =
        normalizedDigits.length >= 6 &&
        normalizeWhatsAppNumber(customer?.phone || '').includes(normalizedDigits);
      return matchesReceipt || matchesPhone;
    });
  }, [trackQuery, orders, customerMap]);

  const handleChooseModel = (item) => {
    setSelectedShowcase(item);
    setSubmittedResult(null);
    setForm((prev) => ({
      ...prev,
      garmentType: item.garmentType || prev.garmentType,
      deadlineDate: offsetISODate(Math.max(5, item.estimatedDays || 7)),
      notes: prev.notes
        ? prev.notes
        : `Referensi karya: ${item.title} (${item.fabric}).`,
    }));
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const updateMeasurement = (key, value) => {
    setForm((prev) => ({
      ...prev,
      measurements: { ...prev.measurements, [key]: value },
    }));
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Nama lengkap wajib diisi.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) {
      nextErrors.phone = 'Nomor WhatsApp wajib diisi untuk konfirmasi.';
    } else if (digits.length < 9) {
      nextErrors.phone = 'Masukkan nomor WhatsApp minimal 9 digit.';
    }
    if (!form.deadlineDate) {
      nextErrors.deadlineDate = 'Pilih perkiraan tanggal selesai yang diinginkan.';
    } else if (form.deadlineDate < toISODate()) {
      nextErrors.deadlineDate = 'Tanggal selesai tidak boleh di masa lalu.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const estimatedPrice = selectedShowcase?.startingPrice || 300000;
    const result = await submitCustomerBooking({
      name: form.name,
      phone: form.phone,
      address: form.address,
      garmentType: form.garmentType,
      notes: form.notes,
      entryDate: toISODate(),
      deadlineDate: form.deadlineDate,
      totalPrice: estimatedPrice,
      showcaseId: selectedShowcase?.id || null,
      measurements:
        measureMode === 'self_measure' ? form.measurements : { notes: form.measurements.notes },
    });

    if (result) {
      setSubmittedResult({
        order: result.order,
        customer: result.customer,
        showcaseTitle: selectedShowcase?.title || '',
        measureMode,
      });
    }
  };

  const resetBookingForm = () => {
    setSubmittedResult(null);
    setSelectedShowcase(null);
    setMeasureMode('at_atelier');
    setForm({
      name: '',
      phone: '',
      address: '',
      garmentType: GARMENT_TYPES[2],
      deadlineDate: offsetISODate(10),
      notes: '',
      measurements: { ...EMPTY_MEASUREMENTS },
    });
    setErrors({});
  };

  return (
    <LayoutGroup id="customer-storefront">
      <div className="space-y-10 sm:space-y-12">
        {/* Vintage Editorial Atelier Hero */}
        <section
          aria-label="Pengantar Rumah Jahit"
          className="vintage-frame overflow-hidden rounded-2xl bg-paper p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <p className="font-mono text-xs font-semibold text-terracotta-deep">
                {ATELIER_INFO.tagline} &middot; Pesan Jahitan Tanpa Perlu Login
              </p>
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]">
                Jahitan rapi bergaya klasik, pas di badan Anda.
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Jelajahi koleksi hasil jahitan penjahit kami, pilih desain yang
                Anda sukai atau bawa model sendiri, lalu kirim pesanan tanpa akun
                dan lanjutkan konfirmasi langsung melalui WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  type="button"
                  onClick={() =>
                    bookingSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                >
                  <Scissors className="h-4 w-4" aria-hidden="true" />
                  <span>Pesan Jahitan Sekarang</span>
                </motion.button>
                <a
                  href="#galeri-karya"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-thread-strong bg-linen px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
                >
                  <span>Lihat Galeri Karya</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="stitch-rule my-4" aria-hidden="true" />

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                  {ATELIER_INFO.address}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 text-emerald-brand" aria-hidden="true" />
                  {ATELIER_INFO.phone}
                </span>
              </div>
            </div>

            {heroFeaturedItem && (
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() => setInspectingItem(heroFeaturedItem)}
                  className="group block w-full overflow-hidden rounded-xl border border-thread bg-linen text-left transition-colors hover:border-thread-strong"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-silk">
                    <img
                      src={heroFeaturedItem.imageUrl}
                      alt={heroFeaturedItem.title}
                      width={800}
                      height={600}
                      fetchPriority="high"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-terracotta-deep">
                        KARYA UNGGULAN PENJAHIT
                      </p>
                      <p className="mt-0.5 truncate font-display text-base font-semibold text-ink">
                        {heroFeaturedItem.title}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-emerald-deep tabular-nums">
                      {formatRupiah(heroFeaturedItem.startingPrice)}
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Showcase Gallery with Shared Element + Layout Animation + Stagger */}
        <section id="galeri-karya" aria-labelledby="gallery-heading" className="space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="gallery-heading"
                className="font-display text-2xl font-semibold text-ink sm:text-3xl"
              >
                Galeri Hasil Jahitan &amp; Desain
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Klik foto karya untuk melihat detail kain, teknik jahit, dan perkiraan
                waktu pengerjaan. Saat ini tersedia{' '}
                <RollingNumber
                  value={publishedItems.length}
                  className="font-mono font-semibold text-ink"
                />{' '}
                karya di etalase.
              </p>
            </div>

            {/* Category Filter Tabs with Shared Element Pill */}
            <div
              role="group"
              aria-label="Filter kategori karya jahitan"
              className="flex flex-wrap gap-1 rounded-xl border border-thread bg-paper p-1.5 lg:shrink-0 lg:flex-nowrap"
            >
              {SHOWCASE_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`relative min-h-11 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="customer-cat-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-emerald-brand"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredShowcase.length === 0 ? (
            <EmptyState
              title="Belum ada karya pada kategori ini"
              description="Coba lihat kategori lain atau langsung tulis model busana impian Anda di formulir pemesanan di bawah."
              actionLabel="Tampilkan Semua Karya"
              onAction={() => setActiveCategory('Semua')}
            />
          ) : (
            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredShowcase.map((item) => (
                  <motion.article
                    key={item.id}
                    layout
                    layoutId={`showcase-card-${item.id}`}
                    variants={STAGGER_ITEM}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={SPRING_SHARED}
                    className="flex flex-col overflow-hidden rounded-xl border border-thread bg-paper transition-colors hover:border-thread-strong"
                  >
                    <button
                      type="button"
                      onClick={() => setInspectingItem(item)}
                      aria-label={`Lihat detail karya ${item.title}`}
                      className="group relative aspect-[4/3] w-full overflow-hidden bg-silk text-left"
                    >
                      <motion.img
                        layoutId={`showcase-image-${item.id}`}
                        transition={SPRING_SHARED}
                        src={item.imageUrl}
                        alt={item.title}
                        width={800}
                        height={600}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3 left-3 rounded-md border border-thread bg-paper/95 px-2.5 py-1 text-xs font-semibold text-ink">
                        {item.category}
                      </span>
                      {item.featured && (
                        <span className="vintage-stamp absolute top-3 right-3 rounded-md bg-ochre-soft/95 px-2 py-0.5 text-[11px] font-semibold text-ochre-deep">
                          Pilihan
                        </span>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <motion.h3
                        layoutId={`showcase-title-${item.id}`}
                        transition={SPRING_SHARED}
                        className="font-display text-lg font-semibold leading-snug text-ink"
                      >
                        {item.title}
                      </motion.h3>
                      <p className="mt-1 text-xs font-medium text-ink-soft">
                        {item.fabric}
                      </p>
                      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-muted">
                        {item.tailorNotes}
                      </p>

                      <div className="stitch-rule my-3.5" aria-hidden="true" />

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <Clock className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                          ~{item.estimatedDays} hari
                        </span>
                        <span className="font-mono text-sm font-semibold text-emerald-deep tabular-nums">
                          Mulai {formatRupiah(item.startingPrice)}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectingItem(item)}
                          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-thread-strong bg-linen px-3 text-xs font-semibold text-ink transition-colors hover:bg-silk"
                        >
                          Lihat Detail
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          transition={SPRING_SNAPPY}
                          type="button"
                          onClick={() => handleChooseModel(item)}
                          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover"
                        >
                          Pesan Model Ini
                        </motion.button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>

        {/* Bottom Split: Morphing No-Login Booking Form + Order Tracker */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Booking Section with Morph Transition */}
          <section
            ref={bookingSectionRef}
            id="pesan-tanpa-login"
            aria-labelledby="booking-heading"
            className="lg:col-span-7"
          >
            <motion.div
              layout
              transition={MORPH_TRANSITION}
              className="vintage-frame overflow-hidden rounded-2xl bg-paper p-5 sm:p-7"
            >
              <AnimatePresence mode="wait">
                {submittedResult ? (
                  <motion.div
                    key="booking-confirmed"
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -12 }}
                    transition={SPRING_GENTLE}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
                          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <div>
                          <h2 className="font-display text-2xl font-semibold text-ink">
                            Pesanan Tercatat!
                          </h2>
                          <p className="mt-0.5 text-sm text-ink-muted">
                            Satu langkah lagi: kirim konfirmasi lewat WhatsApp ke{' '}
                            {ATELIER_INFO.tagline} agar jadwal ukur atau antrean
                            langsung dikunci.
                          </p>
                        </div>
                      </div>
                      <span className="vintage-stamp rounded-md bg-emerald-soft px-3 py-1 font-mono text-sm font-semibold text-emerald-deep">
                        {submittedResult.order.receiptNo}
                      </span>
                    </div>

                    <div className="stitch-rule" aria-hidden="true" />

                    <dl className="grid grid-cols-1 gap-3 rounded-xl border border-thread bg-linen/80 p-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-semibold text-ink-soft">
                          Pemesan
                        </dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                          {submittedResult.customer.name}
                        </dd>
                        <dd className="font-mono text-xs text-ink-muted">
                          {submittedResult.customer.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-ink-soft">
                          Busana &amp; Target Selesai
                        </dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                          {submittedResult.order.garmentType}
                          {submittedResult.showcaseTitle
                            ? ` (${submittedResult.showcaseTitle})`
                            : ''}
                        </dd>
                        <dd className="text-xs text-ink-muted">
                          Target: {formatDateShort(submittedResult.order.deadlineDate)}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <motion.a
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING_SNAPPY}
                        href={buildCustomerBookingWhatsAppUrl(submittedResult)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Konfirmasi via WhatsApp Sekarang</span>
                      </motion.a>
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(submittedResult.order)}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk"
                      >
                        <Receipt className="h-4 w-4" aria-hidden="true" />
                        <span>Lihat Nota</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={resetBookingForm}
                      className="inline-flex min-h-11 items-center text-xs font-semibold text-ink-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                      Buat pesanan jahitan lainnya
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="booking-form"
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={SPRING_GENTLE}
                    onSubmit={handleBookingSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-terracotta-deep">
                        TANPA LOGIN &middot; KONFIRMASI VIA WA
                      </p>
                      <h2
                        id="booking-heading"
                        className="mt-1 font-display text-2xl font-semibold text-ink"
                      >
                        Formulir Pesan Jahitan
                      </h2>
                      <p className="mt-1 text-sm text-ink-muted">
                        Isi data singkat di bawah, lalu lanjutkan konfirmasi otomatis
                        ke WhatsApp {ATELIER_INFO.phone}.
                      </p>
                    </div>

                    <AnimatePresence>
                      {selectedShowcase && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={SPRING_SNAPPY}
                          className="overflow-hidden"
                        >
                          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#5E9E8D] bg-emerald-soft px-3.5 py-2.5 text-xs">
                            <span className="font-medium text-emerald-deep">
                              Referensi dipilih:{' '}
                              <strong>{selectedShowcase.title}</strong> (mulai{' '}
                              {formatRupiah(selectedShowcase.startingPrice)})
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedShowcase(null)}
                              className="shrink-0 font-semibold text-emerald-deep underline"
                            >
                              Ganti
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="pub-name"
                          className="text-sm font-semibold text-ink"
                        >
                          Nama Lengkap <span className="text-terracotta">*</span>
                        </label>
                        <input
                          id="pub-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          placeholder="Nama lengkap Anda"
                          aria-invalid={Boolean(errors.name)}
                          className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/75"
                        />
                        {errors.name && (
                          <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="pub-phone"
                          className="text-sm font-semibold text-ink"
                        >
                          Nomor WhatsApp <span className="text-terracotta">*</span>
                        </label>
                        <input
                          id="pub-phone"
                          type="tel"
                          inputMode="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          aria-invalid={Boolean(errors.phone)}
                          className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-soft/75"
                        />
                        {errors.phone && (
                          <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="pub-garment"
                          className="text-sm font-semibold text-ink"
                        >
                          Jenis Pakaian
                        </label>
                        <select
                          id="pub-garment"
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
                        <label
                          htmlFor="pub-deadline"
                          className="text-sm font-semibold text-ink"
                        >
                          Target Tanggal Selesai <span className="text-terracotta">*</span>
                        </label>
                        <input
                          id="pub-deadline"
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

                    <div>
                      <label
                        htmlFor="pub-address"
                        className="text-sm font-semibold text-ink"
                      >
                        Alamat Singkat (Opsional)
                      </label>
                      <input
                        id="pub-address"
                        type="text"
                        value={form.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        placeholder="Desa, jalan, atau patokan rumah"
                        className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/75"
                      />
                    </div>

                    {/* Measure Mode Morph Toggle */}
                    <div className="rounded-xl border border-thread bg-linen/75 p-4">
                      <span className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
                        <Ruler className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
                        Cara Pengukuran Badan
                      </span>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          aria-pressed={measureMode === 'at_atelier'}
                          onClick={() => setMeasureMode('at_atelier')}
                          className={`min-h-11 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            measureMode === 'at_atelier'
                              ? 'border-emerald-brand bg-emerald-brand text-white'
                              : 'border-thread-strong bg-paper text-ink hover:bg-silk'
                          }`}
                        >
                          Ukur langsung di rumah jahit
                        </button>
                        <button
                          type="button"
                          aria-pressed={measureMode === 'self_measure'}
                          onClick={() => setMeasureMode('self_measure')}
                          className={`min-h-11 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            measureMode === 'self_measure'
                              ? 'border-emerald-brand bg-emerald-brand text-white'
                              : 'border-thread-strong bg-paper text-ink hover:bg-silk'
                          }`}
                        >
                          Saya sudah punya ukuran (cm)
                        </button>
                      </div>

                      <AnimatePresence>
                        {measureMode === 'self_measure' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={SPRING_GENTLE}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                              {MEASUREMENT_FIELDS.map((field) => (
                                <div key={field.key}>
                                  <label
                                    htmlFor={`pub-m-${field.key}`}
                                    className="block text-[11px] font-semibold text-ink-muted"
                                  >
                                    {field.code} ({field.label})
                                  </label>
                                  <input
                                    id={`pub-m-${field.key}`}
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={form.measurements[field.key]}
                                    onChange={(e) =>
                                      updateMeasurement(field.key, e.target.value)
                                    }
                                    placeholder={field.placeholder}
                                    className="mt-1 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-2.5 font-mono text-xs text-ink tabular-nums"
                                  />
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label
                        htmlFor="pub-notes"
                        className="text-sm font-semibold text-ink"
                      >
                        Catatan Model, Warna &amp; Kain
                      </label>
                      <textarea
                        id="pub-notes"
                        rows={3}
                        value={form.notes}
                        onChange={(e) => updateField('notes', e.target.value)}
                        placeholder="Ceritakan model yang diinginkan, apakah kain dari sendiri, atau permintaan khusus seperti potongan longgar."
                        className="mt-1.5 w-full rounded-lg border border-thread-strong bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/75"
                      />
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      transition={SPRING_SNAPPY}
                      type="submit"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Kirim Pesanan &amp; Lanjut Konfirmasi WA</span>
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </section>

          {/* No-Login Order Tracker */}
          <section
            aria-labelledby="tracker-heading"
            className="space-y-4 lg:col-span-5"
          >
            <div className="rounded-2xl border border-thread bg-paper p-5 sm:p-6">
              <p className="font-mono text-xs font-semibold text-emerald-deep">
                CEK PROGRES JAHITAN
              </p>
              <h2
                id="tracker-heading"
                className="mt-1 font-display text-xl font-semibold text-ink"
              >
                Lacak Pesanan Tanpa Login
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Masukkan nomor nota (contoh: <span className="font-mono">ART-2612-001</span>)
                atau nomor WhatsApp Anda untuk melihat status jahitan terkini.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setHasSearchedTrack(true);
                }}
                className="mt-4 flex gap-2"
              >
                <div className="relative flex-1">
                  <label htmlFor="track-input" className="sr-only">
                    Nomor nota atau nomor WhatsApp
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft"
                    aria-hidden="true"
                  />
                  <input
                    id="track-input"
                    type="search"
                    value={trackQuery}
                    onChange={(e) => {
                      setTrackQuery(e.target.value);
                      if (e.target.value.trim()) setHasSearchedTrack(true);
                    }}
                    placeholder="No. nota atau no. WA..."
                    className="min-h-11 w-full rounded-lg border border-thread-strong bg-linen/60 pr-3 pl-9 text-sm text-ink placeholder:text-ink-soft/75"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-emerald-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
                >
                  Cek
                </button>
              </form>

              <div className="mt-4">
                <AnimatePresence mode="wait">
                  {!trackQuery.trim() ? (
                    <motion.p
                      key="track-hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-dashed border-thread bg-linen/60 p-4 text-xs leading-relaxed text-ink-muted"
                    >
                      Tips: Coba ketik <strong className="font-mono text-ink">ART-2612-001</strong> atau{' '}
                      <strong className="font-mono text-ink">ART-2612-004</strong> untuk mencoba
                      pelacakan nota secara langsung.
                    </motion.p>
                  ) : trackedOrders.length === 0 && hasSearchedTrack ? (
                    <motion.div
                      key="track-empty"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg border border-thread bg-terracotta-soft/50 p-4 text-xs text-terracotta-deep"
                    >
                      Pesanan dengan kata kunci tersebut belum ditemukan. Pastikan nomor
                      nota atau nomor WA sudah benar.
                    </motion.div>
                  ) : (
                    <motion.ul
                      key="track-results"
                      variants={STAGGER_CONTAINER}
                      initial="hidden"
                      animate="visible"
                      className="space-y-3"
                    >
                      {trackedOrders.map((order) => {
                        const customer = customerMap.get(order.customerId);
                        const payment = calculatePayment(
                          order.totalPrice,
                          order.depositAmount
                        );
                        const stepIdx = ORDER_STATUSES.indexOf(order.status);

                        return (
                          <motion.li
                            key={order.id}
                            variants={STAGGER_ITEM}
                            className="rounded-xl border border-thread bg-linen/75 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-ink">
                                {order.receiptNo}
                              </span>
                              <WorkflowStatusBadge status={order.status} />
                            </div>
                            <p className="mt-1.5 text-sm font-semibold text-ink">
                              {order.garmentType} ({customer?.name || 'Pelanggan'})
                            </p>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              Target selesai: {formatDateShort(order.deadlineDate)}
                            </p>

                            {/* 5-Stage Progress Bar */}
                            <div className="mt-3 grid grid-cols-5 gap-1">
                              {ORDER_STATUSES.map((stage, idx) => (
                                <div key={stage} className="text-center">
                                  <div
                                    className={`h-1.5 rounded-full ${
                                      idx <= stepIdx
                                        ? 'bg-emerald-brand'
                                        : 'bg-thread'
                                    }`}
                                  />
                                  <span className="mt-1 block truncate text-[10px] font-medium text-ink-soft">
                                    {stage}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-thread pt-3">
                              <PaymentStatusBadge isPaid={payment.isPaid} />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenReceipt(order)}
                                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-thread-strong bg-paper px-3 text-xs font-semibold text-ink hover:bg-silk"
                                >
                                  <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Nota</span>
                                </button>
                                <a
                                  href={buildOrderWhatsAppUrl(order, customer)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-emerald-soft px-3 text-xs font-semibold text-emerald-deep hover:bg-[#D5E6DF]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Tanya WA</span>
                                </a>
                              </div>
                            </div>
                          </motion.li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Friendly Vintage Atelier Info Card */}
            <div className="rounded-2xl border border-thread bg-silk/70 p-5">
              <h3 className="font-display text-lg font-semibold text-ink">
                Alur Pemesanan Singkat
              </h3>
              <ol className="mt-3 space-y-2.5 text-sm text-ink-muted">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-terracotta-deep">
                    01.
                  </span>
                  <span>
                    Pilih referensi karya dari galeri penjahit atau tulis model busana
                    sendiri tanpa harus membuat akun.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-terracotta-deep">
                    02.
                  </span>
                  <span>
                    Klik tombol WhatsApp setelah mengisi formulir untuk konfirmasi kain,
                    jadwal ukur, dan kesepakatan harga bersama {ATELIER_INFO.tagline}.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-terracotta-deep">
                    03.
                  </span>
                  <span>
                    Pantau status jahitan kapan saja menggunakan nomor nota Anda di atas.
                  </span>
                </li>
              </ol>
            </div>
          </section>
        </div>

        <ShowcaseDetailModal
          item={inspectingItem}
          onClose={() => setInspectingItem(null)}
          mode="customer"
          onOrderThis={handleChooseModel}
        />
      </div>
    </LayoutGroup>
  );
}
