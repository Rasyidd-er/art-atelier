import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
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
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Users,
  X,
} from 'lucide-react';
import { APP_ROLES, ATELIER_INFO } from '../../utils/constants';
import { useAtelier } from '../../context/AtelierContext';
import { SPRING_SHARED, SPRING_SNAPPY } from '../../utils/motion';

const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'orders', label: 'Pesanan', shortLabel: 'Pesanan', icon: ClipboardList },
  { id: 'customers', label: 'Pelanggan & Ukuran', shortLabel: 'Pelanggan', icon: Users },
];

const ROLE_ICONS = {
  pelanggan: Store,
  penjahit: Scissors,
  admin: ShieldCheck,
};

function RoleSwitcher({ activeRole, onRoleChange, layoutGroupId = 'top-role' }) {
  return (
    <LayoutGroup id={layoutGroupId}>
      <div
        role="tablist"
        aria-label="Pilih level akses aplikasi"
        className="inline-flex items-center rounded-xl border border-thread bg-linen p-1"
      >
        {APP_ROLES.map((role) => {
          const Icon = ROLE_ICONS[role.id];
          const isActive = activeRole === role.id;
          return (
            <button
              key={role.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onRoleChange(role.id)}
              className={`relative inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors sm:px-3.5 ${
                isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`role-pill-${layoutGroupId}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-emerald-brand"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10">{role.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

export function AppShell({
  activeRole,
  onRoleChange,
  activeAdminPage,
  onNavigateAdmin,
  onNewOrder,
  onRequestReset,
  children,
}) {
  const {
    orders,
    customers,
    reducedMotionOverride,
    toggleReducedMotion,
    handleExportJSON,
    handleExportCSV,
  } = useAtelier();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuTriggerRef = useRef(null);
  const drawerCloseRef = useRef(null);

  const activeOrderCount = orders.filter((o) => o.status !== 'Diambil').length;
  const isAdmin = activeRole === 'admin';

  useEffect(() => {
    if (!drawerOpen) return undefined;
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

      {/* Vintage Atelier Measuring Tape Accent Strip */}
      <div className="no-print tape-rule w-full bg-silk/70" aria-hidden="true" />

      {/* Desktop Sidebar (Admin level only so Pelanggan & Penjahit stay spacious) */}
      {isAdmin && (
        <aside
          aria-label="Navigasi utama admin"
          className={`no-print fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-thread bg-silk transition-[width] duration-200 lg:flex ${
            sidebarCollapsed ? 'w-[80px]' : 'w-[268px]'
          }`}
        >
          <div className="tape-rule w-full" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3.5">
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
            <motion.button
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              type="button"
              onClick={onNewOrder}
              aria-label={sidebarCollapsed ? 'Catat pesanan baru' : undefined}
              title={sidebarCollapsed ? 'Catat pesanan baru' : undefined}
              className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-brand px-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover ${
                sidebarCollapsed ? 'px-0' : ''
              }`}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Pesanan Baru</span>}
            </motion.button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Menu admin">
            {!sidebarCollapsed && (
              <p className="px-3 pb-2 text-xs font-semibold text-ink-soft">
                Operasional Admin
              </p>
            )}
            <ul className="space-y-1">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeAdminPage === item.id;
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
                      onClick={() => onNavigateAdmin(item.id)}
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
                        <motion.span
                          layoutId="admin-sidebar-active"
                          transition={SPRING_SNAPPY}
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
      )}

      {/* Main Column Wrapper */}
      <div
        className={`transition-[padding] duration-200 ${
          isAdmin ? (sidebarCollapsed ? 'lg:pl-[80px]' : 'lg:pl-[268px]') : ''
        }`}
      >
        {/* Unified Top Vintage Header Bar (visible across all roles & breakpoints) */}
        <header className="no-print sticky top-0 z-20 border-b border-thread bg-paper/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className={`flex items-center gap-3 ${isAdmin ? 'lg:hidden' : ''}`}>
              <div className="min-w-0">
                <span className="block font-display text-xl font-semibold leading-none tracking-tight text-ink sm:text-2xl">
                  {ATELIER_INFO.name}
                </span>
                <span className="mt-0.5 hidden text-[11px] font-medium text-ink-soft sm:block">
                  {ATELIER_INFO.tagline}
                </span>
              </div>
            </div>

            {isAdmin && (
              <div className="hidden items-center gap-2 lg:flex">
                <span className="font-mono text-xs font-semibold text-terracotta-deep">
                  LEVEL AKSES:
                </span>
              </div>
            )}

            {/* 3-Level Role Switcher */}
            <div className="order-3 flex w-full justify-center md:order-2 md:w-auto">
              <RoleSwitcher
                activeRole={activeRole}
                onRoleChange={onRoleChange}
                layoutGroupId="header-roles"
              />
            </div>

            {/* Right Controls: Reduced Motion toggle + Admin Quick Actions */}
            <div className="order-2 flex items-center gap-2 md:order-3">
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotionOverride}
                onClick={toggleReducedMotion}
                title="Aktifkan atau matikan mode kurangi animasi"
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  reducedMotionOverride
                    ? 'border-emerald-brand bg-emerald-soft text-emerald-deep'
                    : 'border-thread-strong bg-paper text-ink-muted hover:bg-silk hover:text-ink'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {reducedMotionOverride ? 'Gerakan: Minimal' : 'Gerakan: Penuh'}
                </span>
                <span className="sm:hidden">
                  {reducedMotionOverride ? 'Min' : 'Gerak'}
                </span>
              </button>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={onNewOrder}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-hover lg:hidden"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Pesanan</span>
                  </button>
                  <button
                    ref={menuTriggerRef}
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    aria-expanded={drawerOpen}
                    aria-controls="mobile-data-drawer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-thread-strong bg-paper px-3 text-xs font-semibold text-ink transition-colors hover:bg-silk lg:hidden"
                  >
                    <Menu className="h-4 w-4" aria-hidden="true" />
                    <span>Menu</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Tablet Admin Sub-Nav Bar (md to lg) */}
          {isAdmin && (
            <nav
              aria-label="Navigasi tablet admin"
              className="hidden border-t border-thread bg-linen/75 px-6 py-1.5 md:flex lg:hidden"
            >
              <div className="mx-auto flex w-full max-w-6xl items-center gap-2">
                {ADMIN_NAV_ITEMS.map((item) => {
                  const isActive = activeAdminPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigateAdmin(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex min-h-10 items-center rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-emerald-brand text-white'
                          : 'text-ink-muted hover:bg-silk hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </header>

        {/* Main Content Canvas */}
        <main
          id="main-content"
          tabIndex={-1}
          className={`mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:py-8 ${
            isAdmin ? 'pb-24 md:pb-12' : 'pb-12'
          }`}
        >
          {children}
        </main>

        {/* Vintage Footer (Pelanggan & Penjahit modes) */}
        {!isAdmin && (
          <footer className="no-print border-t border-thread bg-silk/60">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <div>
                <span className="font-display text-base font-semibold text-ink">
                  {ATELIER_INFO.name}
                </span>{' '}
                <span>({ATELIER_INFO.tagline})</span>
                <p className="mt-0.5">{ATELIER_INFO.address}</p>
              </div>
              <p className="font-mono text-ink">{ATELIER_INFO.phone}</p>
            </div>
          </footer>
        )}
      </div>

      {/* Mobile & Tablet Admin Data Drawer with Exit Animation */}
      <AnimatePresence>
        {drawerOpen && isAdmin && (
          <motion.div
            key="admin-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="no-print fixed inset-0 z-40 flex justify-end bg-ink/45 lg:hidden"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDrawer();
            }}
          >
            <motion.div
              id="mobile-data-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu admin dan cadangan data"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={SPRING_SHARED}
              className="flex h-full w-full max-w-xs flex-col border-l border-thread bg-paper p-5 shadow-2xl"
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
                  Halaman Admin
                </p>
                {ADMIN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeAdminPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigateAdmin(item.id);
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation (Admin mode < md) */}
      {isAdmin && (
        <nav
          aria-label="Navigasi bawah seluler admin"
          className="no-print fixed right-0 bottom-0 left-0 z-20 border-t border-thread bg-paper md:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="grid grid-cols-3">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeAdminPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateAdmin(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 text-xs transition-colors ${
                    isActive
                      ? 'font-semibold text-emerald-deep'
                      : 'font-medium text-ink-muted hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-bottom-indicator"
                      transition={SPRING_SNAPPY}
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
      )}
    </div>
  );
}
