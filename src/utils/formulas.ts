import { AppSettings } from '../types/gabahin';

/**
 * 1. Estimasi kadar air (basis basah) dari berat gabah saat ini.
 * Rumus: M_t = 1 - (W0 * (1 - M0)) / W_t
 * Mengembalikan nilai pecahan (mis. 0.14 untuk 14%).
 */
export function hitungKadarAirDariBerat(
  w0Kg: number,
  m0Pecahan: number,
  wtKg: number
): number {
  if (w0Kg <= 0 || wtKg <= 0) return m0Pecahan;
  const massaKering = w0Kg * (1 - m0Pecahan);
  const mt = 1 - massaKering / wtKg;
  return Math.max(0.05, Math.min(0.45, mt));
}

/**
 * 2. Berat target gabah pada target kadar air (bawaan 14% / 0.14).
 * Rumus: W_target = W0 * (1 - M0) / (1 - target_kadar_air)
 * Contoh verifikasi: 1000 * (1 - 0.25) / (1 - 0.14) = 872.09 kg
 */
export function hitungBeratTarget(
  w0Kg: number,
  m0Persen: number,
  targetKadarAirPersen: number
): number {
  if (w0Kg <= 0) return 0;
  const m0 = Math.min(0.45, Math.max(0.05, m0Persen / 100));
  const mTarget = Math.min(0.35, Math.max(0.05, targetKadarAirPersen / 100));
  return (w0Kg * (1 - m0)) / (1 - mTarget);
}

/**
 * 3. Perhitungan nilai ekonomi pengeringan (GKP ke GKG).
 */
export interface HasilKalkulatorEkonomi {
  beratAwalKg: number;
  beratGkgTargetKg: number;
  massaAirDiuapkanKg: number;
  nilaiGkpRp: number;
  nilaiGkgRp: number;
  selisihKotorRp: number;
  biayaJasaRp: number;
  bersihPetaniRp: number;
  peringatanRafaksi: boolean;
  perkiraanSekamKg: number;
  energiPengeringanMj: number;
}

export function hitungEkonomiDanSekam(params: {
  beratAwalKg: number;
  kadarAirAwalPersen: number;
  targetKadarAirPersen: number;
  hargaGkpPerKg: number;
  hargaGkgPerKg: number;
  tarifJasaPerKg: number;
  energiSpesifikMjPerKgAir: number;
  nilaiKalorSekamMjPerKg: number;
  efisiensiPembakaranSekam: number;
}): HasilKalkulatorEkonomi {
  const w0 = Math.max(0, params.beratAwalKg);
  const beratGkgTargetKg = hitungBeratTarget(
    w0,
    params.kadarAirAwalPersen,
    params.targetKadarAirPersen
  );
  const massaAirDiuapkanKg = Math.max(0, w0 - beratGkgTargetKg);

  const nilaiGkpRp = w0 * Math.max(0, params.hargaGkpPerKg);
  const nilaiGkgRp = beratGkgTargetKg * Math.max(0, params.hargaGkgPerKg);
  const selisihKotorRp = nilaiGkgRp - nilaiGkpRp;
  const biayaJasaRp = Math.max(0, params.tarifJasaPerKg) * w0;
  const bersihPetaniRp = selisihKotorRp - biayaJasaRp;

  const energiPengeringanMj =
    massaAirDiuapkanKg * Math.max(0.1, params.energiSpesifikMjPerKgAir);
  const pembagiSekam =
    Math.max(0.1, params.nilaiKalorSekamMjPerKg) *
    Math.max(0.05, Math.min(1, params.efisiensiPembakaranSekam));
  const perkiraanSekamKg = energiPengeringanMj / pembagiSekam;

  return {
    beratAwalKg: w0,
    beratGkgTargetKg,
    massaAirDiuapkanKg,
    nilaiGkpRp,
    nilaiGkgRp,
    selisihKotorRp,
    biayaJasaRp,
    bersihPetaniRp,
    peringatanRafaksi: params.kadarAirAwalPersen > 25,
    perkiraanSekamKg,
    energiPengeringanMj,
  };
}

export function hitungPerkiraanSekamUntukSesi(
  w0Kg: number,
  m0Persen: number,
  settings: AppSettings
): number {
  const beratTarget = hitungBeratTarget(w0Kg, m0Persen, settings.targetKadarAirPersen);
  const massaAir = Math.max(0, w0Kg - beratTarget);
  const energi = massaAir * settings.energiSpesifikMjPerKgAir;
  const pembagi =
    Math.max(0.1, settings.nilaiKalorSekamMjPerKg) *
    Math.max(0.05, settings.efisiensiPembakaranSekam);
  return energi / pembagi;
}

export function formatRupiah(nominal: number): string {
  const pembulatan = Math.round(nominal);
  const tanda = pembulatan < 0 ? '-' : '';
  const nilaiPositif = Math.abs(pembulatan);
  return `${tanda}Rp${nilaiPositif.toLocaleString('id-ID')}`;
}

export function formatAngka(nilai: number, desimal = 1): string {
  return nilai.toLocaleString('id-ID', {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  });
}

export function formatDurasiMenit(menitTotal: number): string {
  const bulat = Math.max(0, Math.round(menitTotal));
  const jam = Math.floor(bulat / 60);
  const sisaMenit = bulat % 60;
  if (jam === 0) return `${sisaMenit} menit`;
  if (sisaMenit === 0) return `${jam} jam`;
  return `${jam} jam ${sisaMenit} menit`;
}

export function formatTanggalIndonesia(isoAtauTanggal: string): string {
  const date = new Date(isoAtauTanggal);
  if (Number.isNaN(date.getTime())) return isoAtauTanggal;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatWaktuSingkat(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function unduhCsv(namaBerkas: string, baris: string[][]): void {
  const isiCsv = baris
    .map((kolom) =>
      kolom
        .map((sel) => {
          const teks = String(sel ?? '').replace(/"/g, '""');
          return `"${teks}"`;
        })
        .join(',')
    )
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + isiCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement('a');
  tautan.href = url;
  tautan.setAttribute('download', namaBerkas);
  document.body.appendChild(tautan);
  tautan.click();
  document.body.removeChild(tautan);
  URL.revokeObjectURL(url);
}
