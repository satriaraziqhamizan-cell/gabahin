import React, { useState } from 'react';
import { CheckCircle2, Plus, RotateCcw, Settings, Users } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { AppSettings, UserRole } from '../types/gabahin';

export const AdminSettingsScreen: React.FC = () => {
  const {
    state,
    simpanPengaturan,
    tambahPengguna,
    tambahUnitPengering,
    resetDataContoh,
  } = useGabahin();

  const [form, setForm] = useState<AppSettings>(state.settings);
  const [pesan, setPesan] = useState<string>('');
  const [galat, setGalat] = useState<string>('');
  const [konfirmasiReset, setKonfirmasiReset] = useState<boolean>(false);

  // Tambah pengguna baru
  const [namaBaru, setNamaBaru] = useState<string>('');
  const [peranBaru, setPeranBaru] = useState<UserRole>('petani');
  const [kontakBaru, setKontakBaru] = useState<string>('');

  // Tambah unit pengering baru
  const [namaUnitBaru, setNamaUnitBaru] = useState<string>('');
  const [lokasiUnitBaru, setLokasiUnitBaru] = useState<string>('');
  const [kapasitasUnitBaru, setKapasitasUnitBaru] = useState<string>('1000');

  const updateAngka = (field: keyof AppSettings, nilai: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: Number(nilai) || 0,
    }));
  };

  const handleSimpan = (e: React.FormEvent) => {
    e.preventDefault();
    setGalat('');
    setPesan('');

    const totalBagi =
      form.bagiHasilOperasionalPersen +
      form.bagiHasilOperatorPersen +
      form.bagiHasilKasKoperasiPersen;

    if (Math.round(totalBagi) !== 100) {
      setGalat(
        `Jumlah persentase bagi hasil harus tepat 100% (saat ini ${totalBagi}%).`
      );
      return;
    }

    if (form.ambangSuhuBawahC >= form.ambangSuhuAtasC) {
      setGalat('Ambang suhu bawah harus lebih kecil daripada ambang suhu atas.');
      return;
    }

    simpanPengaturan(form);
    setPesan('Pengaturan tarif, ambang sensor, dan parameter koperasi berhasil disimpan.');
  };

  const handleTambahPengguna = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaBaru.trim()) return;
    tambahPengguna({
      nama: namaBaru.trim(),
      peran: peranBaru,
      kontak: kontakBaru.trim() || '-',
      kelompokTani: 'Anggota Baru',
    });
    setNamaBaru('');
    setKontakBaru('');
    setPesan(`Pengguna ${namaBaru.trim()} berhasil ditambahkan.`);
  };

  const handleTambahUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaUnitBaru.trim()) return;
    tambahUnitPengering({
      namaUnit: namaUnitBaru.trim(),
      lokasi: lokasiUnitBaru.trim() || 'Balai Desa',
      kapasitasKg: Number(kapasitasUnitBaru) || 1000,
      terkalibrasiPada: new Date().toISOString().slice(0, 10),
      catatanKalibrasi: 'Unit baru terdaftar.',
    });
    setNamaUnitBaru('');
    setLokasiUnitBaru('');
    setPesan(`Unit ${namaUnitBaru.trim()} berhasil ditambahkan.`);
  };

  return (
    <div className="space-y-6">
      {pesan && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-control border border-success-border bg-success-bg px-4 py-3 text-base font-medium text-success"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{pesan}</span>
        </div>
      )}

      {galat && (
        <div
          role="alert"
          className="rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
        >
          {galat}
        </div>
      )}

      <form
        onSubmit={handleSimpan}
        className="space-y-6 rounded-card border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Settings className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold text-ink">Pengaturan Koperasi</h1>
            </div>
            <p className="mt-1 text-base text-muted">
              Atur tarif jasa pengeringan, harga acuan, ambang kendali suhu, dan parameter energi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setKonfirmasiReset(true)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-danger-border bg-danger-bg px-4 py-2 text-base font-semibold text-danger hover:bg-surface-muted shrink-0"
          >
            <RotateCcw className="h-5 w-5 shrink-0" />
            <span>Reset Data Contoh</span>
          </button>
        </div>

        {/* Tarif & Harga Acuan */}
        <div className="border-t border-border pt-5">
          <h2 className="text-lg font-semibold text-ink">Tarif dan Harga Acuan</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="set-tarif" className="block text-sm font-semibold text-ink">
                Tarif Jasa Pengeringan (Rp/kg)
              </label>
              <input
                id="set-tarif"
                type="number"
                value={form.tarifJasaPerKg}
                onChange={(e) => updateAngka('tarifJasaPerKg', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-gkp" className="block text-sm font-semibold text-ink">
                Harga Acuan GKP (Rp/kg)
              </label>
              <input
                id="set-gkp"
                type="number"
                value={form.hargaGkpPerKg}
                onChange={(e) => updateAngka('hargaGkpPerKg', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-gkg" className="block text-sm font-semibold text-ink">
                Harga Acuan GKG (Rp/kg)
              </label>
              <input
                id="set-gkg"
                type="number"
                value={form.hargaGkgPerKg}
                onChange={(e) => updateAngka('hargaGkgPerKg', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
          </div>
        </div>

        {/* Ambang Kendali Pengering */}
        <div className="border-t border-border pt-5">
          <h2 className="text-lg font-semibold text-ink">Ambang Sensor dan Target Mutu</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="set-suhu-bawah" className="block text-sm font-semibold text-ink">
                Ambang Suhu Bawah (°C)
              </label>
              <input
                id="set-suhu-bawah"
                type="number"
                value={form.ambangSuhuBawahC}
                onChange={(e) => updateAngka('ambangSuhuBawahC', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-suhu-atas" className="block text-sm font-semibold text-ink">
                Ambang Suhu Atas (°C)
              </label>
              <input
                id="set-suhu-atas"
                type="number"
                value={form.ambangSuhuAtasC}
                onChange={(e) => updateAngka('ambangSuhuAtasC', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-target-mc" className="block text-sm font-semibold text-ink">
                Target Kadar Air (%)
              </label>
              <input
                id="set-target-mc"
                type="number"
                step={0.5}
                value={form.targetKadarAirPersen}
                onChange={(e) => updateAngka('targetKadarAirPersen', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-batas-sekam" className="block text-sm font-semibold text-ink">
                Batas Stok Sekam Minimum (kg)
              </label>
              <input
                id="set-batas-sekam"
                type="number"
                value={form.batasStokSekamMinimumKg}
                onChange={(e) => updateAngka('batasStokSekamMinimumKg', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
          </div>
        </div>

        {/* Parameter Kalor & Bagi Hasil */}
        <div className="border-t border-border pt-5">
          <h2 className="text-lg font-semibold text-ink">
            Parameter Energi Sekam dan Bagi Hasil
          </h2>
          <p className="mt-1 text-sm text-muted">
            Energi spesifik, nilai kalor sekam, dan efisiensi pembakaran berstatus{' '}
            <strong className="font-semibold text-ink">Asumsi, belum bersumber</strong> dan dapat
            disesuaikan bila sudah ada rujukan resmi.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="set-e-spesifik" className="block text-sm font-semibold text-ink">
                Energi Spesifik (MJ/kg air)
              </label>
              <input
                id="set-e-spesifik"
                type="number"
                step={0.1}
                value={form.energiSpesifikMjPerKgAir}
                onChange={(e) => updateAngka('energiSpesifikMjPerKgAir', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
              <p className="mt-1 text-sm text-muted">Asumsi, belum bersumber</p>
            </div>
            <div>
              <label htmlFor="set-kalor" className="block text-sm font-semibold text-ink">
                Nilai Kalor Sekam (MJ/kg)
              </label>
              <input
                id="set-kalor"
                type="number"
                step={0.5}
                value={form.nilaiKalorSekamMjPerKg}
                onChange={(e) => updateAngka('nilaiKalorSekamMjPerKg', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
              <p className="mt-1 text-sm text-muted">Asumsi, belum bersumber</p>
            </div>
            <div>
              <label htmlFor="set-efisiensi" className="block text-sm font-semibold text-ink">
                Efisiensi Pembakaran (0,1–1,0)
              </label>
              <input
                id="set-efisiensi"
                type="number"
                step={0.05}
                min={0.1}
                max={1}
                value={form.efisiensiPembakaranSekam}
                onChange={(e) => updateAngka('efisiensiPembakaranSekam', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
              <p className="mt-1 text-sm text-muted">Asumsi, belum bersumber</p>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="set-sumber-energi" className="block text-sm font-semibold text-ink">
              Sumber (opsional)
            </label>
            <input
              id="set-sumber-energi"
              type="text"
              maxLength={250}
              value={form.sumberParameterEnergi ?? ''}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sumberParameterEnergi: e.target.value,
                }))
              }
              placeholder="Contoh: Rujukan jurnal pengeringan padi atau spesifikasi tungku sekam"
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="set-bh-op" className="block text-sm font-semibold text-ink">
                Bagi Hasil Operasional (%)
              </label>
              <input
                id="set-bh-op"
                type="number"
                value={form.bagiHasilOperasionalPersen}
                onChange={(e) => updateAngka('bagiHasilOperasionalPersen', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-bh-opr" className="block text-sm font-semibold text-ink">
                Bagi Hasil Operator (%)
              </label>
              <input
                id="set-bh-opr"
                type="number"
                value={form.bagiHasilOperatorPersen}
                onChange={(e) => updateAngka('bagiHasilOperatorPersen', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
            <div>
              <label htmlFor="set-bh-kas" className="block text-sm font-semibold text-ink">
                Bagi Hasil Kas Koperasi (%)
              </label>
              <input
                id="set-bh-kas"
                type="number"
                value={form.bagiHasilKasKoperasiPersen}
                onChange={(e) => updateAngka('bagiHasilKasKoperasiPersen', e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[48px] items-center justify-center rounded-control bg-accent px-6 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
        >
          Simpan Semua Pengaturan
        </button>
      </form>

      {/* Kelola Pengguna & Unit Pengering */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold text-ink">Daftar Pengguna</h2>
          </div>

          <ul className="mt-4 divide-y divide-border border-t border-border">
            {state.users.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-3 text-base">
                <div>
                  <p className="font-semibold text-ink">{u.nama}</p>
                  <p className="text-sm text-muted">
                    {u.peran.toUpperCase()} · {u.kontak}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleTambahPengguna} className="mt-4 space-y-3 border-t border-border pt-4">
            <p className="text-base font-semibold text-ink">Tambah Anggota Baru</p>
            <div>
              <label htmlFor="new-user-name" className="block text-sm font-semibold text-ink">
                Nama Lengkap
              </label>
              <input
                id="new-user-name"
                type="text"
                value={namaBaru}
                onChange={(e) => setNamaBaru(e.target.value)}
                placeholder="Nama lengkap"
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-user-role" className="block text-sm font-semibold text-ink">
                  Peran
                </label>
                <select
                  id="new-user-role"
                  value={peranBaru}
                  onChange={(e) => setPeranBaru(e.target.value as UserRole)}
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
                >
                  <option value="petani">Petani</option>
                  <option value="operator">Operator</option>
                  <option value="admin">Pengurus</option>
                </select>
              </div>
              <div>
                <label htmlFor="new-user-phone" className="block text-sm font-semibold text-ink">
                  Nomor Telepon
                </label>
                <input
                  id="new-user-phone"
                  type="text"
                  value={kontakBaru}
                  onChange={(e) => setKontakBaru(e.target.value)}
                  placeholder="0812..."
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <Plus className="h-5 w-5 shrink-0 text-accent" />
              <span>Tambah Pengguna</span>
            </button>
          </form>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Unit Pengering Terdaftar</h2>
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {state.units.map((u) => (
              <li key={u.id} className="py-3 text-base">
                <p className="font-semibold text-ink">{u.namaUnit}</p>
                <p className="text-sm text-muted tabular-nums">
                  {u.lokasi} · Kapasitas {u.kapasitasKg} kg
                </p>
              </li>
            ))}
          </ul>

          <form onSubmit={handleTambahUnit} className="mt-4 space-y-3 border-t border-border pt-4">
            <p className="text-base font-semibold text-ink">Tambah Unit Pengering</p>
            <div>
              <label htmlFor="new-unit-name" className="block text-sm font-semibold text-ink">
                Nama Unit Pengering
              </label>
              <input
                id="new-unit-name"
                type="text"
                value={namaUnitBaru}
                onChange={(e) => setNamaUnitBaru(e.target.value)}
                placeholder="Nama unit pengering"
                className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-unit-loc" className="block text-sm font-semibold text-ink">
                  Lokasi
                </label>
                <input
                  id="new-unit-loc"
                  type="text"
                  value={lokasiUnitBaru}
                  onChange={(e) => setLokasiUnitBaru(e.target.value)}
                  placeholder="Dusun / gudang"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-subtle"
                />
              </div>
              <div>
                <label htmlFor="new-unit-cap" className="block text-sm font-semibold text-ink">
                  Kapasitas (kg)
                </label>
                <input
                  id="new-unit-cap"
                  type="number"
                  value={kapasitasUnitBaru}
                  onChange={(e) => setKapasitasUnitBaru(e.target.value)}
                  placeholder="1000"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <Plus className="h-5 w-5 shrink-0 text-accent" />
              <span>Tambah Unit</span>
            </button>
          </form>
        </section>
      </div>

      {konfirmasiReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="w-full max-w-md rounded-card border border-border bg-surface p-6"
          >
            <h3 id="reset-dialog-title" className="text-lg font-semibold text-danger">
              Reset ke Data Contoh Awal?
            </h3>
            <p className="mt-2 text-base text-ink">
              Semua perubahan antrean, sesi simulasi, stok sekam, dan pengaturan akan dikembalikan ke
              kondisi awal demo lomba.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  resetDataContoh();
                  setKonfirmasiReset(false);
                  setPesan('Data contoh awal berhasil dipulihkan.');
                }}
                className="flex min-h-[48px] flex-1 items-center justify-center rounded-control bg-danger px-4 py-3 text-base font-semibold text-on-accent hover:bg-danger-hover"
              >
                Ya, Reset Data
              </button>
              <button
                type="button"
                onClick={() => setKonfirmasiReset(false)}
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
