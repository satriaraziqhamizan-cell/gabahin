import React, { useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  CloudRain,
  Droplets,
  Flame,
  Gauge,
  OctagonAlert,
  Pause,
  Play,
  QrCode,
  Scale,
  Sun,
  Thermometer,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SimulationBanner } from '../components/SimulationBanner';
import { useGabahin } from '../context/GabahinContext';
import { WeatherCondition } from '../types/gabahin';
import { formatAngka, formatDurasiMenit } from '../utils/formulas';

export const SessionDashboardScreen: React.FC = () => {
  const {
    state,
    activeRole,
    selectedSessionId,
    simulator,
    setSelectedSessionId,
    ubahKontrolSimulator,
    aturCuacaSimulator,
    selesaikanSesiManual,
    setSelectedPassportNumber,
    setActiveScreen,
  } = useGabahin();

  const [konfirmasiBerhenti, setKonfirmasiBerhenti] = useState(false);

  const sesi =
    state.sessions.find((s) => s.id === selectedSessionId) ??
    state.sessions.find((s) => s.status === 'berjalan') ??
    state.sessions[0];

  if (!sesi) {
    return (
      <div className="space-y-6">
        <SimulationBanner />
        <div className="rounded-card border border-border bg-surface p-6 text-center">
          <p className="text-lg font-semibold text-ink">Belum ada sesi pengeringan tersedia</p>
          <p className="mt-1 text-base text-muted">
            Operator dapat memulai sesi dari Konsol Operator.
          </p>
        </div>
      </div>
    );
  }

  const unit = state.units.find((u) => u.id === sesi.unitId);
  const bacaTerkini = sesi.pembacaan[sesi.pembacaan.length - 1];
  const kadarAirAwal = sesi.m0Persen;
  const kadarAirKini = bacaTerkini?.estimasiKadarAirPersen ?? sesi.m0Persen;
  const target = sesi.targetKadarAirPersen;
  const rentangTotal = Math.max(1, kadarAirAwal - target);
  const progresPersen = Math.max(
    0,
    Math.min(100, Math.round(((kadarAirAwal - kadarAirKini) / rentangTotal) * 100))
  );

  const sisaMenitEstimasi =
    sesi.status === 'selesai'
      ? 0
      : Math.max(
          5,
          Math.round(
            (kadarAirKini - target) /
              Math.max(
                0.015,
                (kadarAirAwal - kadarAirKini + 0.5) / Math.max(30, bacaTerkini?.waktuMenit ?? 30)
              )
          )
        );

  const suhuPengering = bacaTerkini?.suhuPengeringC ?? 42;
  const suhuDiBawahAmbang = suhuPengering < state.settings.ambangSuhuBawahC;
  const suhuDiAtasAmbang = suhuPengering > state.settings.ambangSuhuAtasC;
  const pasporTerkait = state.passports.find((p) => p.sessionId === sesi.id);

  const labelStatusSesi: Record<string, string> = {
    berjalan: 'Sedang Berjalan',
    dijeda: 'Dijeda',
    selesai: 'Selesai (Target Tercapai)',
    dihentikan: 'Dihentikan Darurat',
  };

  const chartData = sesi.pembacaan.map((r) => ({
    jam: r.jamLabel,
    kadarAir: r.estimasiKadarAirPersen,
    suhu: r.suhuPengeringC,
  }));

  return (
    <div className="space-y-6">
      <SimulationBanner />

      {/* Kepala Sesi & Pemilih Sesi */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <span className="font-mono-code font-semibold text-accent">{sesi.nomorAntrean}</span>
              <span aria-hidden="true">·</span>
              <span>{unit?.namaUnit ?? 'Unit Pengering'}</span>
              <span aria-hidden="true">·</span>
              <span>{labelStatusSesi[sesi.status] ?? sesi.status}</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-ink">
              Sesi {sesi.namaPetani}
            </h1>
            <p className="text-base text-muted tabular-nums">
              Berat awal {formatAngka(sesi.w0Kg, 0)} kg · Kadar air awal {formatAngka(sesi.m0Persen, 1)}%
              · Target {target}% ({formatAngka(sesi.beratTargetKg, 1)} kg)
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="pilih-sesi" className="sr-only">
              Pilih Sesi
            </label>
            <select
              id="pilih-sesi"
              value={sesi.id}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="min-h-[48px] rounded-control border border-border-strong bg-surface px-3 text-base font-medium text-ink"
            >
              {state.sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nomorAntrean} — {s.namaPetani} ({labelStatusSesi[s.status] ?? s.status})
                </option>
              ))}
            </select>

            {pasporTerkait && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPassportNumber(pasporTerkait.nomor);
                  setActiveScreen('paspor_mutu');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover"
              >
                <QrCode className="h-5 w-5 shrink-0" />
                <span>Lihat Paspor</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Panel Kontrol Simulator IoT */}
      {sesi.status === 'berjalan' && (
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Kontrol Simulator IoT</h2>
              <p className="text-sm text-muted">
                Pada kecepatan 60x, satu detik nyata sama dengan satu menit sesi pengeringan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => ubahKontrolSimulator({ berjalan: !simulator.berjalan })}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-control px-4 py-2 text-base font-semibold transition ${
                  simulator.berjalan
                    ? 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
                    : 'bg-accent text-on-accent hover:bg-accent-hover'
                }`}
              >
                {simulator.berjalan ? (
                  <>
                    <Pause className="h-5 w-5 shrink-0 text-muted" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 shrink-0" />
                    <span>Lanjutkan</span>
                  </>
                )}
              </button>

              {([1, 60, 300] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => ubahKontrolSimulator({ kecepatan: speed })}
                  className={`min-h-[48px] rounded-control px-4 py-2 text-base font-semibold tabular-nums transition ${
                    simulator.kecepatan === speed
                      ? 'bg-accent text-on-accent'
                      : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="mr-2 text-sm font-semibold text-ink">
              Cuaca Simulasi:
            </span>
            {(
              [
                { id: 'cerah', label: 'Cerah', icon: Sun },
                { id: 'berawan', label: 'Berawan', icon: Cloud },
                { id: 'mendung', label: 'Mendung', icon: CloudRain },
              ] as Array<{ id: WeatherCondition; label: string; icon: React.FC<{ className?: string }> }>
            ).map((c) => {
              const Icon = c.icon;
              const aktif = simulator.kondisiCuaca === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => aturCuacaSimulator(c.id)}
                  className={`inline-flex min-h-[48px] items-center gap-2 rounded-control px-4 py-2 text-base font-semibold transition ${
                    aktif
                      ? 'bg-accent text-on-accent'
                      : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${aktif ? 'text-on-accent' : 'text-muted'}`} />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Peringatan Ambang Suhu */}
      {(suhuDiBawahAmbang || suhuDiAtasAmbang) && sesi.status === 'berjalan' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {suhuDiBawahAmbang
              ? `Suhu udara pengering (${formatAngka(suhuPengering, 1)} °C) di bawah batas bawah ${state.settings.ambangSuhuBawahC} °C. Sistem otomatis menambah umpan sekam setelah 5 menit.`
              : `Suhu udara pengering (${formatAngka(suhuPengering, 1)} °C) melewati batas atas ${state.settings.ambangSuhuAtasC} °C. Umpan sekam diturunkan otomatis.`}
          </span>
        </div>
      )}

      {/* Empat Kartu Angka Sensor */}
      <section aria-label="Pembacaan sensor simulasi" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-card border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Thermometer className="h-4 w-4 shrink-0 text-muted" />
            <span>Suhu Pengering</span>
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
            {formatAngka(bacaTerkini?.suhuPengeringC ?? 0, 1)}
            <span className="ml-1 text-sm font-normal text-muted">°C</span>
          </p>
          <p className="mt-1 text-sm text-muted tabular-nums">
            Ambang {state.settings.ambangSuhuBawahC}–{state.settings.ambangSuhuAtasC} °C
          </p>
        </div>

        <div className="rounded-card border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Droplets className="h-4 w-4 shrink-0 text-muted" />
            <span>Kelembapan</span>
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
            {formatAngka(bacaTerkini?.kelembapanPersen ?? 0, 1)}
            <span className="ml-1 text-sm font-normal text-muted">%</span>
          </p>
          <p className="mt-1 text-sm text-muted tabular-nums">
            Udara luar {formatAngka(bacaTerkini?.kelembapanLuarPersen ?? 70, 0)}%
          </p>
        </div>

        <div className="rounded-card border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Scale className="h-4 w-4 shrink-0 text-muted" />
            <span>Berat Gabah</span>
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
            {formatAngka(bacaTerkini?.beratKg ?? sesi.w0Kg, 1)}
            <span className="ml-1 text-sm font-normal text-muted">kg</span>
          </p>
          <p className="mt-1 text-sm text-muted tabular-nums">
            Target {formatAngka(sesi.beratTargetKg, 1)} kg
          </p>
        </div>

        <div className="rounded-card border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Gauge className="h-4 w-4 shrink-0 text-accent" />
            <span>Kadar Air</span>
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-accent sm:text-3xl">
            {formatAngka(kadarAirKini, 1)}
            <span className="ml-1 text-sm font-normal text-muted">%</span>
          </p>
          <p className="mt-1 text-sm text-muted tabular-nums">Target {target}%</p>
        </div>
      </section>

      {/* Mode Energi & Progres Menuju Target */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Mode Energi Saat Ini</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-3">
              {sesi.modeEnergiSaatIni === 'Surya' ? (
                <Sun className="h-6 w-6 text-accent" />
              ) : sesi.modeEnergiSaatIni === 'Sekam' ? (
                <Flame className="h-6 w-6 text-warn" />
              ) : (
                <Sun className="h-6 w-6 text-accent" />
              )}
              <div>
                <p className="text-lg font-semibold text-accent">
                  Mode {sesi.modeEnergiSaatIni}
                </p>
                <p className="text-sm text-muted tabular-nums">
                  Cahaya {bacaTerkini?.cahayaWm2 ?? 0} W/m² · Kontribusi surya rata-rata{' '}
                  {sesi.persenSuryaRataRata}%
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted">Sekam Terpakai</p>
              <p className="text-lg font-semibold tabular-nums text-ink">
                {formatAngka(sesi.sekamTerpakaiKg, 1)} kg
              </p>
            </div>
          </div>

          <p className="mt-4 rounded-control bg-surface-muted p-3.5 text-sm text-muted">
            Aturan otomatis: jika cahaya matahari mencukupi dan suhu pengering ≥{' '}
            {state.settings.ambangSuhuBawahC} °C, pengering memakai mode Surya. Bila suhu turun di
            bawah ambang lebih dari 5 menit simulasi, umpan sekam aktif (Hibrida/Sekam).
          </p>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-ink">Progres Menuju Target {target}%</h2>
            <span className="text-lg font-semibold tabular-nums text-accent">
              {progresPersen}%
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progresPersen}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4">
            <div>
              <p className="text-sm text-muted">Lama Berjalan</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-ink">
                {formatDurasiMenit(bacaTerkini?.waktuMenit ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Perkiraan Sisa Waktu</p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-ink">
                {sesi.status === 'selesai' ? 'Selesai' : formatDurasiMenit(sisaMenitEstimasi)}
              </p>
            </div>
          </div>

          {/* Garis waktu tahapan */}
          <ol className="mt-4 grid grid-cols-3 gap-2 text-sm font-medium">
            <li className="rounded-control bg-accent px-2.5 py-2 text-center text-on-accent">
              1. Timbang Awal
            </li>
            <li
              className={`rounded-control px-2.5 py-2 text-center ${
                sesi.status === 'berjalan'
                  ? 'border border-accent-border bg-accent-soft font-semibold text-accent'
                  : 'bg-accent text-on-accent'
              }`}
            >
              2. Pengeringan
            </li>
            <li
              className={`rounded-control px-2.5 py-2 text-center ${
                sesi.status === 'selesai'
                  ? 'bg-accent text-on-accent'
                  : 'border border-border bg-surface-muted text-muted'
              }`}
            >
              3. Paspor Terbit
            </li>
          </ol>
        </section>
      </div>

      {/* Grafik Kadar Air & Suhu terhadap Waktu */}
      <section className="min-w-0 rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">
          Grafik Kadar Air dan Suhu Terhadap Waktu
        </h2>
        <div className="mt-4 h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="jam" tick={{ fontSize: 14, fill: 'var(--color-muted)' }} />
              <YAxis
                yAxisId="left"
                domain={[10, 32]}
                tick={{ fontSize: 14, fill: 'var(--color-accent)' }}
                unit="%"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[25, 65]}
                tick={{ fontSize: 14, fill: 'var(--color-info)' }}
                unit="°"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: '10px',
                  fontSize: '14px',
                  color: 'var(--color-ink)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '14px' }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="kadarAir"
                name="Kadar Air (%)"
                stroke="var(--color-accent)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="suhu"
                name="Suhu Pengering (°C)"
                stroke="var(--color-info)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 rounded-control bg-surface-muted p-3.5 text-sm text-muted">
          Ringkasan grafik: Kadar air turun bertahap dari {formatAngka(sesi.m0Persen, 1)}% menjadi{' '}
          {formatAngka(kadarAirKini, 1)}% mengikuti kurva pengeringan simulasi, sementara suhu ruang
          pengering dijaga pada kisaran {state.settings.ambangSuhuBawahC}–
          {state.settings.ambangSuhuAtasC} °C oleh kendali hibrida surya dan sekam.
        </p>
      </section>

      {/* Tombol Berhenti Darurat Khusus Operator */}
      {activeRole === 'operator' && sesi.status === 'berjalan' && (
        <section className="rounded-card border border-danger-border bg-danger-bg p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-danger">Kendali Darurat Operator</h2>
              <p className="text-sm text-ink">
                Hentikan sesi seketika bila diperlukan pemeriksaan kipas, katup, atau ruang bakar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setKonfirmasiBerhenti(true)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-danger px-5 py-3 text-base font-semibold text-on-accent hover:bg-danger-hover shrink-0"
            >
              <OctagonAlert className="h-5 w-5 shrink-0" />
              <span>Berhenti Darurat</span>
            </button>
          </div>
        </section>
      )}

      {konfirmasiBerhenti && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-berhenti-title"
            className="w-full max-w-md rounded-card border border-border bg-surface p-6"
          >
            <h3 id="dialog-berhenti-title" className="text-lg font-semibold text-danger">
              Konfirmasi Berhenti Darurat
            </h3>
            <p className="mt-2 text-base text-ink">
              Sesi {sesi.nomorAntrean} atas nama {sesi.namaPetani} akan dihentikan sementara tanpa
              menerbitkan Paspor Mutu Gabah. Lanjutkan?
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  selesaikanSesiManual(sesi.id, true);
                  setKonfirmasiBerhenti(false);
                }}
                className="flex min-h-[48px] flex-1 items-center justify-center rounded-control bg-danger px-4 py-3 text-base font-semibold text-on-accent hover:bg-danger-hover"
              >
                Ya, Hentikan Sesi
              </button>
              <button
                type="button"
                onClick={() => setKonfirmasiBerhenti(false)}
                className="flex min-h-[48px] flex-1 items-center justify-center rounded-control border border-border-strong bg-surface px-4 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
