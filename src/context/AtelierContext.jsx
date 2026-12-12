import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { atelierStorage } from '../services/atelierStorage';
import { getNextStatus } from '../utils/constants';
import { exportBackupJSON, exportOrdersCSV } from '../utils/exporters';

const AtelierContext = createContext(null);

export function AtelierProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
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
    async (nextCustomers, nextOrders) => {
      try {
        await atelierStorage.saveSnapshot({
          customers: nextCustomers,
          orders: nextOrders,
        });
        setCustomers(nextCustomers);
        setOrders(nextOrders);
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
      const ok = await persistSnapshot(nextCustomers, orders);
      if (ok) {
        addToast(`Pelanggan ${newCustomer.name} berhasil ditambahkan.`);
        return newCustomer;
      }
      return null;
    },
    [customers, orders, persistSnapshot, addToast]
  );

  const updateCustomer = useCallback(
    async (customerId, payload) => {
      const nextCustomers = customers.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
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
            }
          : customer
      );
      const ok = await persistSnapshot(nextCustomers, orders);
      if (ok) {
        addToast(`Data dan ukuran ${payload.name.trim()} berhasil diperbarui.`);
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
  );

  const deleteCustomer = useCallback(
    async (customerId) => {
      const target = customers.find((c) => c.id === customerId);
      const nextCustomers = customers.filter((c) => c.id !== customerId);
      const nextOrders = orders.filter((o) => o.customerId !== customerId);
      const ok = await persistSnapshot(nextCustomers, nextOrders);
      if (ok && target) {
        addToast(`Pelanggan ${target.name} dan riwayat pesanannya dihapus.`);
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
  );

  const addOrder = useCallback(
    async (payload) => {
      const newOrder = atelierStorage.createOrderRecord(payload, orders);
      const nextOrders = [newOrder, ...orders];
      const ok = await persistSnapshot(customers, nextOrders);
      if (ok) {
        addToast(`Pesanan ${newOrder.receiptNo} berhasil dicatat.`);
        return newOrder;
      }
      return null;
    },
    [customers, orders, persistSnapshot, addToast]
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
              notes: payload.notes.trim(),
              entryDate: payload.entryDate,
              deadlineDate: payload.deadlineDate,
              status: payload.status,
              totalPrice,
              depositAmount,
            }
          : order
      );
      const ok = await persistSnapshot(customers, nextOrders);
      if (ok) {
        addToast('Detail pesanan berhasil diperbarui.');
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
  );

  const deleteOrder = useCallback(
    async (orderId) => {
      const target = orders.find((o) => o.id === orderId);
      const nextOrders = orders.filter((o) => o.id !== orderId);
      const ok = await persistSnapshot(customers, nextOrders);
      if (ok && target) {
        addToast(`Pesanan ${target.receiptNo} berhasil dihapus.`);
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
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
      const ok = await persistSnapshot(customers, nextOrders);
      if (ok) {
        addToast(`${target.receiptNo} diperbarui ke tahap ${nextStatus}.`);
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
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
      const ok = await persistSnapshot(customers, nextOrders);
      if (ok) {
        addToast(`Pembayaran ${target.receiptNo} ditandai lunas.`);
      }
      return ok;
    },
    [customers, orders, persistSnapshot, addToast]
  );

  const resetSeedData = useCallback(async () => {
    try {
      const seeded = await atelierStorage.resetToSeedData();
      setCustomers(seeded.customers);
      setOrders(seeded.orders);
      setError(null);
      addToast('Data contoh awal berhasil dipulihkan.');
      return true;
    } catch {
      addToast('Gagal memulihkan data awal.', 'error');
      return false;
    }
  }, [addToast]);

  const handleExportJSON = useCallback(() => {
    const filename = exportBackupJSON({ customers, orders });
    addToast(`Cadangan JSON tersimpan (${filename}).`);
  }, [customers, orders, addToast]);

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
      customerMap,
      loading,
      error,
      toasts,
      dismissToast,
      reloadData: loadData,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addOrder,
      updateOrder,
      deleteOrder,
      advanceOrderStatus,
      markOrderPaid,
      resetSeedData,
      handleExportJSON,
      handleExportCSV,
    }),
    [
      customers,
      orders,
      customerMap,
      loading,
      error,
      toasts,
      dismissToast,
      loadData,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addOrder,
      updateOrder,
      deleteOrder,
      advanceOrderStatus,
      markOrderPaid,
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
