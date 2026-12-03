import React from 'react';
import {
  Activity,
  Calculator,
  CalendarPlus,
  CheckCircle2,
  Clock,
  QrCode,
  TrendingUp,
} from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import {
  formatAngka,
  formatDurasiMenit,
  formatRupiah,
  formatTanggalIndonesia,
  hitungEkonomiDanSekam,
} from '../utils/formulas';

export const FarmerHomeScreen: React.FC = () => {
  const {
    state,
    activeUser,
    setActiveScreen,
    setSelectedSessionId,
    setSelectedPassportNumber,
  } = useGabahin();

  const antreanSaya = state.bookings.filter((b) => b.userId === activeUser.id);
  const sesiAktifSaya = state.sessions.find(
    (s) => s.petaniId === activeUser.id && (s.status === 'berjalan' || s.status === 'dijeda')
  );
  const sesiAktifUmum = state.sessions.find((s) => s.status === 'berjalan');
  const pasporSaya = state.passports.filter((p) => p.namaPetani === activeUser.nama);

  const contohAntreanAktif = antreanSaya[0] ?? state.bookings[0];
  const estimasiEkonomi = hitungEkonomiDanSekam({
    beratAwalKg: sesiAktifSaya?.w0Kg ?? contohAntreanAktif?.jumlahKg ?? 1000,
    kadarAirAwalPersen:
      sesiAktifSaya?.m0Persen ?? contohAntreanAktif?.kadarAirAwalPerkiraan ?? 25,
    targetKadarAirPersen: state.settings.targetKadarAirPersen,
    hargaGkpPerKg: state.settings.hargaGkpPerKg,
    hargaGkgPerKg: state.settings.hargaGkgPerKg,
    tarifJasaPerKg: state.settings.tarifJasaPerKg,
    energiSpesifikMjPerKgAir: state.settings.energiSpesifikMjPerKgAir,
    nilaiKalorSekamMjPerKg: state.settings.nilaiKalorSekamMjPerKg,
    efisiensiPembakaranSekam: state.settings.efisiensiPembakaranSekam,
  });

  const bacaTerkini = sesiAktifSaya?.pembacaan[sesiAktifSaya.pembacaan.length - 1];

  const statusLabel: Record<string, string> = {
    menunggu: 'Menunggu Jadwal',
    siap_proses: 'Siap Diproses',
    diproses: 'Sedang Dikeringkan',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
  };

  return (
    <div className="space-y-6">
      {/* Ringkasan & Aksi Utama */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-muted">
              {activeUser.kelompokTani ?? 'Kelompok Tani Mitra'}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-ink">
              Selamat datang, {activeUser.nama}
            </h1>
            <p className="mt-1 text-base text-muted">
              Pantau pengeringan gabah, pesan jadwal koperasi, dan unduh Paspor Mutu Gabah Anda.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveScreen('pesan_antrean')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent transition hover:bg-accent-hover"
            >
              <CalendarPlus className="h-5 w-5 shrink-0" />
              <span>Pesan Antrean Baru</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('kalkulator_ekonomi')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <Calculator className="h-5 w-5 shrink-0 text-muted" />
              <span>Kalkulator Nilai</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sesi Aktif */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Sesi Pengeringan Berjalan</h2>
          {(sesiAktifSaya ?? sesiAktifUmum) && (
            <button
              type="button"
              onClick={() => {
                const target = sesiAktifSaya ?? sesiAktifUmum;
                if (target) {
                  setSelectedSessionId(target.id);
                  setActiveScreen('dasbor_sesi');
                }
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <Activity className="h-5 w-5 shrink-0 text-accent" />
              <span>Buka Dasbor Sesi</span>
            </button>
          )}
        </div>

        {sesiAktifSaya && bacaTerkini ? (
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
            <div>
              <p className="text-sm text-muted">Nomor Antrean</p>
              <p className="mt-1 font-mono-code text-2xl font-semibold text-accent">
                {sesiAktifSaya.nomorAntrean}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Estimasi Kadar Air</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {formatAngka(bacaTerkini.estimasiKadarAirPersen, 1)}
                <span className="ml-1 text-sm font-normal text-muted">%</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Suhu Pengering</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {formatAngka(bacaTerkini.suhuPengeringC, 1)}
                <span className="ml-1 text-sm font-normal text-muted">°C</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Mode Energi</p>
              <p className="mt-1 text-2xl font-semibold text-accent">
                {sesiAktifSaya.modeEnergiSaatIni}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-control bg-surface-muted p-4 text-base text-muted">
            {sesiAktifUmum
              ? `Saat ini tidak ada sesi aktif atas nama Anda. Pengering sedang memproses antrean ${sesiAktifUmum.nomorAntrean} (${sesiAktifUmum.namaPetani}).`
              : 'Belum ada sesi pengeringan yang sedang berjalan saat ini.'}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Ringkasan Nilai Ekonomi */}
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold text-ink">Ringkasan Nilai Gabah</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            Estimasi perubahan Gabah Kering Panen (GKP) menjadi Gabah Kering Giling (GKG) kadar air{' '}
            {state.settings.targetKadarAirPersen}% untuk {formatAngka(estimasiEkonomi.beratAwalKg, 0)} kg.
          </p>

          <dl className="mt-4 space-y-3 border-t border-border pt-4 text-base">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Perkiraan Berat GKG (14%)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatAngka(estimasiEkonomi.beratGkgTargetKg, 1)} kg
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Nilai Jual GKP Awal</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatRupiah(estimasiEkonomi.nilaiGkpRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Nilai Jual GKG Kering</dt>
              <dd className="font-semibold tabular-nums text-accent">
                {formatRupiah(estimasiEkonomi.nilaiGkgRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
              <dt className="font-semibold text-ink">Tambahan Nilai Bersih (setelah jasa)</dt>
              <dd className="text-lg font-semibold tabular-nums text-accent">
                {formatRupiah(estimasiEkonomi.bersihPetaniRp)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Paspor Mutu Gabah Terbaru */}
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-semibold text-ink">Paspor Mutu Gabah</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('paspor_mutu')}
              className="min-h-[48px] rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-accent hover:bg-surface-muted"
            >
              Semua Paspor
            </button>
          </div>

          <div className="mt-4 divide-y divide-border border-t border-border">
            {(pasporSaya.length > 0 ? pasporSaya : state.passports).slice(0, 2).map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-mono-code text-base font-semibold text-accent">{p.nomor}</p>
                  <p className="text-sm text-muted">
                    {p.namaPetani} · {formatTanggalIndonesia(p.tanggal)}
                  </p>
                  <p className="mt-1 text-sm text-ink tabular-nums">
                    Kadar air {formatAngka(p.kadarAirAwalPersen, 1)}% menjadi{' '}
                    {formatAngka(p.kadarAirAkhirPersen, 1)}% · {formatDurasiMenit(p.lamaProsesMenit)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPassportNumber(p.nomor);
                    setActiveScreen('paspor_mutu');
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover shrink-0"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Lihat Paspor</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Daftar Antrean Saya */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Daftar Antrean Saya</h2>
          <span className="text-sm font-medium text-muted tabular-nums">
            {antreanSaya.length} antrean
          </span>
        </div>

        {antreanSaya.length === 0 ? (
          <div className="mt-4 rounded-control bg-surface-muted p-5 text-center">
            <p className="text-base text-muted">
              Anda belum memiliki antrean pengeringan.
            </p>
            <button
              type="button"
              onClick={() => setActiveScreen('pesan_antrean')}
              className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-base font-semibold text-on-accent hover:bg-accent-hover"
            >
              <CalendarPlus className="h-5 w-5 shrink-0" />
              <span>Buat Pesanan Antrean</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-border border-t border-border">
            {antreanSaya.map((item) => {
              const unit = state.units.find((u) => u.id === item.unitId);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
                      <span className="font-mono-code text-accent">{item.nomorAntrean}</span>
                      <span aria-hidden="true">·</span>
                      <span>{unit?.namaUnit ?? 'Unit Pengering'}</span>
                    </div>
                    <p className="text-sm text-muted tabular-nums">
                      Jadwal {formatTanggalIndonesia(item.tanggal)} · {formatAngka(item.jumlahKg, 0)}{' '}
                      kg · Perkiraan kadar air {item.kadarAirAwalPerkiraan}%
                    </p>
                    {item.catatan && (
                      <p className="text-sm text-muted">Catatan: {item.catatan}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-accent shrink-0">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>{statusLabel[item.status] ?? item.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
