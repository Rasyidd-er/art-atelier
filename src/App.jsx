import { useState } from 'react';
import { AtelierProvider, useAtelier } from './context/AtelierContext';
import { AppShell } from './components/layout/AppShell';
import { ToastStack } from './components/layout/ToastStack';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { CustomersPage } from './pages/CustomersPage';
import { OrderFormModal } from './components/orders/OrderFormModal';
import { CustomerFormModal } from './components/customers/CustomerFormModal';
import { ReceiptModal } from './components/orders/ReceiptModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ErrorState, LoadingState } from './components/common/StateFeedback';

function AtelierWorkspace() {
  const {
    customers,
    orders,
    customerMap,
    loading,
    error,
    reloadData,
    addCustomer,
    updateCustomer,
    addOrder,
    updateOrder,
    resetSeedData,
  } = useAtelier();

  const [activePage, setActivePage] = useState('dashboard');
  const [orderStatusFilter, setOrderStatusFilter] = useState('Semua');

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [defaultOrderCustomerId, setDefaultOrderCustomerId] = useState('');

  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [returnToOrderAfterCustomer, setReturnToOrderAfterCustomer] =
    useState(false);

  const [receiptOrderId, setReceiptOrderId] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const activeReceiptOrder =
    orders.find((o) => o.id === receiptOrderId) || null;
  const activeReceiptCustomer = activeReceiptOrder
    ? customerMap.get(activeReceiptOrder.customerId) || null
    : null;

  const openNewOrder = (customerId = '') => {
    setEditingOrder(null);
    setDefaultOrderCustomerId(customerId);
    setOrderModalOpen(true);
  };

  const openEditOrder = (order) => {
    setEditingOrder(order);
    setDefaultOrderCustomerId(order.customerId);
    setOrderModalOpen(true);
  };

  const openNewCustomer = (fromOrderForm = false) => {
    setEditingCustomer(null);
    setReturnToOrderAfterCustomer(fromOrderForm);
    setCustomerModalOpen(true);
  };

  const openEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setReturnToOrderAfterCustomer(false);
    setCustomerModalOpen(true);
  };

  const handleNavigateOrdersWithStatus = (status = 'Semua') => {
    setOrderStatusFilter(status);
    setActivePage('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSubmit = async (payload) => {
    if (editingOrder) {
      await updateOrder(editingOrder.id, payload);
    } else {
      await addOrder(payload);
    }
  };

  const handleCustomerSubmit = async (payload) => {
    if (editingCustomer) {
      await updateCustomer(editingCustomer.id, payload);
      return;
    }

    const created = await addCustomer(payload);
    if (created && returnToOrderAfterCustomer) {
      setDefaultOrderCustomerId(created.id);
      setOrderModalOpen(true);
    }
    setReturnToOrderAfterCustomer(false);
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={(page) => {
        setActivePage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onNewOrder={() => openNewOrder()}
      onRequestReset={() => setResetConfirmOpen(true)}
    >
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={reloadData}
          onReset={resetSeedData}
        />
      ) : (
        <>
          {activePage === 'dashboard' && (
            <DashboardPage
              onNavigateOrders={handleNavigateOrdersWithStatus}
              onNewOrder={() => openNewOrder()}
              onOpenReceipt={(order) => setReceiptOrderId(order.id)}
            />
          )}

          {activePage === 'orders' && (
            <OrdersPage
              statusFilter={orderStatusFilter}
              onStatusFilterChange={setOrderStatusFilter}
              onNewOrder={() => openNewOrder()}
              onEditOrder={openEditOrder}
              onOpenReceipt={(order) => setReceiptOrderId(order.id)}
            />
          )}

          {activePage === 'customers' && (
            <CustomersPage
              onNewCustomer={() => openNewCustomer(false)}
              onEditCustomer={openEditCustomer}
              onCreateOrderForCustomer={(customerId) => openNewOrder(customerId)}
              onOpenReceipt={(order) => setReceiptOrderId(order.id)}
            />
          )}
        </>
      )}

      <OrderFormModal
        open={orderModalOpen}
        onClose={() => {
          setOrderModalOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={handleOrderSubmit}
        customers={customers}
        editingOrder={editingOrder}
        defaultCustomerId={defaultOrderCustomerId}
        onQuickAddCustomer={() => {
          setOrderModalOpen(false);
          openNewCustomer(true);
        }}
      />

      <CustomerFormModal
        open={customerModalOpen}
        onClose={() => {
          setCustomerModalOpen(false);
          setEditingCustomer(null);
          if (returnToOrderAfterCustomer) {
            setOrderModalOpen(true);
            setReturnToOrderAfterCustomer(false);
          }
        }}
        onSubmit={handleCustomerSubmit}
        editingCustomer={editingCustomer}
      />

      <ReceiptModal
        open={Boolean(activeReceiptOrder)}
        onClose={() => setReceiptOrderId(null)}
        order={activeReceiptOrder}
        customer={activeReceiptCustomer}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Pulihkan Data Contoh Awal?"
        message="Seluruh perubahan yang ada di browser saat ini akan diganti dengan 5 pelanggan dan 6 pesanan contoh awal."
        confirmLabel="Ya, Pulihkan Data"
        tone="primary"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={async () => {
          await resetSeedData();
          setResetConfirmOpen(false);
        }}
      />

      <ToastStack />
    </AppShell>
  );
}

export default function App() {
  return (
    <AtelierProvider>
      <AtelierWorkspace />
    </AtelierProvider>
  );
}
