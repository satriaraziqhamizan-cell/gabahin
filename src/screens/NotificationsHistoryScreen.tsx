import React, { useState } from 'react';
import { Bell, CheckCheck, History, QrCode } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { formatAngka, formatDurasiMenit } from '../utils/formulas';

export const NotificationsHistoryScreen: React.FC = () => {
  const {
    state,
    tandaiNotifikasiDibaca,
    tandaiSemuaNotifikasiDibaca,
    setActiveScreen,
    setSelectedPassportNumber,
    setSelectedSessionId,
  } = useGabahin();

  const [filterBelumDibaca, setFilterBelumDibaca] = useState(false);

  const daftarNotif = filterBelumDibaca
    ? state.notifications.filter((n) => !n.dibaca)
    : state.notifications;

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold text-ink">Notifikasi Aplikasi</h1>
            </div>
            <p className="mt-1 text-base text-muted">
              Peringatan target kadar air, suhu di luar ambang, stok sekam rendah, dan kesiapan
              antrean.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterBelumDibaca(!filterBelumDibaca)}
              className={`min-h-[48px] rounded-control px-4 py-2 text-base font-semibold ${
                filterBelumDibaca
                  ? 'bg-accent text-on-accent'
                  : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {filterBelumDibaca ? 'Tampilkan Semua' : 'Belum Dibaca Saja'}
            </button>
            <button
              type="button"
              onClick={tandaiSemuaNotifikasiDibaca}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <CheckCheck className="h-5 w-5 shrink-0 text-muted" />
              <span>Tandai Semua Dibaca</span>
            </button>
          </div>
        </div>

        <div className="mt-5 divide-y divide-border border-t border-border">
          {daftarNotif.length === 0 ? (
            <p className="py-5 text-base text-muted">
              Tidak ada notifikasi pada kategori ini.
            </p>
          ) : (
            daftarNotif.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center ${
                  !n.dibaca ? 'bg-warn-bg/60 px-3 -mx-3 rounded-control' : ''
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
                    <span>{n.judul}</span>
                    {!n.dibaca && (
                      <span className="text-sm font-semibold text-warn">· Baru</span>
                    )}
                  </div>
                  <p className="mt-1 text-base text-ink">{n.pesan}</p>
                  <p className="mt-1 text-sm text-muted">{n.waktu}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {n.tautanLayar && (
                    <button
                      type="button"
                      onClick={() => {
                        tandaiNotifikasiDibaca(n.id);
                        setActiveScreen(n.tautanLayar!);
                      }}
                      className="min-h-[48px] rounded-control bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover"
                    >
                      Buka Halaman
                    </button>
                  )}
                  {!n.dibaca && (
                    <button
                      type="button"
                      onClick={() => tandaiNotifikasiDibaca(n.id)}
                      className="min-h-[48px] rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
                    >
                      Tandai Dibaca
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-ink">Riwayat Sesi Pengeringan</h2>
        </div>

        <div className="mt-4 divide-y divide-border border-t border-border">
          {state.sessions.map((s) => {
            const pembacaanAkhir = s.pembacaan[s.pembacaan.length - 1];
            const paspor = state.passports.find((p) => p.sessionId === s.id);
            return (
              <div
                key={s.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-base font-semibold text-ink">
                    <span className="font-mono-code text-accent">{s.nomorAntrean}</span> ·{' '}
                    {s.namaPetani}
                  </p>
                  <p className="text-sm text-muted tabular-nums">
                    Awal {formatAngka(s.w0Kg, 0)} kg ({formatAngka(s.m0Persen, 1)}%) → Terakhir{' '}
                    {formatAngka(pembacaanAkhir?.beratKg ?? s.w0Kg, 1)} kg (
                    {formatAngka(pembacaanAkhir?.estimasiKadarAirPersen ?? s.m0Persen, 1)}%) ·{' '}
                    {formatDurasiMenit(pembacaanAkhir?.waktuMenit ?? 0)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSessionId(s.id);
                      setActiveScreen('dasbor_sesi');
                    }}
                    className="min-h-[48px] rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
                  >
                    Detail Sesi
                  </button>
                  {paspor && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPassportNumber(paspor.nomor);
                        setActiveScreen('paspor_mutu');
                      }}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-control bg-accent px-4 py-2 font-mono-code text-base font-semibold text-on-accent hover:bg-accent-hover"
                    >
                      <QrCode className="h-5 w-5 shrink-0" />
                      <span>{paspor.nomor}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
