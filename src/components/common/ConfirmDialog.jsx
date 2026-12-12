import { Modal } from './Modal';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  const confirmButtonClass =
    tone === 'danger'
      ? 'bg-terracotta text-white hover:bg-terracotta-hover active:bg-[#7A2F18]'
      : 'bg-emerald-brand text-white hover:bg-emerald-hover active:bg-[#0D352C]';

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-thread-strong bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-silk active:bg-thread/40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors ${confirmButtonClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
    </Modal>
  );
}
