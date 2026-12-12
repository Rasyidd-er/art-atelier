import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { MEASUREMENT_FIELDS } from '../../utils/constants';

function buildInitialCustomer(customer) {
  if (customer) {
    return {
      name: customer.name || '',
      phone: customer.phone || '',
      address: customer.address || '',
      measurements: {
        ld: customer.measurements?.ld || '',
        lp: customer.measurements?.lp || '',
        lpg: customer.measurements?.lpg || '',
        lb: customer.measurements?.lb || '',
        pl: customer.measurements?.pl || '',
        pb: customer.measurements?.pb || '',
        pc: customer.measurements?.pc || '',
        notes: customer.measurements?.notes || '',
      },
    };
  }

  return {
    name: '',
    phone: '',
    address: '',
    measurements: {
      ld: '',
      lp: '',
      lpg: '',
      lb: '',
      pl: '',
      pb: '',
      pc: '',
      notes: '',
    },
  };
}

export function CustomerFormModal({
  open,
  onClose,
  onSubmit,
  editingCustomer = null,
}) {
  const [form, setForm] = useState(() => buildInitialCustomer(editingCustomer));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(buildInitialCustomer(editingCustomer));
      setErrors({});
    }
  }, [open, editingCustomer]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const updateMeasurement = (key, value) => {
    setForm((prev) => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [key]: value,
      },
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Nama pelanggan wajib diisi.';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) {
      nextErrors.phone = 'Nomor WhatsApp wajib diisi.';
    } else if (phoneDigits.length < 9) {
      nextErrors.phone = 'Masukkan nomor WhatsApp minimal 9 digit.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingCustomer ? `Edit Pelanggan: ${editingCustomer.name}` : 'Tambah Pelanggan & Ukuran'}
      subtitle="Simpan kontak dan catatan ukuran standar jahit (dalam sentimeter)."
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
            form="customer-form"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
          >
            {editingCustomer ? 'Simpan Perubahan' : 'Simpan Pelanggan'}
          </button>
        </>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cust-name" className="text-sm font-semibold text-ink">
              Nama Lengkap <span className="text-terracotta">*</span>
            </label>
            <input
              id="cust-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Nama lengkap pelanggan"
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
            <label htmlFor="cust-phone" className="text-sm font-semibold text-ink">
              Nomor WhatsApp <span className="text-terracotta">*</span>
            </label>
            <input
              id="cust-phone"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="0812xxxxxxxx"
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

        <div>
          <label htmlFor="cust-address" className="text-sm font-semibold text-ink">
            Alamat / Catatan Kontak
          </label>
          <input
            id="cust-address"
            type="text"
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder="Alamat rumah atau lokasi pengambilan"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-thread-strong bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/75"
          />
        </div>

        <fieldset className="rounded-xl border border-thread bg-linen/80 p-4">
          <legend className="px-2 text-sm font-semibold text-ink">
            Data Ukuran Badan (cm)
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {MEASUREMENT_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`measure-${field.key}`}
                  className="block text-xs font-semibold text-ink-muted"
                >
                  {field.label} ({field.code})
                </label>
                <div className="relative mt-1">
                  <input
                    id={`measure-${field.key}`}
                    type="number"
                    min="0"
                    step="0.5"
                    inputMode="decimal"
                    value={form.measurements[field.key]}
                    onChange={(e) => updateMeasurement(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="min-h-11 w-full rounded-lg border border-thread-strong bg-paper pr-9 pl-3 font-mono text-sm text-ink tabular-nums placeholder:text-ink-soft/60"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-medium text-ink-soft">
                    cm
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label
              htmlFor="measure-notes"
              className="block text-xs font-semibold text-ink-muted"
            >
              Catatan Khusus Ukuran &amp; Postur
            </label>
            <textarea
              id="measure-notes"
              rows={2}
              value={form.measurements.notes}
              onChange={(e) => updateMeasurement('notes', e.target.value)}
              placeholder="Contoh: bahu agak miring, suka potongan longgar, lengan minta ekstra 1 cm."
              className="mt-1 w-full rounded-lg border border-thread-strong bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-soft/75"
            />
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
