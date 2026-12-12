import { useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { ATELIER_INFO } from '../../utils/constants';
import { useAtelier } from '../../context/AtelierContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'orders', label: 'Pesanan', shortLabel: 'Pesanan', icon: ClipboardList },
  { id: 'customers', label: 'Pelanggan & Ukuran', shortLabel: 'Pelanggan', icon: Users },
];

export function AppShell({
  activePage,
  onNavigate,
  onNewOrder,
  onRequestReset,
  children,
}) {
  const { orders, customers, handleExportJSON, handleExportCSV } = useAtelier();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuTriggerRef = useRef(null);
  const drawerCloseRef = useRef(null);

  const activeOrderCount = orders.filter((o) => o.status !== 'Diambil').length;

  useEffect(() => {
    if (!drawerOpen) return;
    drawerCloseRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        menuTriggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    menuTriggerRef.current?.focus();
  };

  return (
    <div className="min-h-dvh bg-linen text-ink">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Desktop Atelier Sidebar */}
      <aside
        aria-label="Navigasi utama rumah jahit"
        className={`no-print fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-thread bg-silk transition-[width] duration-200 lg:flex ${
          sidebarCollapsed ? 'w-[80px]' : 'w-[264px]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-5 pb-4">
          <div className={`min-w-0 ${sidebarCollapsed ? 'mx-auto text-center' : ''}`}>
            <span className="block font-display text-2xl font-semibold tracking-tight text-ink">
              {ATELIER_INFO.name}
            </span>
            {!sidebarCollapsed && (
              <span className="mt-0.5 block truncate text-xs font-medium text-ink-soft">
                {ATELIER_INFO.tagline}
              </span>
            )}
          </div>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-expanded={!sidebarCollapsed}
              aria-label="Ciutkan bilah samping"
              title="Ciutkan bilah samping"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper/70 hover:text-ink"
            >
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center pb-3">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-expanded={!sidebarCollapsed}
              aria-label="Perluas bilah samping"
              title="Perluas bilah samping"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper/70 hover:text-ink"
            >
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="stitch-rule mx-4" aria-hidden="true" />

        <div className="px-3 pt-4">
          <button
            type="button"
            onClick={onNewOrder}
            aria-label={sidebarCollapsed ? 'Catat pesanan baru' : undefined}
            title={sidebarCollapsed ? 'Catat pesanan baru' : undefined}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-brand px-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover active:bg-[#0D352C] ${
              sidebarCollapsed ? 'px-0' : ''
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>Pesanan Baru</span>}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Menu halaman">
          {!sidebarCollapsed && (
            <p className="px-3 pb-2 text-xs font-semibold text-ink-soft">
              Operasional
            </p>
          )}
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const count =
                item.id === 'orders'
                  ? activeOrderCount
                  : item.id === 'customers'
                    ? customers.length
                    : null;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`relative flex min-h-11 w-full items-center rounded-lg px-3 text-sm transition-colors ${
                      sidebarCollapsed ? 'justify-center px-0' : 'justify-between gap-3'
                    } ${
                      isActive
                        ? 'bg-paper font-semibold text-emerald-deep shadow-xs ring-1 ring-thread'
                        : 'font-medium text-ink-muted hover:bg-paper/60 hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute top-2 bottom-2 left-0 w-1 rounded-r bg-emerald-brand"
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          isActive ? 'text-emerald-brand' : 'text-ink-muted'
                        }`}
                        aria-hidden="true"
                      />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && count !== null && (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-xs tabular-nums ${
                          isActive
                            ? 'bg-emerald-soft text-emerald-deep'
                            : 'bg-linen text-ink-soft'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="stitch-rule my-5 mx-1" aria-hidden="true" />

          {!sidebarCollapsed && (
            <p className="px-3 pb-2 text-xs font-semibold text-ink-soft">
              Cadangan Data
            </p>
          )}
          <div className="space-y-1">
            <button
              type="button"
              onClick={handleExportJSON}
              aria-label={sidebarCollapsed ? 'Ekspor backup JSON' : undefined}
              title={sidebarCollapsed ? 'Ekspor backup JSON' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-paper/60 hover:text-ink ${
                sidebarCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              <Download className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Ekspor JSON</span>}
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              aria-label={sidebarCollapsed ? 'Ekspor pesanan ke CSV' : undefined}
              title={sidebarCollapsed ? 'Ekspor pesanan ke CSV' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-paper/60 hover:text-ink ${
                sidebarCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              <FileSpreadsheet className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Ekspor CSV Pesanan</span>}
            </button>
            <button
              type="button"
              onClick={onRequestReset}
              aria-label={sidebarCollapsed ? 'Pulihkan data contoh' : undefined}
              title={sidebarCollapsed ? 'Pulihkan data contoh' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-paper/60 hover:text-ink ${
                sidebarCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              <RotateCcw className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Reset Data Contoh</span>}
            </button>
          </div>
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-thread px-4 py-3 text-xs text-ink-soft">
            <p className="font-medium text-ink">{ATELIER_INFO.address}</p>
            <p className="mt-0.5 font-mono">{ATELIER_INFO.phone}</p>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header className="no-print sticky top-0 z-20 border-b border-thread bg-paper/95 backdrop-blur-xs lg:hidden">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-2xl font-semibold tracking-tight text-ink">
              {ATELIER_INFO.name}
            </span>
            <span className="hidden text-xs font-medium text-ink-soft sm:inline">
              {ATELIER_INFO.tagline}
            </span>
          </div>

          {/* Tablet inline navigation (md to lg) */}
          <nav
            aria-label="Navigasi tablet"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-emerald-soft font-semibold text-emerald-deep'
                      : 'font-medium text-ink-muted hover:bg-silk hover:text-ink'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNewOrder}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover active:bg-[#0D352C]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Pesanan Baru</span>
              <span className="sm:hidden">Pesanan</span>
            </button>
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-data-drawer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-thread-strong bg-paper px-3 text-sm font-medium text-ink transition-colors hover:bg-silk"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Data Drawer */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-40 flex justify-end bg-ink/40 lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <div
            id="mobile-data-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu data dan cadangan"
            className="flex h-full w-full max-w-xs flex-col border-l border-thread bg-paper p-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-thread pb-4">
              <div>
                <span className="font-display text-xl font-semibold text-ink">
                  {ATELIER_INFO.name}
                </span>
                <p className="text-xs text-ink-soft">{ATELIER_INFO.tagline}</p>
              </div>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-silk hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-1">
              <p className="px-2 pb-1 text-xs font-semibold text-ink-soft">
                Halaman
              </p>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      closeDrawer();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm ${
                      isActive
                        ? 'bg-emerald-soft font-semibold text-emerald-deep'
                        : 'font-medium text-ink-muted hover:bg-silk hover:text-ink'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="stitch-rule my-5" aria-hidden="true" />

            <div className="space-y-1">
              <p className="px-2 pb-1 text-xs font-semibold text-ink-soft">
                Manajemen Data
              </p>
              <button
                type="button"
                onClick={() => {
                  handleExportJSON();
                  closeDrawer();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink hover:bg-silk"
              >
                <Download className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <span>Ekspor Backup JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportCSV();
                  closeDrawer();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink hover:bg-silk"
              >
                <FileSpreadsheet className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <span>Ekspor Pesanan CSV</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onRequestReset();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-terracotta-deep hover:bg-terracotta-soft"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Data Contoh</span>
              </button>
            </div>

            <div className="mt-auto border-t border-thread pt-4 text-xs text-ink-soft">
              <p className="font-medium text-ink">{ATELIER_INFO.address}</p>
              <p className="mt-0.5 font-mono">{ATELIER_INFO.phone}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Canvas */}
      <div
        className={`transition-[padding] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[80px]' : 'lg:pl-[264px]'
        }`}
      >
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 sm:pt-7 md:pb-10 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (< md) */}
      <nav
        aria-label="Navigasi bawah seluler"
        className="no-print fixed right-0 bottom-0 left-0 z-20 border-t border-thread bg-paper md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-xs transition-colors ${
                  isActive
                    ? 'font-semibold text-emerald-deep'
                    : 'font-medium text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 right-4 left-4 h-0.5 rounded-b bg-emerald-brand"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? 'text-emerald-brand' : 'text-ink-muted'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
