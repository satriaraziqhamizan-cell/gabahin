import React, { useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  Calculator,
  CalendarPlus,
  FileBarChart2,
  Flame,
  Home,
  LogOut,
  Menu,
  QrCode,
  Settings,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { ScreenId, UserRole } from '../types/gabahin';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: ScreenId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  petani: [
    { id: 'beranda_petani', label: 'Beranda Petani', shortLabel: 'Beranda', icon: Home },
    { id: 'pesan_antrean', label: 'Pesan Antrean', shortLabel: 'Antrean', icon: CalendarPlus },
    { id: 'dasbor_sesi', label: 'Dasbor Sesi', shortLabel: 'Dasbor', icon: Activity },
    { id: 'paspor_mutu', label: 'Paspor Mutu', shortLabel: 'Paspor', icon: QrCode },
    { id: 'kalkulator_ekonomi', label: 'Kalkulator Ekonomi', shortLabel: 'Hitung', icon: Calculator },
    { id: 'notifikasi_riwayat', label: 'Notifikasi & Riwayat', shortLabel: 'Riwayat', icon: Bell },
    { id: 'edukasi', label: 'Edukasi & Asisten', shortLabel: 'Edukasi', icon: BookOpen },
  ],
  operator: [
    { id: 'konsol_operator', label: 'Konsol Operator', shortLabel: 'Konsol', icon: Sliders },
    { id: 'dasbor_sesi', label: 'Dasbor Sesi', shortLabel: 'Dasbor', icon: Activity },
    { id: 'bank_sekam', label: 'Bank Sekam', shortLabel: 'Sekam', icon: Flame },
    { id: 'paspor_mutu', label: 'Paspor Mutu', shortLabel: 'Paspor', icon: QrCode },
    { id: 'notifikasi_riwayat', label: 'Notifikasi & Riwayat', shortLabel: 'Riwayat', icon: Bell },
    { id: 'edukasi', label: 'Edukasi & Asisten', shortLabel: 'Edukasi', icon: BookOpen },
  ],
  admin: [
    { id: 'laporan_koperasi', label: 'Laporan Koperasi', shortLabel: 'Laporan', icon: FileBarChart2 },
    { id: 'pengaturan_admin', label: 'Pengaturan Admin', shortLabel: 'Atur', icon: Settings },
    { id: 'dasbor_sesi', label: 'Dasbor Sesi', shortLabel: 'Dasbor', icon: Activity },
    { id: 'bank_sekam', label: 'Bank Sekam', shortLabel: 'Sekam', icon: Flame },
    { id: 'paspor_mutu', label: 'Paspor Mutu', shortLabel: 'Paspor', icon: QrCode },
    { id: 'kalkulator_ekonomi', label: 'Kalkulator Ekonomi', shortLabel: 'Hitung', icon: Calculator },
    { id: 'notifikasi_riwayat', label: 'Notifikasi & Riwayat', shortLabel: 'Riwayat', icon: Bell },
    { id: 'edukasi', label: 'Edukasi & Asisten', shortLabel: 'Edukasi', icon: BookOpen },
  ],
  pembeli: [
    { id: 'verifikasi_paspor', label: 'Verifikasi Paspor', shortLabel: 'Verifikasi', icon: ShieldCheck },
    { id: 'edukasi', label: 'Panduan Paspor', shortLabel: 'Panduan', icon: BookOpen },
  ],
};

const ROLE_LABEL: Record<UserRole, string> = {
  petani: 'Petani',
  operator: 'Operator Pengering',
  admin: 'Pengurus Koperasi',
  pembeli: 'Pembeli / Penggilingan',
};

const GRID_COLS_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, activeRole, activeUser, activeScreen, setActiveScreen, keluarPeran } = useGabahin();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!activeRole || activeScreen === 'masuk') {
    return (
      <div className="min-h-screen bg-page text-ink">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <OfflineIndicator />
          {children}
        </div>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[activeRole] ?? NAV_BY_ROLE.petani;
  const showMenuButton = navItems.length > 4;
  const mobilePrimaryItems = showMenuButton ? navItems.slice(0, 3) : navItems;
  const mobileColCount = showMenuButton ? 4 : Math.max(1, mobilePrimaryItems.length);
  const mobileGridClass = GRID_COLS_CLASS[mobileColCount] ?? 'grid-cols-4';
  const hasNotificationsMenu = navItems.some((item) => item.id === 'notifikasi_riwayat');
  const unreadCount = hasNotificationsMenu
    ? state.notifications.filter((n) => !n.dibaca).length
    : 0;
  const activeItem = navItems.find((i) => i.id === activeScreen);
  const headerTitle =
    activeItem?.label ??
    (activeScreen === 'verifikasi_paspor' ? 'Verifikasi Paspor' : 'GABAHIN');
  const isDrawerScreenActive =
    showMenuButton &&
    !mobilePrimaryItems.some((i) => i.id === activeScreen) &&
    navItems.some((i) => i.id === activeScreen);

  const handleNavigate = (id: ScreenId) => {
    setActiveScreen(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-page text-ink lg:flex">
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-border lg:bg-surface">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <img
            src="/assets/aistudio/Logo_Gabahin__Lumbung_Padi_Pintar_ef8b32bf.png"
            alt="Logo GABAHIN"
            className="h-10 w-10 rounded-control border border-border bg-surface object-contain p-1"
          />
          <div className="min-w-0">
            <p className="text-lg font-bold tracking-tight text-ink">GABAHIN</p>
            <p className="truncate text-sm text-muted">{ROLE_LABEL[activeRole]}</p>
          </div>
        </div>

        <div className="border-b border-border bg-surface-muted px-5 py-3">
          <p className="text-sm text-muted">Masuk sebagai</p>
          <p className="truncate text-base font-semibold text-ink">{activeUser.nama}</p>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            const badge = item.id === 'notifikasi_riwayat' && unreadCount > 0 ? unreadCount : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-control px-3.5 py-2.5 text-left text-base transition ${
                  isActive
                    ? 'bg-accent font-semibold text-on-accent'
                    : 'font-medium text-ink hover:bg-surface-muted'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-md px-2 py-0.5 text-sm font-semibold tabular-nums ${
                      isActive
                        ? 'bg-surface/20 text-on-accent'
                        : 'bg-danger-bg text-danger'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border p-4">
          <PWAInstallButton />
          <button
            type="button"
            onClick={keluarPeran}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink transition hover:bg-surface-muted"
          >
            <LogOut className="h-5 w-5 shrink-0 text-muted" />
            <span>Ganti Peran</span>
          </button>
        </div>
      </aside>

      {/* Kolom Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col bg-surface-muted">
        {/* Top App Bar ringkas */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-surface px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/assets/aistudio/Logo_Gabahin__Lumbung_Padi_Pintar_ef8b32bf.png"
              alt="Logo GABAHIN"
              className="h-9 w-9 rounded-control border border-border bg-surface object-contain p-0.5 lg:hidden"
            />
            <span className="truncate text-lg font-semibold text-ink whitespace-nowrap">
              {headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block lg:hidden">
              <PWAInstallButton />
            </div>
            <button
              type="button"
              onClick={keluarPeran}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-control border border-border-strong bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:bg-surface-muted whitespace-nowrap shrink-0 lg:hidden"
            >
              <LogOut className="h-4 w-4 shrink-0 text-muted" />
              <span>Ganti Peran</span>
            </button>
            <span className="hidden text-sm text-muted lg:inline whitespace-nowrap">
              {activeUser.nama} · {ROLE_LABEL[activeRole]}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-6 sm:px-6 lg:px-8 lg:pb-10">
          <OfflineIndicator />
          {children}
        </main>
      </div>

      {/* Navigasi Bawah Ponsel */}
      <nav
        aria-label="Navigasi ponsel"
        className={`no-print fixed bottom-0 left-0 right-0 z-40 grid ${mobileGridClass} border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden`}
      >
        {mobilePrimaryItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`-mt-px flex h-16 min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-1 text-sm transition ${
                isActive
                  ? 'border-accent font-bold text-accent'
                  : 'border-transparent font-medium text-muted'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`} />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </button>
          );
        })}

        {showMenuButton && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={
              unreadCount > 0 ? `Menu, ${unreadCount} notifikasi belum dibaca` : 'Menu'
            }
            className={`-mt-px flex h-16 min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-1 text-sm transition ${
              isDrawerScreenActive
                ? 'border-accent font-bold text-accent'
                : 'border-transparent font-medium text-muted'
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <Menu
                className={`h-5 w-5 shrink-0 ${
                  isDrawerScreenActive ? 'text-accent' : 'text-muted'
                }`}
              />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-xs font-semibold leading-none text-on-accent tabular-nums"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </span>
            <span className="max-w-full truncate">Menu</span>
          </button>
        )}
      </nav>

      {/* Laci Menu Lengkap Ponsel */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-end bg-ink/45 lg:hidden">
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-card border-t border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-ink">Menu {ROLE_LABEL[activeRole]}</p>
                <p className="text-sm text-muted">{activeUser.nama}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-control border border-border-strong bg-surface text-ink hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeScreen === item.id;
                const badge =
                  item.id === 'notifikasi_riwayat' && unreadCount > 0 ? unreadCount : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-control px-4 py-3 text-base ${
                      isActive
                        ? 'bg-accent font-semibold text-on-accent'
                        : 'border border-border bg-surface font-medium text-ink hover:bg-surface-muted'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {badge !== null && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-sm font-semibold tabular-nums ${
                          isActive ? 'bg-surface/20 text-on-accent' : 'bg-danger-bg text-danger'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-2">
                <PWAInstallButton />
              </div>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  keluarPeran();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-semibold text-danger"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span>Keluar / Ganti Peran</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
