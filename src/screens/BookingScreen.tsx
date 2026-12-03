import React, { useState } from 'react';
import { AlertTriangle, CalendarPlus, CheckCircle2, MapPin } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';
import { Booking } from '../types/gabahin';
import {
  formatAngka,
  formatRupiah,
  hitungEkonomiDanSekam,
} from '../utils/formulas';

export const BookingScreen: React.FC = () => {
  const { state, activeUser, tambahAntrean, setActiveScreen } = useGabahin();
  const [unitId, setUnitId] = useState<string>(state.units[0]?.id ?? 'unit-01');
  const [tanggal, setTanggal] = useState<string>('2026-12-03');
  const [jumlahKg, setJumlahKg] = useState<string>('1000');
  const [kadarAir, setKadarAir] = useState<string>('25');
  const [catatan, setCatatan] = useState<string>('');
  const [koordinatLat, setKoordinatLat] = useState<number | undefined>(undefined);
  const [koordinatLng, setKoordinatLng] = useState<number | undefined>(undefined);
  const [statusLokasi, setStatusLokasi] = useState<string>('');
  const [galat, setGalat] = useState<string>('');
  const [antreanTerkonfirmasi, setAntreanTerkonfirmasi] = useState<Booking | null>(null);

  const beratAngka = Number(jumlahKg) || 0;
  const kadarAirAngka = Number(kadarAir) || 0;
  const unitTerpilih = state.units.find((u) => u.id === unitId) ?? state.units[0];

  const estimasi = hitungEkonomiDanSekam({
    beratAwalKg: beratAngka,
    kadarAirAwalPersen: kadarAirAngka,
    targetKadarAirPersen: state.settings.targetKadarAirPersen,
    hargaGkpPerKg: state.settings.hargaGkpPerKg,
    hargaGkgPerKg: state.settings.hargaGkgPerKg,
    tarifJasaPerKg: state.settings.tarifJasaPerKg,
    energiSpesifikMjPerKgAir: state.settings.energiSpesifikMjPerKgAir,
    nilaiKalorSekamMjPerKg: state.settings.nilaiKalorSekamMjPerKg,
    efisiensiPembakaranSekam: state.settings.efisiensiPembakaranSekam,
  });

  const ambilLokasiSaatIni = () => {
    if (!navigator.geolocation) {
      setStatusLokasi('Perangkat tidak mendukung layanan lokasi GPS.');
      return;
    }
    setStatusLokasi('Sedang mengambil titik koordinat lokasi...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setKoordinatLat(lat);
        setKoordinatLng(lng);
        setStatusLokasi(`Koordinat lahan/jemput tercatat: ${lat}, ${lng}`);
      },
      () => {
        setStatusLokasi(
          'Izin lokasi belum diberikan atau sinyal GPS tidak tersedia. Anda tetap dapat mengirim pesanan tanpa koordinat.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGalat('');

    if (!tanggal) {
      setGalat('Silakan pilih tanggal jadwal pengeringan terlebih dahulu.');
      return;
    }
    if (beratAngka < 50 || beratAngka > (unitTerpilih?.kapasitasKg ?? 2000)) {
      setGalat(
        `Jumlah gabah harus antara 50 kg sampai ${unitTerpilih?.kapasitasKg ?? 1200} kg sesuai kapasitas unit.`
      );
      return;
    }
    if (kadarAirAngka < 15 || kadarAirAngka > 35) {
      setGalat('Perkiraan kadar air awal harus antara 15% sampai 35%.');
      return;
    }

    const hasil = tambahAntrean({
      unitId,
      tanggal,
      jumlahKg: beratAngka,
      kadarAirAwalPerkiraan: kadarAirAngka,
      catatan: catatan.trim(),
      petaniId: activeUser.id,
      koordinatLat,
      koordinatLng,
    });
    setAntreanTerkonfirmasi(hasil);
    setCatatan('');
  };

  if (antreanTerkonfirmasi) {
    return (
      <div className="mx-auto max-w-2xl rounded-card border border-border bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-3 text-accent">
          <CheckCircle2 className="h-7 w-7 shrink-0" />
          <h1 className="text-2xl font-bold text-ink">Pesanan Antrean Diterima</h1>
        </div>

        <p className="mt-3 text-base text-muted">
          Jadwal pengeringan Anda sudah masuk ke daftar antrean koperasi. Tunjukkan nomor antrean
          berikut kepada operator saat mengantar gabah.
        </p>

        <div className="mt-5 rounded-card border border-border bg-surface-muted p-5 text-center">
          <p className="text-sm font-medium text-muted">Nomor Antrean Anda</p>
          <p className="mt-1 font-mono-code text-3xl font-semibold text-accent">
            {antreanTerkonfirmasi.nomorAntrean}
          </p>
          <p className="mt-2 text-base font-medium text-ink tabular-nums">
            {antreanTerkonfirmasi.namaPetani} · {formatAngka(antreanTerkonfirmasi.jumlahKg, 0)} kg ·{' '}
            {antreanTerkonfirmasi.tanggal}
          </p>
          {antreanTerkonfirmasi.koordinatLat !== undefined && (
            <p className="mt-1 text-sm text-muted tabular-nums">
              Lokasi GPS: {antreanTerkonfirmasi.koordinatLat}, {antreanTerkonfirmasi.koordinatLng}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setActiveScreen('beranda_petani')}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
          >
            Kembali ke Beranda
          </button>
          <button
            type="button"
            onClick={() => setAntreanTerkonfirmasi(null)}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-control border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
          >
            Pesan Antrean Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-6 lg:col-span-2"
      >
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Pesan Antrean Pengeringan
          </h1>
          <p className="mt-1 text-base text-muted">
            Isi perkiraan berat gabah dan kadar air awal untuk mendapatkan nomor antrean koperasi.
          </p>
        </div>

        {galat && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{galat}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="booking-unit" className="block text-sm font-semibold text-ink">
              Unit Pengering
            </label>
            <select
              id="booking-unit"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
            >
              {state.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.namaUnit} (Kapasitas {u.kapasitasKg} kg)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="booking-tanggal" className="block text-sm font-semibold text-ink">
              Tanggal Pengeringan
            </label>
            <input
              id="booking-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
            />
          </div>

          <div>
            <label htmlFor="booking-kg" className="block text-sm font-semibold text-ink">
              Perkiraan Jumlah Gabah (kilogram)
            </label>
            <input
              id="booking-kg"
              type="number"
              min={50}
              max={unitTerpilih?.kapasitasKg ?? 1200}
              step={10}
              value={jumlahKg}
              onChange={(e) => setJumlahKg(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>

          <div>
            <label htmlFor="booking-mc" className="block text-sm font-semibold text-ink">
              Perkiraan Kadar Air Awal (%)
            </label>
            <input
              id="booking-mc"
              type="number"
              min={15}
              max={35}
              step={0.5}
              value={kadarAir}
              onChange={(e) => setKadarAir(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
            />
          </div>
        </div>

        {kadarAirAngka > 25 && (
          <div className="flex items-start gap-3 rounded-control border border-warn-border bg-warn-bg px-4 py-3 text-sm font-medium text-warn">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Kadar air di atas 25% berisiko terkena potongan harga (rafaksi) bila dijual basah.
              Pengeringan hingga 14% membantu menjaga mutu gabah.
            </span>
          </div>
        )}

        {/* Lokasi GPS Lahan / Titik Jemput */}
        <div className="border-t border-border pt-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-ink">
                Titik Lokasi Lahan atau Jemput (opsional)
              </p>
              <p className="text-sm text-muted">
                Membantu operator mengetahui lokasi panen bila perlu penjemputan karung gabah.
              </p>
            </div>
            <button
              type="button"
              onClick={ambilLokasiSaatIni}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink hover:bg-surface-muted shrink-0"
            >
              <MapPin className="h-5 w-5 shrink-0 text-accent" />
              <span>Ambil Lokasi GPS</span>
            </button>
          </div>
          {statusLokasi && (
            <p className="mt-2 text-sm font-medium text-accent tabular-nums">
              {statusLokasi}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="booking-catatan" className="block text-sm font-semibold text-ink">
            Catatan untuk Operator (opsional)
          </label>
          <textarea
            id="booking-catatan"
            rows={3}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: Varietas Inpari 32, panen pagi, diantar pukul 08.00."
            className="mt-1.5 w-full rounded-control border border-border-strong bg-surface p-3 text-base text-ink placeholder:text-subtle"
          />
        </div>

        <button
          type="submit"
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent transition hover:bg-accent-hover"
        >
          <CalendarPlus className="h-5 w-5 shrink-0" />
          <span>Kirim Pesanan Antrean</span>
        </button>
      </form>

      {/* Pratinjau Estimasi Hasil */}
      <aside className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Pratinjau Estimasi</h2>
        <p className="mt-1 text-sm text-muted">
          Berdasarkan tarif jasa {formatRupiah(state.settings.tarifJasaPerKg)} per kilogram gabah
          basah.
        </p>

        <dl className="mt-5 space-y-3 border-t border-border pt-4 text-base">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Target Kadar Air</dt>
            <dd className="font-semibold tabular-nums text-accent">
              {state.settings.targetKadarAirPersen}%
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Berat Akhir (GKG)</dt>
            <dd className="font-semibold tabular-nums text-ink">
              {formatAngka(estimasi.beratGkgTargetKg, 1)} kg
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Air Diuapkan</dt>
            <dd className="font-semibold tabular-nums text-ink">
              {formatAngka(estimasi.massaAirDiuapkanKg, 1)} kg
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Perkiraan Biaya Jasa</dt>
            <dd className="font-semibold tabular-nums text-ink">
              {formatRupiah(estimasi.biayaJasaRp)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <dt className="font-semibold text-ink">Estimasi Bersih Tambahan</dt>
            <dd className="font-semibold tabular-nums text-accent">
              {formatRupiah(estimasi.bersihPetaniRp)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 rounded-control bg-surface-muted p-4 text-sm text-muted">
          <p>
            Lokasi Unit: <strong className="text-ink">{unitTerpilih?.lokasi}</strong>
          </p>
          {unitTerpilih?.koordinatLat !== undefined && (
            <p className="mt-1 tabular-nums">
              Koordinat Unit: {unitTerpilih.koordinatLat}, {unitTerpilih.koordinatLng}
            </p>
          )}
          <p className="mt-1 tabular-nums">
            Kapasitas maksimal unit: {formatAngka(unitTerpilih?.kapasitasKg ?? 1200, 0)} kg.
          </p>
        </div>
      </aside>
    </div>
  );
};
