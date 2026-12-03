import React from 'react';
import { Download, FileBarChart2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SimulationBanner } from '../components/SimulationBanner';
import { useGabahin } from '../context/GabahinContext';
import { formatAngka, formatRupiah, unduhCsv } from '../utils/formulas';

export const ReportsScreen: React.FC = () => {
  const { state } = useGabahin();

  const totalVolumeGkp = state.dailyHistory.reduce((acc, d) => acc + d.volumeGkpKg, 0);
  const totalVolumeGkg = state.dailyHistory.reduce((acc, d) => acc + d.volumeGkgKg, 0);
  const totalPendapatan = state.dailyHistory.reduce((acc, d) => acc + d.pendapatanJasaRp, 0);
  const rataSurya = Math.round(
    state.dailyHistory.reduce((acc, d) => acc + d.persenSurya, 0) /
      Math.max(1, state.dailyHistory.length)
  );
  const totalSekam = state.dailyHistory.reduce((acc, d) => acc + d.pemakaianSekamKg, 0);

  const bagiOperasional =
    (totalPendapatan * state.settings.bagiHasilOperasionalPersen) / 100;
  const bagiOperator = (totalPendapatan * state.settings.bagiHasilOperatorPersen) / 100;
  const bagiKoperasi = (totalPendapatan * state.settings.bagiHasilKasKoperasiPersen) / 100;

  const handleEksporCsv = () => {
    const header = [
      'Tanggal',
      'Hari',
      'Jumlah Sesi',
      'Volume GKP (kg)',
      'Volume GKG (kg)',
      'Pendapatan Jasa (Rp)',
      'Energi Surya (%)',
      'Pemakaian Sekam (kg)',
    ];
    const rows = state.dailyHistory.map((d) => [
      d.tanggal,
      d.labelHari,
      String(d.jumlahSesi),
      String(d.volumeGkpKg),
      String(d.volumeGkgKg),
      String(d.pendapatanJasaRp),
      String(d.persenSurya),
      String(d.pemakaianSekamKg),
    ]);
    unduhCsv('laporan-koperasi-gabahin.csv', [header, ...rows]);
  };

  return (
    <div className="space-y-6">
      <SimulationBanner />

      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <FileBarChart2 className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold text-ink">
                Laporan Koperasi (7 Hari Terakhir)
              </h1>
            </div>
            <p className="mt-1 text-base text-muted">
              Rekapitulasi volume pengeringan gabah, pendapatan jasa, pemakaian energi, dan bagi
              hasil koperasi.
            </p>
          </div>
          <button
            type="button"
            onClick={handleEksporCsv}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover shrink-0"
          >
            <Download className="h-5 w-5 shrink-0" />
            <span>Ekspor CSV</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 lg:grid-cols-4">
          <div>
            <p className="text-sm text-muted">Total Volume GKP</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">
              {formatAngka(totalVolumeGkp, 0)}
              <span className="ml-1 text-sm font-normal text-muted">kg</span>
            </p>
            <p className="mt-0.5 text-sm text-muted tabular-nums">
              Hasil GKG {formatAngka(totalVolumeGkg, 0)} kg
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">Pendapatan Jasa</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-accent">
              {formatRupiah(totalPendapatan)}
            </p>
            <p className="mt-0.5 text-sm text-muted tabular-nums">
              Tarif {formatRupiah(state.settings.tarifJasaPerKg)}/kg
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">Rata-rata Energi Surya</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-accent">
              {rataSurya}%
            </p>
            <p className="mt-0.5 text-sm text-muted tabular-nums">
              Hibrida sekam {100 - rataSurya}%
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">Pemakaian Sekam</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">
              {formatAngka(totalSekam, 1)}
              <span className="ml-1 text-sm font-normal text-muted">kg</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">7 hari terakhir</p>
          </div>
        </div>
      </section>

      {/* Grafik Volume Harian & Energi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Volume Pengeringan Harian (kg)</h2>
          <div className="mt-4 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={state.dailyHistory}
                margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="labelHari" tick={{ fontSize: 14, fill: 'var(--color-muted)' }} />
                <YAxis tick={{ fontSize: 14, fill: 'var(--color-muted)' }} />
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
                <Bar
                  dataKey="volumeGkpKg"
                  name="Gabah Masuk (GKP)"
                  fill="var(--color-info)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="volumeGkgKg"
                  name="Gabah Kering (GKG)"
                  fill="var(--color-accent)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 rounded-control bg-surface-muted p-3.5 text-sm text-muted">
            Ringkasan grafik: Selama 7 hari, total gabah masuk sebesar{' '}
            {formatAngka(totalVolumeGkp, 0)} kg menghasilkan {formatAngka(totalVolumeGkg, 0)} kg
            Gabah Kering Giling, dengan volume tertinggi pada Senin 30 November.
          </p>
        </section>

        <section className="min-w-0 rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Porsi Energi Surya (%) &amp; Bagi Hasil</h2>
          <div className="mt-4 h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={state.dailyHistory}
                margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="labelHari" tick={{ fontSize: 14, fill: 'var(--color-muted)' }} />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 14, fill: 'var(--color-muted)' }}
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
                <Bar
                  dataKey="persenSurya"
                  name="Energi Surya (%)"
                  fill="var(--color-accent)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 rounded-control bg-surface-muted p-3.5 text-sm text-muted">
            Ringkasan grafik: Rata-rata kontribusi energi surya mencapai {rataSurya}% sehingga
            ketergantungan pada bahan bakar sekam tetap rendah.
          </p>

          <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-base">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                Operasional &amp; Perawatan ({state.settings.bagiHasilOperasionalPersen}%)
              </dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatRupiah(bagiOperasional)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                Insentif Operator ({state.settings.bagiHasilOperatorPersen}%)
              </dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatRupiah(bagiOperator)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                Kas Kelompok Tani / Koperasi ({state.settings.bagiHasilKasKoperasiPersen}%)
              </dt>
              <dd className="font-semibold tabular-nums text-accent">
                {formatRupiah(bagiKoperasi)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Tabel Riwayat Harian */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Rincian Harian Koperasi</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-base">
            <thead>
              <tr className="border-b border-border bg-surface-muted text-sm font-semibold text-muted">
                <th className="px-3 py-3">Hari</th>
                <th className="px-3 py-3 text-right">Sesi</th>
                <th className="px-3 py-3 text-right">Volume GKP</th>
                <th className="px-3 py-3 text-right">Volume GKG</th>
                <th className="px-3 py-3 text-right">Energi Surya</th>
                <th className="px-3 py-3 text-right">Sekam</th>
                <th className="px-3 py-3 text-right">Pendapatan Jasa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.dailyHistory.map((d) => (
                <tr key={d.tanggal} className="hover:bg-surface-muted">
                  <td className="px-3 py-3.5 font-medium text-ink">{d.labelHari}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink">{d.jumlahSesi}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink">
                    {formatAngka(d.volumeGkpKg, 0)} kg
                  </td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink">
                    {formatAngka(d.volumeGkgKg, 1)} kg
                  </td>
                  <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-accent">
                    {d.persenSurya}%
                  </td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink">
                    {formatAngka(d.pemakaianSekamKg, 1)} kg
                  </td>
                  <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-ink">
                    {formatRupiah(d.pendapatanJasaRp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
