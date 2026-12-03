import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Flame,
  MapPin,
  Play,
  Sliders,
  Wrench,
} from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { formatAngka, formatTanggalIndonesia } from '../utils/formulas';

export const OperatorConsoleScreen: React.FC = () => {
  const {
    state,
    mulaiSesiDariAntrean,
    selesaikanSesiManual,
    tambahUmpanSekamManual,
    tandaiKalibrasiUnit,
    updateLokasiUnit,
    setActiveScreen,
    setSelectedSessionId,
  } = useGabahin();

  const antreanTunggu = state.bookings.filter(
    (b) => b.status === 'siap_proses' || b.status === 'menunggu'
  );
  const sesiBerjalan = state.sessions.find((s) => s.status === 'berjalan');

  const [bookingTerpilihId, setBookingTerpilihId] = useState<string>(
    antreanTunggu[0]?.id ?? ''
  );
  const bookingTerpilih =
    antreanTunggu.find((b) => b.id === bookingTerpilihId) ?? antreanTunggu[0];

  const [beratAktual, setBeratAktual] = useState<string>(
    String(bookingTerpilih?.jumlahKg ?? 750)
  );
  const [kadarAirAktual, setKadarAirAktual] = useState<string>(
    String(bookingTerpilih?.kadarAirAwalPerkiraan ?? 25)
  );
  const [catatanKalibrasi, setCatatanKalibrasi] = useState<string>('');
  const [pesanSukses, setPesanSukses] = useState<string>('');

  const handlePilihAntrean = (id: string) => {
    setBookingTerpilihId(id);
    const ditemukan = antreanTunggu.find((b) => b.id === id);
    if (ditemukan) {
      setBeratAktual(String(ditemukan.jumlahKg));
      setKadarAirAktual(String(ditemukan.kadarAirAwalPerkiraan));
    }
  };

  const handleMulaiSesi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTerpilih) return;
    const w0 = Number(beratAktual) || bookingTerpilih.jumlahKg;
    const m0 = Number(kadarAirAktual) || bookingTerpilih.kadarAirAwalPerkiraan;
    const sesiBaru = mulaiSesiDariAntrean({
      bookingId: bookingTerpilih.id,
      w0Kg: w0,
      m0Persen: m0,
    });
    if (sesiBaru) {
      setSelectedSessionId(sesiBaru.id);
      setPesanSukses(
        `Sesi ${sesiBaru.nomorAntrean} atas nama ${sesiBaru.namaPetani} berhasil dimulai.`
      );
      setActiveScreen('dasbor_sesi');
    }
  };

  const perbaruiKoordinatUnit = (unitId: string, namaUnit: string) => {
    if (!navigator.geolocation) {
      setPesanSukses('Peramban tidak mendukung layanan lokasi GPS.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateLokasiUnit(unitId, pos.coords.latitude, pos.coords.longitude);
        setPesanSukses(
          `Koordinat GPS ${namaUnit} diperbarui ke ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}.`
        );
      },
      () => {
        setPesanSukses('Izin lokasi belum aktif atau sinyal GPS tidak ditemukan.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-6">
      {pesanSukses && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-control border border-success-border bg-success-bg px-4 py-3 text-base font-medium text-success"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{pesanSukses}</span>
        </div>
      )}

      {/* Sesi Aktif Saat Ini */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">Konsol Operator</h1>
            <p className="mt-1 text-base text-muted">
              Timbang berat awal gabah, mulai sesi pengeringan, catat pemakaian sekam, dan tandai
              kalibrasi alat.
            </p>
          </div>
          {sesiBerjalan && (
            <button
              type="button"
              onClick={() => {
                setSelectedSessionId(sesiBerjalan.id);
                setActiveScreen('dasbor_sesi');
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted shrink-0"
            >
              <Activity className="h-5 w-5 shrink-0 text-accent" />
              <span>Pantau Dasbor Sesi</span>
            </button>
          )}
        </div>

        {sesiBerjalan ? (
          <div className="mt-5 rounded-control bg-surface-muted p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-semibold text-accent">
                  Sesi Aktif · Antrean{' '}
                  <span className="font-mono-code">{sesiBerjalan.nomorAntrean}</span>
                </p>
                <h2 className="mt-0.5 text-lg font-semibold text-ink">{sesiBerjalan.namaPetani}</h2>
                <p className="mt-1 text-base text-muted tabular-nums">
                  Kadar air kini:{' '}
                  <span className="font-semibold text-accent">
                    {formatAngka(
                      sesiBerjalan.pembacaan[sesiBerjalan.pembacaan.length - 1]
                        ?.estimasiKadarAirPersen ?? sesiBerjalan.m0Persen,
                      1
                    )}
                    %
                  </span>{' '}
                  (target {sesiBerjalan.targetKadarAirPersen}%) · Stok sekam:{' '}
                  <span className="font-semibold text-ink">
                    {formatAngka(state.stokSekamKg, 1)} kg
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    tambahUmpanSekamManual(sesiBerjalan.id, 5);
                    setPesanSukses('Penambahan umpan sekam 5 kg berhasil dicatat.');
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-hover"
                >
                  <Flame className="h-5 w-5 shrink-0 text-warn" />
                  <span>Tambah Sekam +5 kg</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selesaikanSesiManual(sesiBerjalan.id, false);
                    setPesanSukses(
                      `Sesi ${sesiBerjalan.nomorAntrean} diselesaikan dan Paspor Mutu Gabah telah diterbitkan.`
                    );
                    setActiveScreen('paspor_mutu');
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-control bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Selesaikan &amp; Terbitkan Paspor</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-control bg-surface-muted p-4 text-base text-muted">
            Tidak ada sesi pengeringan yang sedang berjalan. Silakan mulai sesi dari antrean di
            bawah ini.
          </div>
        )}
      </section>

      {/* Form Penimbangan & Mulai Sesi Baru */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-ink">Mulai Sesi dari Daftar Antrean</h2>
        </div>

        {antreanTunggu.length === 0 ? (
          <p className="mt-4 text-base text-muted">
            Semua antrean sudah diproses atau selesai.
          </p>
        ) : (
          <form onSubmit={handleMulaiSesi} className="mt-4 space-y-4">
            <div>
              <label htmlFor="op-antrean" className="block text-sm font-semibold text-ink">
                Pilih Antrean Siap Proses
              </label>
              <select
                id="op-antrean"
                value={bookingTerpilih?.id ?? ''}
                onChange={(e) => handlePilihAntrean(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-medium text-ink"
              >
                {antreanTunggu.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nomorAntrean} — {b.namaPetani} ({formatAngka(b.jumlahKg, 0)} kg, jadwal{' '}
                    {b.tanggal})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="op-berat-awal" className="block text-sm font-semibold text-ink">
                  Berat Awal Hasil Timbang (kilogram)
                </label>
                <input
                  id="op-berat-awal"
                  type="number"
                  min={50}
                  max={2000}
                  step={1}
                  value={beratAktual}
                  onChange={(e) => setBeratAktual(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
                />
              </div>

              <div>
                <label htmlFor="op-mc-awal" className="block text-sm font-semibold text-ink">
                  Kadar Air Awal Terukur (%)
                </label>
                <input
                  id="op-mc-awal"
                  type="number"
                  min={15}
                  max={35}
                  step={0.5}
                  value={kadarAirAktual}
                  onChange={(e) => setKadarAirAktual(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-6 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
            >
              <Play className="h-5 w-5 shrink-0" />
              <span>Mulai Sesi Pengeringan</span>
            </button>
          </form>
        )}
      </section>

      {/* Kalibrasi Sensor & Lokasi GPS Unit */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-ink">Status Kalibrasi &amp; Lokasi Unit</h2>
        </div>
        <p className="mt-1 text-sm text-muted">
          Dalam literatur pemantauan gabah, estimasi kadar air waktu nyata dapat memiliki galat
          RMSE hingga 6,17% sehingga kalibrasi berkala dengan metode oven sangat dianjurkan.
        </p>

        <div className="mt-4 divide-y divide-border border-t border-border">
          {state.units.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
            >
              <div>
                <p className="text-base font-semibold text-ink">{u.namaUnit}</p>
                <p className="text-sm text-muted">
                  Terakhir dikalibrasi: {formatTanggalIndonesia(u.terkalibrasiPada)}
                </p>
                <p className="text-sm text-muted">{u.catatanKalibrasi}</p>
                {u.koordinatLat !== undefined && (
                  <p className="mt-1 text-sm font-medium text-accent tabular-nums">
                    Lokasi GPS: {u.koordinatLat}, {u.koordinatLng}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => perbaruiKoordinatUnit(u.id, u.namaUnit)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
                >
                  <MapPin className="h-5 w-5 shrink-0 text-accent" />
                  <span>Perbarui GPS Unit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    tandaiKalibrasiUnit(
                      u.id,
                      catatanKalibrasi.trim() || 'Kalibrasi sel beban dan sensor ruang pengering tercatat.'
                    );
                    setCatatanKalibrasi('');
                    setPesanSukses(`Kalibrasi ${u.namaUnit} berhasil diperbarui.`);
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-accent hover:bg-surface-muted"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Tandai Kalibrasi Hari Ini</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <label htmlFor="catatan-kalibrasi" className="block text-sm font-semibold text-ink">
            Catatan Kalibrasi Baru (opsional)
          </label>
          <input
            id="catatan-kalibrasi"
            type="text"
            value={catatanKalibrasi}
            onChange={(e) => setCatatanKalibrasi(e.target.value)}
            placeholder="Contoh: Uji beban anak timbangan 50 kg dan pembanding oven."
            className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
          />
        </div>
      </section>
    </div>
  );
};
