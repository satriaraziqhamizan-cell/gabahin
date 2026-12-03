import { AppState, SensorReading } from '../types/gabahin';
import { hitungBeratTarget } from '../utils/formulas';

function buatRiwayatSesiBerjalan(): SensorReading[] {
  const w0 = 1000;
  const m0 = 0.25;
  const titik: SensorReading[] = [];
  const langkahMenit = [0, 30, 60, 90, 120, 150, 180];
  const kadarAirList = [25.0, 23.1, 21.4, 19.8, 18.4, 17.1, 15.9];
  const suhuList = [41.2, 44.8, 47.6, 49.1, 46.5, 44.2, 46.8];
  const kelembapanList = [68.0, 58.5, 51.0, 46.5, 49.2, 52.4, 47.8];
  const cahayaList = [480, 620, 740, 810, 520, 390, 660];
  const modeList: Array<'Surya' | 'Hibrida' | 'Sekam'> = [
    'Surya',
    'Surya',
    'Surya',
    'Surya',
    'Hibrida',
    'Hibrida',
    'Surya',
  ];
  const suryaList = [100, 100, 100, 100, 72, 61, 100];
  const jamList = ['08.30', '09.00', '09.30', '10.00', '10.30', '11.00', '11.30'];

  langkahMenit.forEach((menit, i) => {
    const mFrac = kadarAirList[i] / 100;
    const berat = Number(((w0 * (1 - m0)) / (1 - mFrac)).toFixed(1));
    titik.push({
      id: `rd-run-${i}`,
      sessionId: 'ses-aktif-01',
      waktuMenit: menit,
      jamLabel: jamList[i],
      suhuPengeringC: suhuList[i],
      kelembapanPersen: kelembapanList[i],
      suhuLuarC: 30.2 + i * 0.3,
      kelembapanLuarPersen: 74 - i * 1.5,
      cahayaWm2: cahayaList[i],
      beratKg: berat,
      estimasiKadarAirPersen: kadarAirList[i],
      modeEnergi: modeList[i],
      persenSurya: suryaList[i],
      tingkatUmpanSekam: modeList[i] === 'Hibrida' ? 0.35 : 0,
    });
  });

  return titik;
}

function buatRiwayatSesiSelesai(): SensorReading[] {
  const w0 = 850;
  const m0 = 0.24;
  const langkah = [0, 60, 120, 180, 240, 300, 330];
  const kadarAir = [24.0, 21.2, 18.8, 16.9, 15.4, 14.3, 13.8];
  const suhu = [42.0, 47.5, 49.0, 45.2, 43.8, 44.5, 45.6];
  const kelembapan = [66.0, 52.0, 46.0, 50.5, 53.0, 48.0, 44.5];
  const jam = ['08.00', '09.00', '10.00', '11.00', '12.00', '13.00', '13.30'];

  return langkah.map((menit, i) => {
    const mFrac = kadarAir[i] / 100;
    const berat = Number(((w0 * (1 - m0)) / (1 - mFrac)).toFixed(1));
    const isHibrida = i >= 3 && i <= 4;
    return {
      id: `rd-done-${i}`,
      sessionId: 'ses-selesai-01',
      waktuMenit: menit,
      jamLabel: jam[i],
      suhuPengeringC: suhu[i],
      kelembapanPersen: kelembapan[i],
      suhuLuarC: 31.0,
      kelembapanLuarPersen: 70.0,
      cahayaWm2: isHibrida ? 420 : 760,
      beratKg: berat,
      estimasiKadarAirPersen: kadarAir[i],
      modeEnergi: isHibrida ? 'Hibrida' : 'Surya',
      persenSurya: isHibrida ? 68 : 100,
      tingkatUmpanSekam: isHibrida ? 0.3 : 0,
    };
  });
}

export function buatDataContohAwal(): AppState {
  const settings = {
    tarifJasaPerKg: 350,
    hargaGkpPerKg: 6500,
    hargaGkgPerKg: 8000,
    ambangSuhuBawahC: 40,
    ambangSuhuAtasC: 55,
    ambangKelembapanAtasPersen: 75,
    ambangCahayaSuryaWm2: 300,
    targetKadarAirPersen: 14,
    batasStokSekamMinimumKg: 40,
    energiSpesifikMjPerKgAir: 4.5,
    nilaiKalorSekamMjPerKg: 13,
    efisiensiPembakaranSekam: 0.35,
    sumberParameterEnergi: '',
    bagiHasilOperasionalPersen: 45,
    bagiHasilOperatorPersen: 30,
    bagiHasilKasKoperasiPersen: 25,
  };

  return {
    users: [
      {
        id: 'usr-petani-1',
        nama: 'Pak Slamet Riyadi',
        peran: 'petani',
        kontak: '081234567801',
        email: 'slamet@gabahin.demo',
        kataSandi: 'gabahin123',
        kelompokTani: 'Poktan Sri Rejeki',
      },
      {
        id: 'usr-petani-2',
        nama: 'Ibu Aminah Sari',
        peran: 'petani',
        kontak: '081399882210',
        email: 'aminah@gabahin.demo',
        kataSandi: 'gabahin123',
        kelompokTani: 'Poktan Tani Makmur',
      },
      {
        id: 'usr-petani-3',
        nama: 'Pak Budi Santoso',
        peran: 'petani',
        kontak: '085644119023',
        email: 'budi@gabahin.demo',
        kataSandi: 'gabahin123',
        kelompokTani: 'Poktan Sri Rejeki',
      },
      {
        id: 'usr-operator-1',
        nama: 'Mas Hendra Wijaya',
        peran: 'operator',
        kontak: '082177665544',
        email: 'operator@gabahin.demo',
        kataSandi: 'gabahin123',
        kelompokTani: 'Unit Pengering Koperasi',
      },
      {
        id: 'usr-admin-1',
        nama: 'Ibu Ratna Dewi',
        peran: 'admin',
        kontak: '081122334455',
        email: 'admin@gabahin.demo',
        kataSandi: 'gabahin123',
        kelompokTani: 'Koperasi Tani Mandiri',
      },
      {
        id: 'usr-pembeli-1',
        nama: 'Penggilingan Padi Berkah',
        peran: 'pembeli',
        kontak: '081900117722',
        email: 'pembeli@gabahin.demo',
        kataSandi: 'gabahin123',
      },
    ],
    units: [
      {
        id: 'unit-01',
        namaUnit: 'Lumbung Surya-Sekam 01',
        lokasi: 'Dusun Krajan, Balai Poktan',
        kapasitasKg: 1200,
        terkalibrasiPada: '2026-11-28',
        catatanKalibrasi: 'Kalibrasi sel beban dan sensor ruang pengering selesai dengan metode oven.',
        koordinatLat: -7.5621,
        koordinatLng: 110.8245,
      },
      {
        id: 'unit-02',
        namaUnit: 'Lumbung Surya-Sekam 02',
        lokasi: 'Gudang Koperasi Desa',
        kapasitasKg: 1000,
        terkalibrasiPada: '2026-11-25',
        catatanKalibrasi: 'Sel beban siap digunakan.',
        koordinatLat: -7.5648,
        koordinatLng: 110.8292,
      },
    ],
    bookings: [
      {
        id: 'bk-01',
        nomorAntrean: 'A-01',
        userId: 'usr-petani-2',
        namaPetani: 'Ibu Aminah Sari',
        unitId: 'unit-01',
        tanggal: '2026-12-01',
        jumlahKg: 850,
        kadarAirAwalPerkiraan: 24,
        catatan: 'Varietas Inpari 32, panen pagi.',
        status: 'selesai',
        dibuatPada: '2026-11-30T16:10:00.000Z',
      },
      {
        id: 'bk-02',
        nomorAntrean: 'A-02',
        userId: 'usr-petani-1',
        namaPetani: 'Pak Slamet Riyadi',
        unitId: 'unit-01',
        tanggal: '2026-12-02',
        jumlahKg: 1000,
        kadarAirAwalPerkiraan: 25,
        catatan: 'Panen sawah blok selatan, gabah agak basah.',
        status: 'diproses',
        dibuatPada: '2026-12-01T14:20:00.000Z',
      },
      {
        id: 'bk-03',
        nomorAntrean: 'A-03',
        userId: 'usr-petani-3',
        namaPetani: 'Pak Budi Santoso',
        unitId: 'unit-01',
        tanggal: '2026-12-02',
        jumlahKg: 750,
        kadarAirAwalPerkiraan: 26,
        catatan: 'Varietas Ciherang, mohon dicek saat penimbangan.',
        status: 'siap_proses',
        dibuatPada: '2026-12-01T17:05:00.000Z',
      },
      {
        id: 'bk-04',
        nomorAntrean: 'A-04',
        userId: 'usr-petani-1',
        namaPetani: 'Pak Slamet Riyadi',
        unitId: 'unit-02',
        tanggal: '2026-12-03',
        jumlahKg: 600,
        kadarAirAwalPerkiraan: 23,
        catatan: 'Panen tahap kedua.',
        status: 'menunggu',
        dibuatPada: '2026-12-01T19:00:00.000Z',
      },
      {
        id: 'bk-05',
        nomorAntrean: 'A-05',
        userId: 'usr-petani-2',
        namaPetani: 'Ibu Aminah Sari',
        unitId: 'unit-01',
        tanggal: '2026-12-03',
        jumlahKg: 900,
        kadarAirAwalPerkiraan: 25,
        catatan: 'Siap diantar pukul 07.30 WIB.',
        status: 'menunggu',
        dibuatPada: '2026-12-01T20:15:00.000Z',
      },
    ],
    sessions: [
      {
        id: 'ses-aktif-01',
        bookingId: 'bk-02',
        nomorAntrean: 'A-02',
        unitId: 'unit-01',
        petaniId: 'usr-petani-1',
        namaPetani: 'Pak Slamet Riyadi',
        operatorId: 'usr-operator-1',
        namaOperator: 'Mas Hendra Wijaya',
        w0Kg: 1000,
        m0Persen: 25,
        targetKadarAirPersen: 14,
        beratTargetKg: Number(hitungBeratTarget(1000, 25, 14).toFixed(1)),
        mulaiPada: '2026-12-02T08:30:00.000Z',
        status: 'berjalan',
        modeEnergiSaatIni: 'Surya',
        persenSuryaRataRata: 90,
        umpanSekamSaatIni: 0,
        menitDiBawahAmbang: 0,
        sekamTerpakaiKg: 14.5,
        pembacaan: buatRiwayatSesiBerjalan(),
      },
      {
        id: 'ses-selesai-01',
        bookingId: 'bk-01',
        nomorAntrean: 'A-01',
        unitId: 'unit-01',
        petaniId: 'usr-petani-2',
        namaPetani: 'Ibu Aminah Sari',
        operatorId: 'usr-operator-1',
        namaOperator: 'Mas Hendra Wijaya',
        w0Kg: 850,
        m0Persen: 24,
        targetKadarAirPersen: 14,
        beratTargetKg: Number(hitungBeratTarget(850, 24, 14).toFixed(1)),
        mulaiPada: '2026-12-01T08:00:00.000Z',
        selesaiPada: '2026-12-01T13:30:00.000Z',
        status: 'selesai',
        modeEnergiSaatIni: 'Surya',
        persenSuryaRataRata: 86,
        umpanSekamSaatIni: 0,
        menitDiBawahAmbang: 0,
        sekamTerpakaiKg: 21.0,
        pembacaan: buatRiwayatSesiSelesai(),
      },
    ],
    stokSekamKg: 120,
    huskLogs: [
      {
        id: 'hk-01',
        tanggal: '2026-11-29',
        jenis: 'masuk',
        jumlahKg: 160,
        saldoSetelahKg: 160,
        sumber: 'Penggilingan Padi Berkah',
        catatan: 'Pasokan awal sekam kering karungan.',
      },
      {
        id: 'hk-02',
        tanggal: '2026-11-30',
        jenis: 'keluar',
        jumlahKg: 19,
        saldoSetelahKg: 141,
        sumber: 'Sesi pengeringan 30 Nov',
        catatan: 'Pemakaian pemanas hibrida sore hari.',
      },
      {
        id: 'hk-03',
        tanggal: '2026-12-01',
        jenis: 'keluar',
        jumlahKg: 21,
        saldoSetelahKg: 120,
        sumber: 'Sesi A-01 (Ibu Aminah Sari)',
        catatan: 'Umpan sekam saat cuaca berawan.',
      },
    ],
    passports: [
      {
        id: 'pas-01',
        sessionId: 'ses-selesai-01',
        nomor: 'PAS-2026-001',
        tanggal: '2026-12-01',
        namaPetani: 'Ibu Aminah Sari',
        namaOperator: 'Mas Hendra Wijaya',
        namaUnit: 'Lumbung Surya-Sekam 01',
        kadarAirAwalPersen: 24.0,
        kadarAirAkhirPersen: 13.8,
        beratAwalKg: 850,
        beratAkhirKg: 751.2,
        lamaProsesMenit: 330,
        persenEnergiSurya: 86,
        modeEnergiDominan: 'Surya',
        statusSimulasi: 'Hasil simulasi',
        kodeVerifikasi: 'GABAHIN-PAS-2026-001',
      },
    ],
    settings,
    notifications: [
      {
        id: 'ntf-01',
        jenis: 'antrean_siap',
        judul: 'Antrean A-03 siap ditimbang',
        pesan: 'Gabah milik Pak Budi Santoso (750 kg) dijadwalkan berikutnya setelah sesi A-02.',
        waktu: '2026-12-02 09:15',
        dibaca: false,
        tautanLayar: 'konsol_operator',
      },
      {
        id: 'ntf-02',
        jenis: 'target_tercapai',
        judul: 'Paspor Mutu Gabah PAS-2026-001 terbit',
        pesan: 'Sesi A-01 milik Ibu Aminah Sari mencapai kadar air 13,8% (target 14%).',
        waktu: '2026-12-01 13:30',
        dibaca: false,
        tautanLayar: 'paspor_mutu',
      },
      {
        id: 'ntf-03',
        jenis: 'suhu_ambang',
        judul: 'Mode Hibrida aktif otomatis',
        pesan: 'Cahaya menurun pukul 10.30, sistem menambah umpan sekam menjaga suhu di atas 40 °C.',
        waktu: '2026-12-02 10:32',
        dibaca: true,
        tautanLayar: 'dasbor_sesi',
      },
    ],
    dailyHistory: [
      {
        tanggal: '2026-11-26',
        labelHari: 'Kam 26/11',
        volumeGkpKg: 920,
        volumeGkgKg: 802.3,
        jumlahSesi: 1,
        pendapatanJasaRp: 322000,
        persenSurya: 82,
        pemakaianSekamKg: 28,
      },
      {
        tanggal: '2026-11-27',
        labelHari: 'Jum 27/11',
        volumeGkpKg: 1450,
        volumeGkgKg: 1264.5,
        jumlahSesi: 2,
        pendapatanJasaRp: 507500,
        persenSurya: 76,
        pemakaianSekamKg: 42,
      },
      {
        tanggal: '2026-11-28',
        labelHari: 'Sab 28/11',
        volumeGkpKg: 1100,
        volumeGkgKg: 959.3,
        jumlahSesi: 1,
        pendapatanJasaRp: 385000,
        persenSurya: 89,
        pemakaianSekamKg: 18,
      },
      {
        tanggal: '2026-11-29',
        labelHari: 'Min 29/11',
        volumeGkpKg: 780,
        volumeGkgKg: 689.2,
        jumlahSesi: 1,
        pendapatanJasaRp: 273000,
        persenSurya: 91,
        pemakaianSekamKg: 14,
      },
      {
        tanggal: '2026-11-30',
        labelHari: 'Sen 30/11',
        volumeGkpKg: 1620,
        volumeGkgKg: 1396.5,
        jumlahSesi: 2,
        pendapatanJasaRp: 567000,
        persenSurya: 71,
        pemakaianSekamKg: 49,
      },
      {
        tanggal: '2026-12-01',
        labelHari: 'Sel 01/12',
        volumeGkpKg: 850,
        volumeGkgKg: 751.2,
        jumlahSesi: 1,
        pendapatanJasaRp: 297500,
        persenSurya: 86,
        pemakaianSekamKg: 21,
      },
      {
        tanggal: '2026-12-02',
        labelHari: 'Rab 02/12',
        volumeGkpKg: 1000,
        volumeGkgKg: 872.1,
        jumlahSesi: 1,
        pendapatanJasaRp: 350000,
        persenSurya: 90,
        pemakaianSekamKg: 14.5,
      },
    ],
  };
}
