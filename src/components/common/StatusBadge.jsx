import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe,
  Ruler,
  Scissors,
  Shirt,
  PackageCheck,
} from 'lucide-react';
import { STATUS_META } from '../../utils/constants';

const STATUS_ICONS = {
  Diukur: Ruler,
  Dipotong: Scissors,
  Dijahit: Shirt,
  Selesai: CheckCircle2,
  Diambil: PackageCheck,
};

export function WorkflowStatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Diukur;
  const Icon = STATUS_ICONS[status] || Ruler;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function PaymentStatusBadge({ isPaid }) {
  if (isPaid) {
    return (
      <span className="vintage-stamp inline-flex items-center gap-1 rounded-md bg-emerald-soft px-2 py-0.5 text-xs font-semibold text-emerald-deep">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Lunas</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#C97A5F] bg-terracotta-soft px-2 py-0.5 text-xs font-semibold text-terracotta-deep">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Belum Lunas</span>
    </span>
  );
}

export function OrderSourceBadge({ source }) {
  if (source !== 'pelanggan') return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#C48F35] bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre-deep">
      <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Pesanan Web</span>
    </span>
  );
}

export function DeadlineBadge({ urgency }) {
  if (!urgency || urgency.level === 'normal' || urgency.level === 'done') {
    return null;
  }

  if (urgency.level === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#A84222] bg-terracotta-soft px-2 py-0.5 text-xs font-semibold text-terracotta-deep">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{urgency.label}</span>
      </span>
    );
  }

  if (urgency.level === 'urgent' || urgency.level === 'soon') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#C48F35] bg-ochre-soft px-2 py-0.5 text-xs font-semibold text-ochre-deep">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{urgency.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#5E9E8D] bg-emerald-soft px-2 py-0.5 text-xs font-semibold text-emerald-deep">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{urgency.label}</span>
    </span>
  );
}
