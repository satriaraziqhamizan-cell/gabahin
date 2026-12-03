import React, { useState } from 'react';
import { AlertTriangle, Calculator, Flame, Info, RotateCcw } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import {
  formatAngka,
  formatRupiah,
  hitungEkonomiDanSekam,
} from '../utils/formulas';

export const CalculatorScreen: React.FC = () => {
  const { state, simpanPengaturan } = useGabahin();
  const [beratAwalKg, setBeratAwalKg] = useState<string>('1000');
  const [kadarAirAwalPersen, setKadarAirAwalPersen] = useState<string>('25');
  const [hargaGkp, setHargaGkp] = useState<string>(String(state.settings.hargaGkpPerKg));
  const [hargaGkg, setHargaGkg] = useState<string>(String(state.settings.hargaGkgPerKg));
  const [tarifJasa, setTarifJasa] = useState<string>(String(state.settings.tarifJasaPerKg));

  const hasil = hitungEkonomiDanSekam({
    beratAwalKg: Number(beratAwalKg) || 0,
    kadarAirAwalPersen: Number(kadarAirAwalPersen) || 0,
    targetKadarAirPersen: state.settings.targetKadarAirPersen,
    hargaGkpPerKg: Number(hargaGkp) || 0,
    hargaGkgPerKg: Number(hargaGkg) || 0,
    tarifJasaPerKg: Number(tarifJasa) || 0,
    energiSpesifikMjPerKgAir: state.settings.energiSpesifikMjPerKgAir,
    nilaiKalorSekamMjPerKg: state.settings.nilaiKalorSekamMjPerKg,
    efisiensiPembakaranSekam: state.settings.efisiensiPembakaranSekam,
  });

  const resetBawaan = () => {
    setBeratAwalKg('1000');
    setKadarAirAwalPersen('25');
    setHargaGkp(String(state.settings.hargaGkpPerKg));
    setHargaGkg(String(state.settings.hargaGkgPerKg));
    setTarifJasa(String(state.settings.tarifJasaPerKg));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold text-ink">
                Kalkulator Ekonomi Pengeringan
              </h1>
            </div>
            <p className="mt-1 text-base text-muted">
              Hitung perkiraan berat Gabah Kering Giling (GKG), nilai jual, biaya jasa, serta
              kebutuhan bahan bakar sekam padi.
            </p>
          </div>
          <button
            type="button"
            onClick={resetBawaan}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted shrink-0"
          >
            <RotateCcw className="h-5 w-5 shrink-0 text-muted" />
            <span>Isi Contoh 1.000 kg</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="calc-w0" className="block text-sm font-semibold text-ink">
              Berat Gabah Awal (kg)
            </label>
            <input
              id="calc-w0"
              type="number"
              min={10}
              step={10}
              value={beratAwalKg}
              onChange={(e) => setBeratAwalKg(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="calc-m0" className="block text-sm font-semibold text-ink">
              Kadar Air Awal (%)
            </label>
            <input
              id="calc-m0"
              type="number"
              min={14}
              max={40}
              step={0.5}
              value={kadarAirAwalPersen}
              onChange={(e) => setKadarAirAwalPersen(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="calc-gkp" className="block text-sm font-semibold text-ink">
              Harga GKP (Rp/kg)
            </label>
            <input
              id="calc-gkp"
              type="number"
              min={0}
              step={100}
              value={hargaGkp}
              onChange={(e) => setHargaGkp(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="calc-gkg" className="block text-sm font-semibold text-ink">
              Harga GKG (Rp/kg)
            </label>
            <input
              id="calc-gkg"
              type="number"
              min={0}
              step={100}
              value={hargaGkg}
              onChange={(e) => setHargaGkg(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="calc-tarif" className="block text-sm font-semibold text-ink">
              Tarif Jasa (Rp/kg)
            </label>
            <input
              id="calc-tarif"
              type="number"
              min={0}
              step={50}
              value={tarifJasa}
              onChange={(e) => setTarifJasa(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>
        </div>

        {hasil.peringatanRafaksi && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Peringatan Rafaksi: Kadar air awal melebihi 25%. Penjualan gabah basah tanpa
              pengeringan berisiko terkena potongan harga (rafaksi) dari pembeli atau penggilingan.
            </span>
          </div>
        )}
      </section>

      {/* Hasil Perhitungan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">
            Hasil Perhitungan Nilai Ekonomi
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4">
            <div>
              <p className="text-sm text-muted">
                Berat GKG ({state.settings.targetKadarAirPersen}%)
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-accent">
                {formatAngka(hasil.beratGkgTargetKg, 1)}
                <span className="ml-1 text-sm font-normal text-muted">kg</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Bersih Petani (Selisih)</p>
              <p
                className={`mt-1 text-2xl font-semibold tabular-nums ${
                  hasil.bersihPetaniRp >= 0 ? 'text-accent' : 'text-danger'
                }`}
              >
                {formatRupiah(hasil.bersihPetaniRp)}
              </p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-t border-border pt-4 text-base">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Nilai Gabah Kering Panen (GKP)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatRupiah(hasil.nilaiGkpRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Nilai Gabah Kering Giling (GKG)</dt>
              <dd className="font-semibold tabular-nums text-accent">
                {formatRupiah(hasil.nilaiGkgRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Selisih Kotor Nilai Jual</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatRupiah(hasil.selisihKotorRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Biaya Jasa Pengeringan</dt>
              <dd className="font-semibold tabular-nums text-danger">
                -{formatRupiah(hasil.biayaJasaRp)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
              <dt className="font-semibold text-ink">Pendapatan Tambahan Bersih Petani</dt>
              <dd className="text-lg font-semibold tabular-nums text-accent">
                {formatRupiah(hasil.bersihPetaniRp)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2.5 rounded-control bg-surface-muted p-3.5 text-sm text-muted">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <span>
              Catatan: Harga acuan pemerintah dapat berubah; periksa sumber resmi (nilai bawaan
              mengacu pada Kepbadan Nomor 2 Tahun 2025: GKP Rp6.500/kg dan GKG penggilingan
              Rp8.000/kg).
            </span>
          </div>
        </section>

        {/* Perkiraan Kebutuhan Sekam Padi */}
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-warn" />
            <h2 className="text-lg font-semibold text-ink">Perkiraan Kebutuhan Sekam Padi</h2>
          </div>

          <dl className="mt-5 space-y-3 border-t border-border pt-4 text-base">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Massa Air yang Diuapkan</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatAngka(hasil.massaAirDiuapkanKg, 1)} kg
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Total Energi Pengeringan</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatAngka(hasil.energiPengeringanMj, 1)} MJ
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
              <dt className="font-semibold text-ink">Kebutuhan Sekam (bila penuh sekam)</dt>
              <dd className="text-xl font-semibold tabular-nums text-warn">
                {formatAngka(hasil.perkiraanSekamKg, 1)} kg
              </dd>
            </div>
          </dl>

          <div className="mt-5 space-y-3 rounded-control bg-surface-muted p-4 text-sm text-muted">
            <p className="font-semibold text-ink">Catatan Parameter Energi:</p>
            <ul className="space-y-1">
              <li>
                • Energi spesifik:{' '}
                <strong className="font-semibold tabular-nums text-ink">
                  {formatAngka(state.settings.energiSpesifikMjPerKgAir, 1)} MJ/kg air
                </strong>{' '}
                — Asumsi, belum bersumber
              </li>
              <li>
                • Nilai kalor sekam:{' '}
                <strong className="font-semibold tabular-nums text-ink">
                  {formatAngka(state.settings.nilaiKalorSekamMjPerKg, 1)} MJ/kg
                </strong>{' '}
                — Asumsi, belum bersumber
              </li>
              <li>
                • Efisiensi pembakaran:{' '}
                <strong className="font-semibold tabular-nums text-ink">
                  {formatAngka(state.settings.efisiensiPembakaranSekam * 100, 0)}%
                </strong>{' '}
                — Asumsi, belum bersumber
              </li>
            </ul>
            <div className="pt-1">
              <label htmlFor="calc-sumber-energi" className="block text-sm font-semibold text-ink">
                Sumber (opsional)
              </label>
              <input
                id="calc-sumber-energi"
                type="text"
                maxLength={250}
                value={state.settings.sumberParameterEnergi ?? ''}
                onChange={(e) =>
                  simpanPengaturan({
                    ...state.settings,
                    sumberParameterEnergi: e.target.value,
                  })
                }
                placeholder="Isi sumber rujukan parameter bila sudah tersedia"
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
              />
            </div>
            <p>
              Pada mode Surya dominan, pemakaian sekam jauh lebih hemat dibanding perhitungan penuh
              sekam.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
