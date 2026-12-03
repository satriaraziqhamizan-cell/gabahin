import { EnergyMode, QualityPassport } from '../types/gabahin';

function bersihkanTeks(nilai: string | null, batasMaks: number, bawaan = ''): string {
  if (!nilai) return bawaan;
  const bersih = nilai.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return bersih ? bersih.slice(0, batasMaks) : bawaan;
}

function bacaAngka(
  nilai: string | null,
  min: number,
  max: number,
  bawaan: number
): number {
  if (!nilai) return bawaan;
  const parsed = Number.parseFloat(nilai);
  if (!Number.isFinite(parsed)) return bawaan;
  return Math.min(max, Math.max(min, parsed));
}

function validasiModeEnergi(nilai: string | null): EnergyMode {
  if (nilai === 'Surya' || nilai === 'Sekam' || nilai === 'Hibrida') {
    return nilai;
  }
  return 'Surya';
}

export function buatUrlVerifikasiPaspor(origin: string, paspor: QualityPassport): string {
  const params = new URLSearchParams({
    paspor: paspor.nomor,
    tgl: paspor.tanggal,
    petani: paspor.namaPetani.slice(0, 60),
    op: paspor.namaOperator.slice(0, 60),
    unit: paspor.namaUnit.slice(0, 60),
    m0: String(Number(paspor.kadarAirAwalPersen.toFixed(1))),
    m1: String(Number(paspor.kadarAirAkhirPersen.toFixed(1))),
    w0: String(Number(paspor.beratAwalKg.toFixed(1))),
    w1: String(Number(paspor.beratAkhirKg.toFixed(1))),
    dur: String(Math.round(paspor.lamaProsesMenit)),
    surya: String(Math.round(paspor.persenEnergiSurya)),
    mode: paspor.modeEnergiDominan,
    status: (paspor.statusSimulasi || 'Hasil simulasi').slice(0, 40),
  });

  const base = origin.replace(/\/$/, '');
  return `${base}/?${params.toString()}`;
}

export function bacaPasporDariUrl(searchAtauUrl: string): QualityPassport | null {
  const trimmed = searchAtauUrl.trim();
  if (!trimmed) return null;

  let query = '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      query = new URL(trimmed).search;
    } catch {
      return null;
    }
  } else if (trimmed.startsWith('?')) {
    query = trimmed;
  } else if (trimmed.includes('paspor=')) {
    const idx = trimmed.indexOf('?');
    query = idx >= 0 ? trimmed.slice(idx) : `?${trimmed}`;
  } else {
    return null;
  }

  const params = new URLSearchParams(query);
  const nomor = bersihkanTeks(params.get('paspor'), 40);
  if (!nomor) return null;

  const punyaDataRingkas =
    params.has('petani') ||
    params.has('tgl') ||
    params.has('m0') ||
    params.has('w0') ||
    params.has('op');

  if (!punyaDataRingkas) return null;

  return {
    id: `url-${nomor}`,
    sessionId: 'verifikasi-url',
    nomor,
    tanggal: bersihkanTeks(params.get('tgl'), 20, new Date().toISOString().slice(0, 10)),
    namaPetani: bersihkanTeks(params.get('petani'), 80, 'Petani GABAHIN'),
    namaOperator: bersihkanTeks(params.get('op'), 80, 'Operator Koperasi'),
    namaUnit: bersihkanTeks(params.get('unit'), 80, 'Unit Pengering GABAHIN'),
    kadarAirAwalPersen: bacaAngka(params.get('m0'), 5, 50, 25),
    kadarAirAkhirPersen: bacaAngka(params.get('m1'), 5, 45, 14),
    beratAwalKg: bacaAngka(params.get('w0'), 1, 100000, 1000),
    beratAkhirKg: bacaAngka(params.get('w1'), 1, 100000, 872),
    lamaProsesMenit: Math.round(bacaAngka(params.get('dur'), 0, 10080, 300)),
    persenEnergiSurya: Math.round(bacaAngka(params.get('surya'), 0, 100, 80)),
    modeEnergiDominan: validasiModeEnergi(params.get('mode')),
    statusSimulasi: bersihkanTeks(params.get('status'), 40, 'Hasil simulasi'),
    kodeVerifikasi: `GABAHIN-${nomor}`,
  };
}
