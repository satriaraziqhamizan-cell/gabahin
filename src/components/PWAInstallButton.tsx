import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink transition hover:bg-surface-muted whitespace-nowrap shrink-0"
      >
        <Download className="h-5 w-5 shrink-0 text-accent" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink transition hover:bg-surface-muted whitespace-nowrap shrink-0"
        >
          <Download className="h-5 w-5 shrink-0 text-accent" />
          <span>Pasang di iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-md rounded-card border border-border bg-surface p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="text-lg font-semibold text-ink">
                  Pasang GABAHIN di Layar Utama
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan pemasangan"
                  className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-control border border-border-strong text-ink hover:bg-surface-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-base text-ink">
                <li>1. Ketuk tombol Bagikan pada bilah bawah Safari.</li>
                <li>2. Gulir ke bawah lalu pilih Tambah ke Layar Utama.</li>
                <li>3. Ketuk Tambah di pojok kanan atas.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-control bg-accent px-4 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print mb-4 flex items-center gap-2.5 rounded-control border border-warn-border bg-warn-bg px-3.5 py-2 text-sm font-medium text-warn"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-warn" />
      <span>Mode luring aktif. Data tersimpan aman di perangkat Anda.</span>
    </div>
  );
};
