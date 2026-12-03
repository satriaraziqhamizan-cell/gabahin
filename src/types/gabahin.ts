export type UserRole = 'petani' | 'operator' | 'admin' | 'pembeli';

export type EnergyMode = 'Surya' | 'Sekam' | 'Hibrida';

export type BookingStatus = 'menunggu' | 'siap_proses' | 'diproses' | 'selesai' | 'dibatalkan';

export type SessionStatus = 'berjalan' | 'dijeda' | 'selesai' | 'dihentikan';

export type WeatherCondition = 'cerah' | 'berawan' | 'mendung';

export type ScreenId =
  | 'masuk'
  | 'beranda_petani'
  | 'pesan_antrean'
  | 'dasbor_sesi'
  | 'konsol_operator'
  | 'kalkulator_ekonomi'
  | 'paspor_mutu'
  | 'verifikasi_paspor'
  | 'bank_sekam'
  | 'laporan_koperasi'
  | 'pengaturan_admin'
  | 'notifikasi_riwayat'
  | 'edukasi';

export interface User {
  id: string;
  nama: string;
  peran: UserRole;
  kontak: string;
  email?: string;
  kataSandi?: string;
  kelompokTani?: string;
}

export interface DryerUnit {
  id: string;
  namaUnit: string;
  lokasi: string;
  kapasitasKg: number;
  terkalibrasiPada: string;
  catatanKalibrasi: string;
  koordinatLat?: number;
  koordinatLng?: number;
}

export interface Booking {
  id: string;
  nomorAntrean: string;
  userId: string;
  namaPetani: string;
  unitId: string;
  tanggal: string;
  jumlahKg: number;
  kadarAirAwalPerkiraan: number; // persen, contoh 25
  catatan: string;
  status: BookingStatus;
  dibuatPada: string;
  koordinatLat?: number;
  koordinatLng?: number;
}

export interface SensorReading {
  id: string;
  sessionId: string;
  waktuMenit: number; // menit sejak mulai
  jamLabel: string;
  suhuPengeringC: number;
  kelembapanPersen: number;
  suhuLuarC: number;
  kelembapanLuarPersen: number;
  cahayaWm2: number;
  beratKg: number;
  estimasiKadarAirPersen: number;
  modeEnergi: EnergyMode;
  persenSurya: number;
  tingkatUmpanSekam: number; // 0..1
}

export interface DryingSession {
  id: string;
  bookingId: string;
  nomorAntrean: string;
  unitId: string;
  petaniId: string;
  namaPetani: string;
  operatorId: string;
  namaOperator: string;
  w0Kg: number;
  m0Persen: number;
  targetKadarAirPersen: number;
  beratTargetKg: number;
  mulaiPada: string;
  selesaiPada?: string;
  status: SessionStatus;
  modeEnergiSaatIni: EnergyMode;
  persenSuryaRataRata: number;
  umpanSekamSaatIni: number; // 0..1
  menitDiBawahAmbang: number;
  sekamTerpakaiKg: number;
  pembacaan: SensorReading[];
}

export interface HuskStockEntry {
  id: string;
  tanggal: string;
  jenis: 'masuk' | 'keluar';
  jumlahKg: number;
  saldoSetelahKg: number;
  sumber: string;
  catatan: string;
}

export interface QualityPassport {
  id: string;
  sessionId: string;
  nomor: string;
  tanggal: string;
  namaPetani: string;
  namaOperator: string;
  namaUnit: string;
  kadarAirAwalPersen: number;
  kadarAirAkhirPersen: number;
  beratAwalKg: number;
  beratAkhirKg: number;
  lamaProsesMenit: number;
  persenEnergiSurya: number;
  modeEnergiDominan: EnergyMode;
  statusSimulasi: string;
  kodeVerifikasi: string;
}

export interface AppSettings {
  tarifJasaPerKg: number;
  hargaGkpPerKg: number;
  hargaGkgPerKg: number;
  ambangSuhuBawahC: number;
  ambangSuhuAtasC: number;
  ambangKelembapanAtasPersen: number;
  ambangCahayaSuryaWm2: number;
  targetKadarAirPersen: number;
  batasStokSekamMinimumKg: number;
  energiSpesifikMjPerKgAir: number;
  nilaiKalorSekamMjPerKg: number;
  efisiensiPembakaranSekam: number;
  sumberParameterEnergi?: string;
  bagiHasilOperasionalPersen: number;
  bagiHasilOperatorPersen: number;
  bagiHasilKasKoperasiPersen: number;
}

export type NotificationKind = 'target_tercapai' | 'suhu_ambang' | 'sekam_rendah' | 'antrean_siap';

export interface AppNotification {
  id: string;
  jenis: NotificationKind;
  judul: string;
  pesan: string;
  waktu: string;
  dibaca: boolean;
  tautanLayar?: ScreenId;
}

export interface DailyReportEntry {
  tanggal: string;
  labelHari: string;
  volumeGkpKg: number;
  volumeGkgKg: number;
  jumlahSesi: number;
  pendapatanJasaRp: number;
  persenSurya: number;
  pemakaianSekamKg: number;
}

export interface SimulatorControls {
  berjalan: boolean;
  kecepatan: 1 | 60 | 300;
  kondisiCuaca: WeatherCondition;
  jamSimulasi: number; // jam dalam hari (0..24), default 9.5 pagi
}

export interface AppState {
  users: User[];
  units: DryerUnit[];
  bookings: Booking[];
  sessions: DryingSession[];
  huskLogs: HuskStockEntry[];
  stokSekamKg: number;
  passports: QualityPassport[];
  settings: AppSettings;
  notifications: AppNotification[];
  dailyHistory: DailyReportEntry[];
}
