import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message ?? 'Terjadi kesalahan tampilan.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-page p-6 text-ink">
          <div className="max-w-md rounded-card border border-border bg-surface p-6 text-center">
            <h1 className="text-lg font-semibold text-danger">Terjadi Gangguan Saat Memuat</h1>
            <p className="mt-2 text-base text-muted">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  window.localStorage.removeItem('gabahin_app_state_v1');
                } catch {
                  // Abaikan
                }
                window.location.reload();
              }}
              className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

try {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    // Bersihkan service worker lama jika sempat terpasang dengan skrip dev bermasalah
    if (import.meta.env.DEV) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          regs.forEach((reg) => {
            reg.unregister().catch(() => {});
          });
        })
        .catch(() => {});
    } else {
      registerSW({
        immediate: true,
        onRegisterError: () => {
          // Abaikan kegagalan SW agar aplikasi tetap berjalan normal
        },
      });
    }
  }
} catch {
  // Jangan biarkan registrasi SW menghalangi render aplikasi
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
);
