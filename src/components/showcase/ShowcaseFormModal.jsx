import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Modal } from '../common/Modal';
import {
  ATELIER_INFO,
  GARMENT_TYPES,
  SHOWCASE_IMAGE_PRESETS,
} from '../../utils/constants';

function buildInitialShowcase(item) {
  if (item) {
    return {
      title: item.title || '',
      garmentType: item.garmentType || GARMENT_TYPES[0],
      imageUrl: item.imageUrl || SHOWCASE_IMAGE_PRESETS[0].path,
      fabric: item.fabric || '',
      estimatedDays: String(item.estimatedDays ?? 7),
      startingPrice: String(item.startingPrice ?? 300000),
      tailorNotes: item.tailorNotes || '',
      tailorName: item.tailorName || 'Mamak Syifa',
      featured: Boolean(item.featured),
      published: item.published !== false,
    };
  }

  return {
    title: '',
    garmentType: 'Kebaya',
    imageUrl: SHOWCASE_IMAGE_PRESETS[0].path,
    fabric: '',
    estimatedDays: '7',
    startingPrice: '350000',
    tailorNotes: '',
    tailorName: 'Mamak Syifa',
    featured: false,
    published: true,
  };
}

export function ShowcaseFormModal({
  open,
  onClose,
  onSubmit,
  editingItem = null,
}) {
  const [form, setForm] = useState(() => buildInitialShowcase(editingItem));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(buildInitialShowcase(editingItem));
      setErrors({});
    }
  }, [open, editingItem]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: 'Pilih file gambar (JPG, PNG, atau WebP).',
      }));
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: 'Ukuran foto maksimal 1,8 MB agar penyimpanan lokal tetap ringan.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('imageUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Judul karya atau nama desain wajib diisi.';
    }
    const price = Number(form.startingPrice);
    if (!Number.isFinite(price) || price <= 0) {
      nextErrors.startingPrice = 'Masukkan estimasi harga jasa lebih dari Rp 0.';
    }
    const days = Number(form.estimatedDays);
    if (!Number.isFinite(days) || days < 1) {
      nextErrors.estimatedDays = 'Estimasi lama pengerjaan minimal 1 hari.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit({
      ...form,
      category: ['Kebaya', 'Kemeja', 'Gamis', 'Blazer', 'Jas'].includes(
        form.garmentType
      )
        ? form.garmentType
        : 'Lainnya',
      estimatedDays: Number(form.estimatedDays),
      startingPrice: Number(form.startingPrice),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingItem ? 'Edit Karya & Desain' : 'Tambah Karya Jahitan Baru'}
      subtitle={`Tampilkan hasil jahitan atau desain terbaru ${ATELIER_INFO.tagline} ke etalase pelanggan.`}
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
            form="showcase-form"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
          >
            {editingItem ? 'Simpan Perubahan' : 'Terbitkan ke Galeri'}
          </button>
        </>
      }
    >
      <form
        id="showcase-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="showcase-title"
              className="text-sm font-semibold text-ink"
            >
              Nama Karya / Model Busana <span className="text-terracotta">*</span>
            </label>
            <input
              id="showcase-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Contoh: Kebaya Kutubaru Brokat Ivory"
              aria-invalid={Boolean(errors.title)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/75"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="showcase-garment"
              className="text-sm font-semibold text-ink"
            >
              Jenis Pakaian
            </label>
            <select
              id="showcase-garment"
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
        </div>

        {/* Photo Preview & Upload / Preset Picker */}
        <div className="rounded-xl border border-thread bg-linen/75 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-thread bg-silk sm:col-span-5">
              <img
                src={form.imageUrl}
                alt="Pratinjau foto karya"
                width={400}
                height={300}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-3 sm:col-span-7">
              <div>
                <label
                  htmlFor="showcase-preset"
                  className="block text-xs font-semibold text-ink-muted"
                >
                  Pilih Visual Studio Bawaan
                </label>
                <select
                  id="showcase-preset"
                  value={
                    SHOWCASE_IMAGE_PRESETS.some((p) => p.path === form.imageUrl)
                      ? form.imageUrl
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) updateField('imageUrl', e.target.value);
                  }}
                  className="mt-1 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-xs font-medium text-ink"
                >
                  <option value="">Foto unggahan kustom</option>
                  {SHOWCASE_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.path} value={preset.path}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="showcase-file"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-thread-strong bg-paper px-3 text-xs font-semibold text-ink transition-colors hover:bg-silk"
                >
                  <ImagePlus className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
                  <span>Unggah Foto Hasil Jahitan Sendiri</span>
                  <input
                    id="showcase-file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {errors.imageUrl && (
                  <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                    {errors.imageUrl}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="showcase-fabric"
              className="text-sm font-semibold text-ink"
            >
              Rekomendasi Kain
            </label>
            <input
              id="showcase-fabric"
              type="text"
              value={form.fabric}
              onChange={(e) => updateField('fabric', e.target.value)}
              placeholder="Contoh: Brokat & Satin"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/75"
            />
          </div>

          <div>
            <label
              htmlFor="showcase-days"
              className="text-sm font-semibold text-ink"
            >
              Estimasi Hari <span className="text-terracotta">*</span>
            </label>
            <input
              id="showcase-days"
              type="number"
              min="1"
              value={form.estimatedDays}
              onChange={(e) => updateField('estimatedDays', e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 font-mono text-sm text-ink tabular-nums"
            />
            {errors.estimatedDays && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.estimatedDays}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="showcase-price"
              className="text-sm font-semibold text-ink"
            >
              Mulai Harga Jasa (Rp) <span className="text-terracotta">*</span>
            </label>
            <input
              id="showcase-price"
              type="number"
              min="0"
              step="10000"
              value={form.startingPrice}
              onChange={(e) => updateField('startingPrice', e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 font-mono text-sm text-ink tabular-nums"
            />
            {errors.startingPrice && (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-deep">
                {errors.startingPrice}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="showcase-notes"
            className="text-sm font-semibold text-ink"
          >
            Catatan Teknik &amp; Detail Potongan
          </label>
          <textarea
            id="showcase-notes"
            rows={3}
            value={form.tailorNotes}
            onChange={(e) => updateField('tailorNotes', e.target.value)}
            placeholder="Jelaskan detail kerah, furing, potongan, atau keunggulan jahitannya..."
            className="mt-1.5 w-full rounded-lg border border-thread-strong bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/75"
          />
        </div>

        <div className="flex flex-wrap items-center gap-5 rounded-lg border border-thread bg-silk/60 px-4 py-3">
          <label className="inline-flex min-h-11 items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => updateField('published', e.target.checked)}
              className="h-4 w-4 accent-emerald-brand"
            />
            <span>Tampilkan di etalase pelanggan</span>
          </label>
          <label className="inline-flex min-h-11 items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => updateField('featured', e.target.checked)}
              className="h-4 w-4 accent-emerald-brand"
            />
            <span>Tandai sebagai Karya Pilihan</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}
