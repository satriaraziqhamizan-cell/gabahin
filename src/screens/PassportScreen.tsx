import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Copy,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SimulationBanner } from '../components/SimulationBanner';
import { useGabahin } from '../context/GabahinContext';
import { QualityPassport } from '../types/gabahin';
import {
  formatAngka,
  formatDurasiMenit,
  formatTanggalIndonesia,
} from '../utils/formulas';
import {
  bacaPasporDariUrl,
  buatUrlVerifikasiPaspor,
} from '../utils/passportUrl';

interface BarcodeResult {
  rawValue?: string;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): {
    detect: (source: HTMLVideoElement) => Promise<BarcodeResult[]>;
  };
}

export const PassportScreen: React.FC<{ modeVerifikasiOnly?: boolean }> = ({
  modeVerifikasiOnly = false,
}) => {
  const {
    state,
    canGoBack,
    selectedPassportNumber,
    urlPassport,
    setSelectedPassportNumber,
    setActiveScreen,
    kembaliKeLayarSebelumnya,
    keluarPeran,
  } = useGabahin();

  const [cariNomor, setCariNomor] = useState<string>(selectedPassportNumber);
  const [scannedUrlPassport, setScannedUrlPassport] = useState<QualityPassport | null>(null);
  const [tersalin, setTersalin] = useState<boolean>(false);

  // Kamera Pemindai QR
  const [kameraAktif, setKameraAktif] = useState<boolean>(false);
  const [statusKamera, setStatusKamera] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const hentikanKamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setKameraAktif(false);
  };

  useEffect(() => {
    setCariNomor(selectedPassportNumber);
  }, [selectedPassportNumber, modeVerifikasiOnly]);

  useEffect(() => {
    if (!modeVerifikasiOnly && streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setKameraAktif(false);
    }
  }, [modeVerifikasiOnly]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!kameraAktif) return;

    let timer: number | null = null;
    const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
      .BarcodeDetector;

    if (Detector && videoRef.current) {
      const detector = new Detector({ formats: ['qr_code'] });
      timer = window.setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const nilai = codes[0]?.rawValue;
          if (nilai) {
            let nomorEkstrak = nilai.trim();
            const pasporDariQr = bacaPasporDariUrl(nilai);
            if (pasporDariQr) {
              setScannedUrlPassport(pasporDariQr);
              nomorEkstrak = pasporDariQr.nomor;
            } else {
              try {
                const url = new URL(nilai);
                const param = url.searchParams.get('paspor');
                if (param) nomorEkstrak = param;
              } catch {
                // Bukan URL penuh, gunakan teks langsung
              }
            }
            setCariNomor(nomorEkstrak);
            setSelectedPassportNumber(nomorEkstrak);
            setStatusKamera(`Kode QR terbaca: ${nomorEkstrak}`);
            hentikanKamera();
          }
        } catch {
          // Lanjutkan pemindaian frame berikutnya
        }
      }, 400);
    }

    return () => {
      if (timer !== null) window.clearInterval(timer);
    };
  }, [kameraAktif, setSelectedPassportNumber]);

  const mulaiKamera = async () => {
    setStatusKamera('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusKamera(
        'Peramban ini belum mendukung akses kamera. Silakan masukkan nomor Paspor secara manual.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setKameraAktif(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
      const hasDetector = Boolean(
        (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector
      );
      setStatusKamera(
        hasDetector
          ? 'Arahkan kamera ke kode QR Paspor Mutu Gabah.'
          : 'Kamera aktif. Jika peramban tidak memindai otomatis, ketik nomor Paspor yang tertera di bawah kode QR.'
      );
    } catch {
      setStatusKamera(
        'Izin kamera ditolak atau kamera tidak tersedia. Anda tetap dapat memeriksa Paspor lewat kolom nomor di bawah.'
      );
    }
  };

  const nomorDicari = modeVerifikasiOnly ? cariNomor.trim() : selectedPassportNumber;
  const pasporLokal =
    state.passports.find(
      (p) =>
        p.nomor.toLowerCase() === nomorDicari.toLowerCase() ||
        p.kodeVerifikasi.toLowerCase() === nomorDicari.toLowerCase()
    ) ?? null;

  const kandidatUrl = scannedUrlPassport ?? urlPassport ?? bacaPasporDariUrl(window.location.search);
  const pasporDariUrlCocok =
    kandidatUrl &&
    (kandidatUrl.nomor.toLowerCase() === nomorDicari.toLowerCase() ||
      kandidatUrl.kodeVerifikasi.toLowerCase() === nomorDicari.toLowerCase())
      ? kandidatUrl
      : null;

  const paspor = pasporLokal ?? pasporDariUrlCocok;
  const sumberDariUrl = !pasporLokal && Boolean(pasporDariUrlCocok);

  const pasporDitampilkan = modeVerifikasiOnly ? paspor : paspor ?? state.passports[0] ?? null;

  const urlVerifikasi = pasporDitampilkan
    ? buatUrlVerifikasiPaspor(window.location.origin, pasporDitampilkan)
    : window.location.origin;

  const handleSalin = async () => {
    if (!pasporDitampilkan) return;
    try {
      await navigator.clipboard.writeText(urlVerifikasi);
      setTersalin(true);
      window.setTimeout(() => setTersalin(false), 2500);
    } catch {
      // Abaikan jika clipboard dibatasi
    }
  };

  return (
    <div className="space-y-6">
      <SimulationBanner />

      {/* Bilah Pilihan / Pencarian + Pemindai Kamera */}
      <section className="no-print rounded-card border border-border bg-surface p-5 sm:p-6">
        {modeVerifikasiOnly && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => (canGoBack ? kembaliKeLayarSebelumnya() : keluarPeran())}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2.5 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <ArrowLeft className="h-5 w-5 shrink-0 text-muted" />
              <span>{canGoBack ? 'Kembali' : 'Ke Halaman Awal'}</span>
            </button>
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              {modeVerifikasiOnly ? (
                <ShieldCheck className="h-6 w-6 text-accent" />
              ) : (
                <QrCode className="h-6 w-6 text-accent" />
              )}
              <h1 className="text-2xl font-bold text-ink">
                {modeVerifikasiOnly
                  ? 'Verifikasi Paspor Mutu Gabah'
                  : 'Paspor Mutu Gabah'}
              </h1>
            </div>
            <p className="mt-1 text-base text-muted">
              {modeVerifikasiOnly
                ? 'Tampilan hanya-baca untuk pembeli dan penggilingan guna memastikan mutu gabah.'
                : 'Bukti resmi kadar air dan berat gabah hasil sesi pengeringan dengan kode QR verifikasi.'}
            </p>
          </div>

          {!modeVerifikasiOnly && state.passports.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="pilih-paspor" className="text-sm font-semibold text-ink">
                Pilih Nomor:
              </label>
              <select
                id="pilih-paspor"
                value={pasporDitampilkan?.nomor ?? ''}
                onChange={(e) => setSelectedPassportNumber(e.target.value)}
                className="min-h-[48px] rounded-control border border-border-strong bg-surface px-3 font-mono-code text-base font-semibold text-ink"
              >
                {state.passports.map((p) => (
                  <option key={p.id} value={p.nomor}>
                    {p.nomor} — {p.namaPetani}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {modeVerifikasiOnly && (
          <div className="mt-4 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const nilai = cariNomor.trim();
                const dariInputUrl = bacaPasporDariUrl(nilai);
                if (dariInputUrl) {
                  setScannedUrlPassport(dariInputUrl);
                  setCariNomor(dariInputUrl.nomor);
                  setSelectedPassportNumber(dariInputUrl.nomor);
                } else {
                  setSelectedPassportNumber(nilai);
                }
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="cari-nomor-paspor" className="sr-only">
                Nomor Paspor Mutu Gabah
              </label>
              <input
                id="cari-nomor-paspor"
                type="text"
                value={cariNomor}
                onChange={(e) => setCariNomor(e.target.value)}
                placeholder="Masukkan nomor paspor, contoh: PAS-2026-001"
                className="min-h-[48px] flex-1 rounded-control border border-border-strong bg-surface px-4 font-mono-code text-base font-semibold text-ink placeholder:font-sans placeholder:font-normal placeholder:text-subtle"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
              >
                <Search className="h-5 w-5 shrink-0" />
                <span>Periksa Nomor</span>
              </button>
              <button
                type="button"
                onClick={kameraAktif ? hentikanKamera : mulaiKamera}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control px-5 py-3 text-base font-semibold ${
                  kameraAktif
                    ? 'bg-danger text-on-accent hover:bg-danger-hover'
                    : 'border border-border-strong bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {kameraAktif ? (
                  <>
                    <CameraOff className="h-5 w-5 shrink-0" />
                    <span>Tutup Kamera</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5 shrink-0 text-accent" />
                    <span>Pindai QR Kamera</span>
                  </>
                )}
              </button>
            </form>

            {statusKamera && (
              <p className="rounded-control border border-border bg-surface-muted px-4 py-2.5 text-sm font-medium text-ink">
                {statusKamera}
              </p>
            )}

            {kameraAktif && (
              <div className="overflow-hidden rounded-card border border-border-strong bg-ink">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="mx-auto max-h-72 w-full object-cover"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Dokumen Paspor Mutu Gabah (Siap Cetak) */}
      {pasporDitampilkan ? (
        <article className="print-only-area rounded-card border border-border-strong bg-surface p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/aistudio/Logo_Gabahin__Lumbung_Padi_Pintar_ef8b32bf.png"
                alt="Logo GABAHIN"
                className="h-12 w-12 rounded-control border border-border bg-surface object-contain p-1"
              />
              <div>
                <p className="text-sm font-medium text-muted">
                  Sertifikat Pengeringan Komunal GABAHIN
                </p>
                <h2 className="font-mono-code text-2xl font-bold text-ink">
                  {pasporDitampilkan.nomor}
                </h2>
              </div>
            </div>

            <div className="inline-flex items-center rounded-control border border-warn-border bg-warn-bg px-3.5 py-2 text-sm font-semibold text-warn">
              Status: {pasporDitampilkan.statusSimulasi}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Nama Petani</dt>
                  <dd className="mt-1 text-base font-semibold text-ink">
                    {pasporDitampilkan.namaPetani}
                  </dd>
                </div>
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Tanggal Selesai</dt>
                  <dd className="mt-1 text-base font-semibold text-ink">
                    {formatTanggalIndonesia(pasporDitampilkan.tanggal)}
                  </dd>
                </div>
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Kadar Air Awal → Akhir</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-accent">
                    {formatAngka(pasporDitampilkan.kadarAirAwalPersen, 1)}% →{' '}
                    {formatAngka(pasporDitampilkan.kadarAirAkhirPersen, 1)}%
                  </dd>
                </div>
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Berat Awal → Akhir</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">
                    {formatAngka(pasporDitampilkan.beratAwalKg, 0)} kg →{' '}
                    {formatAngka(pasporDitampilkan.beratAkhirKg, 1)} kg
                  </dd>
                </div>
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Lama Pengeringan</dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-ink">
                    {formatDurasiMenit(pasporDitampilkan.lamaProsesMenit)}
                  </dd>
                </div>
                <div className="border-b border-border pb-3">
                  <dt className="text-sm text-muted">Porsi Energi Surya</dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-accent">
                    {pasporDitampilkan.persenEnergiSurya}% ({pasporDitampilkan.modeEnergiDominan})
                  </dd>
                </div>
              </dl>

              <p className="text-sm text-muted">
                Unit Pengering: <strong className="font-semibold text-ink">{pasporDitampilkan.namaUnit}</strong> · Operator:{' '}
                <strong className="font-semibold text-ink">{pasporDitampilkan.namaOperator}</strong>
              </p>
            </div>

            {/* Kode QR (hitam di atas putih) */}
            <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface p-5 text-center">
              <div className="bg-surface p-2">
                <QRCodeSVG
                  value={urlVerifikasi}
                  size={184}
                  level="M"
                  fgColor="black"
                  bgColor="white"
                />
              </div>
              <p className="mt-3 font-mono-code text-sm font-semibold text-ink">
                {pasporDitampilkan.kodeVerifikasi}
              </p>
              <p className="mt-1 text-sm text-muted">
                Pindai untuk verifikasi hanya-baca tanpa masuk akun.
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4 text-sm text-muted">
            <p className="font-semibold text-ink">Hasil simulasi: data sensor buatan.</p>
            <p className="mt-0.5">
              Dokumen ini diterbitkan oleh prototipe aplikasi GABAHIN dengan label{' '}
              <strong className="font-semibold text-ink">{pasporDitampilkan.statusSimulasi}</strong>
              {sumberDariUrl ? ' (dibaca langsung dari parameter tautan QR).' : '.'}
            </p>
          </div>
        </article>
      ) : (
        <div className="rounded-card border border-danger-border bg-danger-bg p-6 text-center">
          <p className="text-lg font-semibold text-danger">
            Nomor Paspor &ldquo;{nomorDicari}&rdquo; tidak ditemukan.
          </p>
          <p className="mt-1 text-base text-ink">
            Periksa kembali nomor Paspor atau pilih dari daftar paspor yang tersedia.
          </p>
          {state.passports[0] && (
            <button
              type="button"
              onClick={() => {
                setCariNomor(state.passports[0].nomor);
                setSelectedPassportNumber(state.passports[0].nomor);
              }}
              className="mt-4 inline-flex min-h-[48px] items-center rounded-control bg-accent px-5 py-2.5 text-base font-semibold text-on-accent hover:bg-accent-hover"
            >
              Tampilkan Contoh {state.passports[0].nomor}
            </button>
          )}
        </div>
      )}

      {/* Tombol Aksi Cetak & Bagikan */}
      {pasporDitampilkan && (
        <div className="no-print flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
          >
            <Printer className="h-5 w-5 shrink-0" />
            <span>Cetak atau Simpan PDF</span>
          </button>

          <button
            type="button"
            onClick={handleSalin}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
          >
            {tersalin ? (
              <>
                <Check className="h-5 w-5 shrink-0 text-accent" />
                <span>Tautan Verifikasi Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-5 w-5 shrink-0 text-muted" />
                <span>Salin Tautan QR</span>
              </>
            )}
          </button>

          {!modeVerifikasiOnly && (
            <button
              type="button"
              onClick={() => {
                setSelectedPassportNumber(pasporDitampilkan.nomor);
                setActiveScreen('verifikasi_paspor');
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              <ShieldCheck className="h-5 w-5 shrink-0 text-accent" />
              <span>Uji Tampilan Verifikasi &amp; Kamera</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
