import { createSeedData } from '../data/seedData';
import { toISODate } from '../utils/formatters';

const STORAGE_KEY = 'art_atelier_db_v1';

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function generateReceiptNo(existingOrders) {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `ART-${yy}${mm}-`;

  const maxSeq = existingOrders.reduce((max, order) => {
    if (!order.receiptNo?.startsWith(prefix)) return max;
    const seq = Number(order.receiptNo.slice(prefix.length));
    return Number.isFinite(seq) && seq > max ? seq : max;
  }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

function readRawStore() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.customers) || !Array.isArray(parsed.orders)) {
    throw new Error('Struktur data lokal tidak valid.');
  }
  return parsed;
}

function writeRawStore(data) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Repository contract over localStorage; swap methods here when migrating to REST or Supabase.
export const atelierStorage = {
  async loadAll() {
    const existing = readRawStore();
    if (existing) {
      return existing;
    }
    const seeded = createSeedData();
    writeRawStore(seeded);
    return seeded;
  },

  async saveSnapshot(snapshot) {
    writeRawStore(snapshot);
    return snapshot;
  },

  async resetToSeedData() {
    const seeded = createSeedData();
    writeRawStore(seeded);
    return seeded;
  },

  createCustomerRecord(payload) {
    return {
      id: generateId('cust'),
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      address: payload.address.trim(),
      measurements: {
        ld: String(payload.measurements?.ld ?? '').trim(),
        lp: String(payload.measurements?.lp ?? '').trim(),
        lpg: String(payload.measurements?.lpg ?? '').trim(),
        lb: String(payload.measurements?.lb ?? '').trim(),
        pl: String(payload.measurements?.pl ?? '').trim(),
        pb: String(payload.measurements?.pb ?? '').trim(),
        pc: String(payload.measurements?.pc ?? '').trim(),
        notes: String(payload.measurements?.notes ?? '').trim(),
      },
      createdAt: toISODate(),
    };
  },

  createOrderRecord(payload, existingOrders) {
    const totalPrice = Math.max(0, Number(payload.totalPrice) || 0);
    const depositAmount = Math.min(
      totalPrice,
      Math.max(0, Number(payload.depositAmount) || 0)
    );

    return {
      id: generateId('ord'),
      receiptNo: generateReceiptNo(existingOrders),
      customerId: payload.customerId,
      garmentType: payload.garmentType,
      notes: payload.notes.trim(),
      entryDate: payload.entryDate || toISODate(),
      deadlineDate: payload.deadlineDate,
      status: payload.status || 'Diukur',
      totalPrice,
      depositAmount,
    };
  },
};
