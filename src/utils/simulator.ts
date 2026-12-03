import {
  AppSettings,
  DryingSession,
  EnergyMode,
  SensorReading,
  WeatherCondition,
} from '../types/gabahin';

export interface HasilLangkahSimulasi {
  pembacaanBaru: SensorReading;
  modeEnergiBaru: EnergyMode;
  umpanSekamBaru: number;
  menitDiBawahAmbangBaru: number;
  tambahanSekamKg: number;
  jamSimulasiBaru: number;
  selesaiOtomatis: boolean;
  peringatanSuhu?: string;
}

/**
 * Menghitung cahaya matahari simulasi berdasarkan kurva sinus harian (06.00 - 18.00)
 * dengan gangguan awan sesuai kondisi cuaca simulasi.
 */
function hitungCahayaMatahari(jamHari: number, cuaca: WeatherCondition): number {
  const jamNormal = ((jamHari % 24) + 24) % 24;
  if (jamNormal <= 6 || jamNormal >= 18) {
    return 0;
  }
  const fase = ((jamNormal - 6) / 12) * Math.PI;
  const dasar = 1000 * Math.sin(fase);
  const faktorCuaca =
    cuaca === 'cerah' ? 0.94 : cuaca === 'berawan' ? 0.58 : 0.22;
  const gangguanAwan = (Math.random() - 0.5) * (cuaca === 'cerah' ? 80 : 130);
  return Math.max(0, Math.min(1000, dasar * faktorCuaca + gangguanAwan));
}

/**
 * Menghitung satu langkah waktu simulasi IoT.
 * Pada kecepatan 60x, 1 detik nyata = 1 menit simulasi.
 * Pada kecepatan 300x, 1 detik nyata = 5 menit simulasi.
 */
export function jalankanLangkahSimulator(params: {
  sesi: DryingSession;
  settings: AppSettings;
  menitLangkah: number;
  jamSimulasi: number;
  cuaca: WeatherCondition;
  stokSekamTersediaKg: number;
}): HasilLangkahSimulasi {
  const { sesi, settings, menitLangkah, jamSimulasi, cuaca, stokSekamTersediaKg } = params;
  const pembacaanTerakhir = sesi.pembacaan[sesi.pembacaan.length - 1];

  const jamBerikutnya = (jamSimulasi + menitLangkah / 60) % 24;
  const cahayaWm2 = hitungCahayaMatahari(jamBerikutnya, cuaca);

  // Suhu udara luar 26-34 C, lebih hangat di siang hari
  const puncakSiang = Math.max(0, Math.sin((((jamBerikutnya - 6) / 12) * Math.PI)));
  const suhuLuarC = Math.max(
    26,
    Math.min(34, 26.5 + puncakSiang * 6.5 + (Math.random() - 0.5) * 0.6)
  );

  // Kelembapan udara luar 60-90%, lebih lembap saat pagi/sore atau mendung
  const bonusMendung = cuaca === 'mendung' ? 9 : cuaca === 'berawan' ? 4 : 0;
  const kelembapanLuarPersen = Math.max(
    60,
    Math.min(90, 84 - puncakSiang * 18 + bonusMendung + (Math.random() - 0.5) * 2)
  );

  let umpanSekam = sesi.umpanSekamSaatIni;
  let menitDiBawahAmbang = sesi.menitDiBawahAmbang;

  // Hitung suhu saat ini sebelum penyesuaian umpan sekam
  const pemanasanAwal = stokSekamTersediaKg > 0.1 ? umpanSekam * 15 : 0;
  const suhuSementara = suhuLuarC + 0.018 * cahayaWm2 + pemanasanAwal;

  // Aturan kendali mode energi dari spesifikasi
  let peringatanSuhu: string | undefined;
  if (suhuSementara < settings.ambangSuhuBawahC) {
    menitDiBawahAmbang += menitLangkah;
    if (menitDiBawahAmbang > 5 && stokSekamTersediaKg > 0.1) {
      umpanSekam = Math.min(1, umpanSekam + 0.25);
    }
    if (menitDiBawahAmbang > 5 && stokSekamTersediaKg <= 0.1) {
      peringatanSuhu = `Suhu pengering (${suhuSementara.toFixed(1)} °C) di bawah ambang ${settings.ambangSuhuBawahC} °C dan stok sekam habis.`;
    }
  } else {
    menitDiBawahAmbang = 0;
  }

  if (suhuSementara > settings.ambangSuhuAtasC) {
    umpanSekam = Math.max(0, umpanSekam - 0.35);
    if (suhuSementara > settings.ambangSuhuAtasC + 2) {
      peringatanSuhu = `Suhu udara pengering (${suhuSementara.toFixed(1)} °C) melewati batas atas ${settings.ambangSuhuAtasC} °C. Katup pengaman dibuka dan umpan sekam diturunkan.`;
    }
  } else if (
    cahayaWm2 >= settings.ambangCahayaSuryaWm2 &&
    suhuLuarC + 0.018 * cahayaWm2 >= settings.ambangSuhuBawahC + 1.5
  ) {
    // Energi surya mencukupi tanpa perlu sekam
    umpanSekam = Math.max(0, umpanSekam - 0.25);
  }

  const pemanasanSekamC = stokSekamTersediaKg > 0.1 ? umpanSekam * 15 : 0;
  const suhuPengeringC = Number(
    (suhuLuarC + 0.018 * cahayaWm2 + pemanasanSekamC).toFixed(1)
  );

  // Kelembapan di ruang pengering turun sebanding kenaikan suhu ruang pengering
  const selisihSuhu = Math.max(0, suhuPengeringC - suhuLuarC);
  const kelembapanPengeringPersen = Number(
    Math.max(22, Math.min(88, kelembapanLuarPersen - selisihSuhu * 1.45)).toFixed(1)
  );

  // Tentukan mode energi
  let modeEnergiBaru: EnergyMode = 'Surya';
  if (pemanasanSekamC > 0.5 && cahayaWm2 >= settings.ambangCahayaSuryaWm2) {
    modeEnergiBaru = 'Hibrida';
  } else if (pemanasanSekamC > 0.5 && cahayaWm2 < settings.ambangCahayaSuryaWm2) {
    modeEnergiBaru = 'Sekam';
  } else if (pemanasanSekamC > 0.5) {
    modeEnergiBaru = 'Hibrida';
  } else {
    modeEnergiBaru = 'Surya';
  }

  const kontribusiSurya = 0.018 * cahayaWm2;
  const totalPemanasan = kontribusiSurya + pemanasanSekamC;
  const persenSurya =
    totalPemanasan > 0.1
      ? Math.round((kontribusiSurya / totalPemanasan) * 100)
      : modeEnergiBaru === 'Surya'
        ? 100
        : 0;

  // Kurva pengeringan M(t) = Me + (M_sebelumnya - Me) * exp(-k * dt_jam)
  const me = 0.10;
  const mSebelumnya =
    (pembacaanTerakhir?.estimasiKadarAirPersen ?? sesi.m0Persen) / 100;
  const k = Math.max(
    0.02,
    0.22 *
      (1 + 0.04 * (suhuPengeringC - 45)) *
      (1.3 - kelembapanPengeringPersen / 100)
  );
  const dtJam = menitLangkah / 60;
  const mBaruPecahan = Math.max(
    me + 0.005,
    me + (mSebelumnya - me) * Math.exp(-k * dtJam)
  );
  const estimasiKadarAirPersen = Number((mBaruPecahan * 100).toFixed(2));

  // Berat gabah W_t = W0 * (1 - M0) / (1 - M_t) + gangguan acak kecil (sekitar ±0.3 kg)
  const m0Pecahan = sesi.m0Persen / 100;
  const beratIdeal = (sesi.w0Kg * (1 - m0Pecahan)) / (1 - mBaruPecahan);
  const gangguanSensor = (Math.random() - 0.5) * 0.6;
  const beratKg = Number(Math.max(sesi.beratTargetKg * 0.96, beratIdeal + gangguanSensor).toFixed(1));

  const waktuMenitBaru = (pembacaanTerakhir?.waktuMenit ?? 0) + menitLangkah;
  const jamBulat = Math.floor(jamBerikutnya);
  const menitBulat = Math.floor((jamBerikutnya - jamBulat) * 60);
  const jamLabel = `${String(jamBulat).padStart(2, '0')}.${String(menitBulat).padStart(2, '0')}`;

  // Laju pemakaian sekam sekitar 2.5 - 8 kg per jam sesuai tingkat umpan
  const tambahanSekamKg =
    pemanasanSekamC > 0.5 ? Number(((umpanSekam * 7.5 * menitLangkah) / 60).toFixed(2)) : 0;

  const pembacaanBaru: SensorReading = {
    id: `rd-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    sessionId: sesi.id,
    waktuMenit: waktuMenitBaru,
    jamLabel,
    suhuPengeringC,
    kelembapanPersen: kelembapanPengeringPersen,
    suhuLuarC: Number(suhuLuarC.toFixed(1)),
    kelembapanLuarPersen: Number(kelembapanLuarPersen.toFixed(1)),
    cahayaWm2: Math.round(cahayaWm2),
    beratKg,
    estimasiKadarAirPersen,
    modeEnergi: modeEnergiBaru,
    persenSurya,
    tingkatUmpanSekam: Number(umpanSekam.toFixed(2)),
  };

  const selesaiOtomatis = estimasiKadarAirPersen <= sesi.targetKadarAirPersen;

  return {
    pembacaanBaru,
    modeEnergiBaru,
    umpanSekamBaru: Number(umpanSekam.toFixed(2)),
    menitDiBawahAmbangBaru: menitDiBawahAmbang,
    tambahanSekamKg,
    jamSimulasiBaru: jamBerikutnya,
    selesaiOtomatis,
    peringatanSuhu,
  };
}
