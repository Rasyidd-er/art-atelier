import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  atelierStorage,
  loadUserPrefs,
  saveUserPrefs,
} from '../services/atelierStorage';
import { getNextStatus } from '../utils/constants';
import { exportBackupJSON, exportOrdersCSV } from '../utils/exporters';
import { normalizeWhatsAppNumber } from '../utils/formatters';

const AtelierContext = createContext(null);

export function AtelierProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showcaseItems, setShowcaseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [reducedMotionOverride, setReducedMotionOverride] = useState(
    () => loadUserPrefs().reducedMotion
  );

  const toggleReducedMotion = useCallback(() => {
    setReducedMotionOverride((prev) => {
      const next = !prev;
      saveUserPrefs({ reducedMotion: next });
      return next;
    });
  }, []);

  const addToast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await atelierStorage.loadAll();
      setCustomers(data.customers);
      setOrders(data.orders);
      setShowcaseItems(data.showcaseItems || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal membaca data penyimpanan lokal.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const persistSnapshot = useCallback(
    async (nextCustomers, nextOrders, nextShowcase) => {
      try {
        await atelierStorage.saveSnapshot({
          customers: nextCustomers,
          orders: nextOrders,
          showcaseItems: nextShowcase,
        });
        setCustomers(nextCustomers);
        setOrders(nextOrders);
        setShowcaseItems(nextShowcase);
        setError(null);
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal menyimpan perubahan ke penyimpanan lokal.';
        setError(message);
        addToast(message, 'error');
        return false;
      }
    },
    [addToast]
  );

  const addCustomer = useCallback(
    async (payload) => {
      const newCustomer = atelierStorage.createCustomerRecord(payload);
      const nextCustomers = [newCustomer, ...customers];
      const ok = await persistSnapshot(nextCustomers, orders, showcaseItems);
      if (ok) {
        addToast(`Pelanggan ${newCustomer.name} berhasil ditambahkan.`);
        return newCustomer;
      }
      return null;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const updateCustomer = useCallback(
    async (customerId, payload) => {
      const nextCustomers = customers.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
              name: payload.name.trim(),
              phone: payload.phone.trim(),
              address: (payload.address || '').trim(),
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
            }
          : customer
      );
      const ok = await persistSnapshot(nextCustomers, orders, showcaseItems);
      if (ok) {
        addToast(`Data dan ukuran ${payload.name.trim()} berhasil diperbarui.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const deleteCustomer = useCallback(
    async (customerId) => {
      const target = customers.find((c) => c.id === customerId);
      const nextCustomers = customers.filter((c) => c.id !== customerId);
      const nextOrders = orders.filter((o) => o.customerId !== customerId);
      const ok = await persistSnapshot(nextCustomers, nextOrders, showcaseItems);
      if (ok && target) {
        addToast(`Pelanggan ${target.name} dan riwayat pesanannya dihapus.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const addOrder = useCallback(
    async (payload) => {
      const newOrder = atelierStorage.createOrderRecord(payload, orders);
      const nextOrders = [newOrder, ...orders];
      const ok = await persistSnapshot(customers, nextOrders, showcaseItems);
      if (ok) {
        addToast(`Pesanan ${newOrder.receiptNo} berhasil dicatat.`);
        return newOrder;
      }
      return null;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  // Public customer booking without login: reuses existing customer by WA or creates a new one.
  const submitCustomerBooking = useCallback(
    async (payload) => {
      const normalizedPhone = normalizeWhatsAppNumber(payload.phone);
      const existingCustomer = customers.find(
        (c) => normalizeWhatsAppNumber(c.phone) === normalizedPhone
      );

      let activeCustomer = existingCustomer;
      let nextCustomers = customers;

      if (existingCustomer) {
        const mergedMeasurements = {
          ...existingCustomer.measurements,
          ...Object.fromEntries(
            Object.entries(payload.measurements || {}).filter(
              ([, val]) => String(val ?? '').trim() !== ''
            )
          ),
        };
        activeCustomer = {
          ...existingCustomer,
          name: payload.name.trim() || existingCustomer.name,
          address: (payload.address || '').trim() || existingCustomer.address,
          measurements: mergedMeasurements,
        };
        nextCustomers = customers.map((c) =>
          c.id === existingCustomer.id ? activeCustomer : c
        );
      } else {
        activeCustomer = atelierStorage.createCustomerRecord({
          name: payload.name,
          phone: payload.phone,
          address: payload.address || '',
          measurements: payload.measurements || {},
        });
        nextCustomers = [activeCustomer, ...customers];
      }

      const newOrder = atelierStorage.createOrderRecord(
        {
          customerId: activeCustomer.id,
          garmentType: payload.garmentType,
          notes: payload.notes || '',
          entryDate: payload.entryDate,
          deadlineDate: payload.deadlineDate,
          status: 'Diukur',
          totalPrice: payload.totalPrice || 0,
          depositAmount: 0,
          source: 'pelanggan',
          showcaseId: payload.showcaseId || null,
        },
        orders
      );

      const nextOrders = [newOrder, ...orders];
      const ok = await persistSnapshot(nextCustomers, nextOrders, showcaseItems);
      if (ok) {
        addToast(
          `Pesanan ${newOrder.receiptNo} tercatat. Silakan konfirmasi via WhatsApp.`
        );
        return { order: newOrder, customer: activeCustomer };
      }
      return null;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const updateOrder = useCallback(
    async (orderId, payload) => {
      const totalPrice = Math.max(0, Number(payload.totalPrice) || 0);
      const depositAmount = Math.min(
        totalPrice,
        Math.max(0, Number(payload.depositAmount) || 0)
      );

      const nextOrders = orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              customerId: payload.customerId,
              garmentType: payload.garmentType,
              notes: (payload.notes || '').trim(),
              entryDate: payload.entryDate,
              deadlineDate: payload.deadlineDate,
              status: payload.status,
              totalPrice,
              depositAmount,
            }
          : order
      );
      const ok = await persistSnapshot(customers, nextOrders, showcaseItems);
      if (ok) {
        addToast('Detail pesanan berhasil diperbarui.');
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const deleteOrder = useCallback(
    async (orderId) => {
      const target = orders.find((o) => o.id === orderId);
      const nextOrders = orders.filter((o) => o.id !== orderId);
      const ok = await persistSnapshot(customers, nextOrders, showcaseItems);
      if (ok && target) {
        addToast(`Pesanan ${target.receiptNo} berhasil dihapus.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const advanceOrderStatus = useCallback(
    async (orderId) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return false;
      const nextStatus = getNextStatus(target.status);
      if (!nextStatus) return false;

      const nextOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      );
      const ok = await persistSnapshot(customers, nextOrders, showcaseItems);
      if (ok) {
        addToast(`${target.receiptNo} diperbarui ke tahap ${nextStatus}.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const markOrderPaid = useCallback(
    async (orderId) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return false;

      const nextOrders = orders.map((order) =>
        order.id === orderId
          ? { ...order, depositAmount: order.totalPrice }
          : order
      );
      const ok = await persistSnapshot(customers, nextOrders, showcaseItems);
      if (ok) {
        addToast(`Pembayaran ${target.receiptNo} ditandai lunas.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const addShowcaseItem = useCallback(
    async (payload) => {
      const created = atelierStorage.createShowcaseRecord(payload);
      const nextShowcase = [created, ...showcaseItems];
      const ok = await persistSnapshot(customers, orders, nextShowcase);
      if (ok) {
        addToast(`Karya "${created.title}" ditambahkan ke etalase.`);
        return created;
      }
      return null;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const updateShowcaseItem = useCallback(
    async (itemId, payload) => {
      const nextShowcase = showcaseItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              title: payload.title.trim(),
              category: payload.category || payload.garmentType || item.category,
              garmentType:
                payload.garmentType || payload.category || item.garmentType,
              imageUrl: payload.imageUrl || item.imageUrl,
              fabric: (payload.fabric || '').trim(),
              estimatedDays: Math.max(1, Number(payload.estimatedDays) || 7),
              startingPrice: Math.max(0, Number(payload.startingPrice) || 0),
              tailorNotes: (payload.tailorNotes || '').trim(),
              tailorName: (payload.tailorName || item.tailorName).trim(),
              featured: Boolean(payload.featured),
              published: payload.published !== false,
            }
          : item
      );
      const ok = await persistSnapshot(customers, orders, nextShowcase);
      if (ok) {
        addToast(`Karya "${payload.title.trim()}" berhasil diperbarui.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const toggleShowcasePublished = useCallback(
    async (itemId) => {
      const target = showcaseItems.find((item) => item.id === itemId);
      if (!target) return false;
      const nextPublished = !target.published;
      const nextShowcase = showcaseItems.map((item) =>
        item.id === itemId ? { ...item, published: nextPublished } : item
      );
      const ok = await persistSnapshot(customers, orders, nextShowcase);
      if (ok) {
        addToast(
          nextPublished
            ? `"${target.title}" kini tampil di etalase pelanggan.`
            : `"${target.title}" disembunyikan dari etalase pelanggan.`
        );
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const deleteShowcaseItem = useCallback(
    async (itemId) => {
      const target = showcaseItems.find((item) => item.id === itemId);
      const nextShowcase = showcaseItems.filter((item) => item.id !== itemId);
      const ok = await persistSnapshot(customers, orders, nextShowcase);
      if (ok && target) {
        addToast(`Karya "${target.title}" dihapus dari galeri.`);
      }
      return ok;
    },
    [customers, orders, showcaseItems, persistSnapshot, addToast]
  );

  const resetSeedData = useCallback(async () => {
    try {
      const seeded = await atelierStorage.resetToSeedData();
      setCustomers(seeded.customers);
      setOrders(seeded.orders);
      setShowcaseItems(seeded.showcaseItems || []);
      setError(null);
      addToast('Data contoh awal berhasil dipulihkan.');
      return true;
    } catch {
      addToast('Gagal memulihkan data awal.', 'error');
      return false;
    }
  }, [addToast]);

  const handleExportJSON = useCallback(() => {
    const filename = exportBackupJSON({ customers, orders, showcaseItems });
    addToast(`Cadangan JSON tersimpan (${filename}).`);
  }, [customers, orders, showcaseItems, addToast]);

  const handleExportCSV = useCallback(() => {
    const filename = exportOrdersCSV(orders, customers);
    addToast(`Daftar pesanan CSV diekspor (${filename}).`);
  }, [orders, customers, addToast]);

  const customerMap = useMemo(
    () => new Map(customers.map((customer) => [customer.id, customer])),
    [customers]
  );

  const value = useMemo(
    () => ({
      customers,
      orders,
      showcaseItems,
      customerMap,
      loading,
      error,
      toasts,
      reducedMotionOverride,
      toggleReducedMotion,
      dismissToast,
      reloadData: loadData,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addOrder,
      submitCustomerBooking,
      updateOrder,
      deleteOrder,
      advanceOrderStatus,
      markOrderPaid,
      addShowcaseItem,
      updateShowcaseItem,
      toggleShowcasePublished,
      deleteShowcaseItem,
      resetSeedData,
      handleExportJSON,
      handleExportCSV,
    }),
    [
      customers,
      orders,
      showcaseItems,
      customerMap,
      loading,
      error,
      toasts,
      reducedMotionOverride,
      toggleReducedMotion,
      dismissToast,
      loadData,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addOrder,
      submitCustomerBooking,
      updateOrder,
      deleteOrder,
      advanceOrderStatus,
      markOrderPaid,
      addShowcaseItem,
      updateShowcaseItem,
      toggleShowcasePublished,
      deleteShowcaseItem,
      resetSeedData,
      handleExportJSON,
      handleExportCSV,
    ]
  );

  return (
    <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) {
    throw new Error('useAtelier harus digunakan di dalam AtelierProvider.');
  }
  return ctx;
}
