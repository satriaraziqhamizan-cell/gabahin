import React, { useState } from 'react';
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, Flame } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { formatAngka, formatTanggalIndonesia, hitungPerkiraanSekamUntukSesi } from '../utils/formulas';

export const HuskBankScreen: React.FC = () => {
  const { state, catatMutasiSekam } = useGabahin();
  const [jenis, setJenis] = useState<'masuk' | 'keluar'>('masuk');
  const [jumlahKg, setJumlahKg] = useState<string>('40');
  const [sumber, setSumber] = useState<string>('Penggilingan Padi Berkah');
  const [catatan, setCatatan] = useState<string>('Pengisian stok rutin mingguan.');
  const [galat, setGalat] = useState<string>('');

  const antreanBerikutnya = state.bookings.filter(
    (b) => b.status === 'siap_proses' || b.status === 'menunggu'
  );
  const perkiraanKebutuhanBerikutnya = antreanBerikutnya.reduce(
    (total, b) =>
      total + hitungPerkiraanSekamUntukSesi(b.jumlahKg, b.kadarAirAwalPerkiraan, state.settings),
    0
  );

  const stokRendah = state.stokSekamKg <= state.settings.batasStokSekamMinimumKg;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGalat('');
    const angka = Number(jumlahKg);
    if (!angka || angka <= 0) {
      setGalat('Masukkan jumlah sekam dalam kilogram lebih dari nol.');
      return;
    }
    if (!sumber.trim()) {
      setGalat('Tuliskan sumber atau keterangan pemakaian sekam.');
      return;
    }
    catatMutasiSekam({
      jenis,
      jumlahKg: angka,
      sumber: sumber.trim(),
      catatan: catatan.trim(),
    });
    setJumlahKg('25');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Flame className="h-6 w-6 text-warn" />
          <h1 className="text-2xl font-bold text-ink">Bank Sekam Koperasi</h1>
        </div>
        <p className="mt-1 text-base text-muted">
          Pantau persediaan sekam padi sebagai bahan bakar cadangan ketika cahaya matahari berkurang.
        </p>

        {stokRendah && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Stok sekam saat ini ({formatAngka(state.stokSekamKg, 1)} kg) berada di bawah batas aman
              minimum ({state.settings.batasStokSekamMinimumKg} kg). Segera tambah pasokan sekam.
            </span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted">Stok Sekam Saat Ini</p>
            <p
              className={`mt-1 text-2xl font-semibold tabular-nums sm:text-3xl ${
                stokRendah ? 'text-danger' : 'text-accent'
              }`}
            >
              {formatAngka(state.stokSekamKg, 1)}
              <span className="ml-1 text-sm font-normal text-muted">kg</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">Batas Aman Minimum</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
              {formatAngka(state.settings.batasStokSekamMinimumKg, 0)}
              <span className="ml-1 text-sm font-normal text-muted">kg</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">
              Perkiraan Kebutuhan ({antreanBerikutnya.length} antrean)
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
              {formatAngka(perkiraanKebutuhanBerikutnya, 1)}
              <span className="ml-1 text-sm font-normal text-muted">kg</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-card border border-border bg-surface p-5 sm:p-6"
        >
          <h2 className="text-lg font-semibold text-ink">Catat Stok Sekam</h2>

          {galat && (
            <p className="rounded-control border border-danger-border bg-danger-bg px-3.5 py-2.5 text-base font-medium text-danger">
              {galat}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setJenis('masuk')}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control px-3 py-2 text-base font-semibold ${
                jenis === 'masuk'
                  ? 'bg-accent text-on-accent'
                  : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              <ArrowDownCircle className="h-5 w-5 shrink-0" />
              <span>Sekam Masuk</span>
            </button>
            <button
              type="button"
              onClick={() => setJenis('keluar')}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control px-3 py-2 text-base font-semibold ${
                jenis === 'keluar'
                  ? 'bg-danger text-on-accent'
                  : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              <ArrowUpCircle className="h-5 w-5 shrink-0" />
              <span>Sekam Keluar</span>
            </button>
          </div>

          <div>
            <label htmlFor="sekam-jumlah" className="block text-sm font-semibold text-ink">
              Jumlah (kilogram)
            </label>
            <input
              id="sekam-jumlah"
              type="number"
              min={1}
              step={1}
              value={jumlahKg}
              onChange={(e) => setJumlahKg(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="sekam-sumber" className="block text-sm font-semibold text-ink">
              Sumber / Tujuan
            </label>
            <input
              id="sekam-sumber"
              type="text"
              value={sumber}
              onChange={(e) => setSumber(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
            />
          </div>

          <div>
            <label htmlFor="sekam-catatan" className="block text-sm font-semibold text-ink">
              Catatan
            </label>
            <input
              id="sekam-catatan"
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
            />
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center rounded-control bg-accent px-4 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
          >
            Simpan Catatan Sekam
          </button>
        </form>

        <section className="rounded-card border border-border bg-surface p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-ink">Riwayat Keluar Masuk Sekam</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-border bg-surface-muted text-sm font-semibold text-muted">
                  <th className="px-3 py-3">Tanggal</th>
                  <th className="px-3 py-3">Jenis</th>
                  <th className="px-3 py-3 text-right">Jumlah</th>
                  <th className="px-3 py-3 text-right">Saldo</th>
                  <th className="px-3 py-3">Sumber / Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.huskLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-muted">
                    <td className="px-3 py-3.5 text-sm text-muted">
                      {formatTanggalIndonesia(log.tanggal)}
                    </td>
                    <td className="px-3 py-3.5 text-sm font-semibold">
                      <span className={log.jenis === 'masuk' ? 'text-success' : 'text-danger'}>
                        {log.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-ink">
                      {log.jenis === 'masuk' ? '+' : '-'}
                      {formatAngka(log.jumlahKg, 1)} kg
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-ink">
                      {formatAngka(log.saldoSetelahKg, 1)} kg
                    </td>
                    <td className="px-3 py-3.5 text-sm text-ink">
                      <span className="font-semibold">{log.sumber}</span>
                      {log.catatan ? ` — ${log.catatan}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
