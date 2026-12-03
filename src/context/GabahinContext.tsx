import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buatDataContohAwal } from '../data/demoData';
import {
  AppNotification,
  AppSettings,
  AppState,
  Booking,
  DryerUnit,
  DryingSession,
  HuskStockEntry,
  QualityPassport,
  ScreenId,
  SimulatorControls,
  User,
  UserRole,
  WeatherCondition,
} from '../types/gabahin';
import { hitungBeratTarget } from '../utils/formulas';
import { bacaPasporDariUrl } from '../utils/passportUrl';
import { jalankanLangkahSimulator } from '../utils/simulator';
import { safeGetItem, safeRemoveItem, safeSetItem } from '../utils/storage';

const STORAGE_KEY = 'gabahin_app_state_v1';
const ROLE_STORAGE_KEY = 'gabahin_active_role_v1';

interface HistoryStatePayload {
  gabahinScreen: ScreenId;
  gabahinRole: UserRole | null;
  gabahinDepth: number;
}

interface GabahinContextValue {
  state: AppState;
  activeRole: UserRole | null;
  activeUser: User;
  activeScreen: ScreenId;
  canGoBack: boolean;
  selectedSessionId: string;
  selectedPassportNumber: string;
  urlPassport: QualityPassport | null;
  simulator: SimulatorControls;
  setActiveScreen: (screen: ScreenId) => void;
  kembaliKeLayarSebelumnya: () => void;
  setSelectedSessionId: (id: string) => void;
  setSelectedPassportNumber: (nomor: string) => void;
  masukDenganPeran: (peran: UserRole, userId?: string) => void;
  masukDenganKredensial: (identitas: string, kataSandi: string) => { sukses: boolean; pesan?: string };
  daftarPenggunaBaru: (input: {
    nama: string;
    kontak: string;
    email: string;
    kataSandi: string;
    peran: UserRole;
    kelompokTani?: string;
  }) => { sukses: boolean; pesan?: string };
  keluarPeran: () => void;
  tambahAntrean: (input: {
    unitId: string;
    tanggal: string;
    jumlahKg: number;
    kadarAirAwalPerkiraan: number;
    catatan: string;
    petaniId?: string;
    koordinatLat?: number;
    koordinatLng?: number;
  }) => Booking;
  mulaiSesiDariAntrean: (params: {
    bookingId: string;
    w0Kg: number;
    m0Persen: number;
  }) => DryingSession | null;
  selesaikanSesiManual: (sessionId: string, dihentikanDarurat?: boolean) => QualityPassport | null;
  tambahUmpanSekamManual: (sessionId: string, jumlahKg: number) => void;
  catatMutasiSekam: (params: {
    jenis: 'masuk' | 'keluar';
    jumlahKg: number;
    sumber: string;
    catatan: string;
  }) => void;
  tandaiKalibrasiUnit: (unitId: string, catatan: string) => void;
  updateLokasiUnit: (unitId: string, lat: number, lng: number) => void;
  simpanPengaturan: (settingsBaru: AppSettings) => void;
  tambahUnitPengering: (unit: Omit<DryerUnit, 'id'>) => void;
  tambahPengguna: (user: Omit<User, 'id'>) => void;
  tandaiNotifikasiDibaca: (id: string) => void;
  tandaiSemuaNotifikasiDibaca: () => void;
  ubahKontrolSimulator: (patch: Partial<SimulatorControls>) => void;
  aturCuacaSimulator: (cuaca: WeatherCondition) => void;
  resetDataContoh: () => void;
}

const GabahinContext = createContext<GabahinContextValue | null>(null);

function muatStateAwal(): AppState {
  const bawaan = buatDataContohAwal();
  const raw = safeGetItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.sessions)) {
        return {
          ...parsed,
          settings: {
            ...bawaan.settings,
            ...(parsed.settings ?? {}),
          },
        };
      }
    } catch {
      // Gunakan data contoh jika JSON korup
    }
  }
  return bawaan;
}

export const GabahinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => muatStateAwal());
  const [activeRole, setActiveRole] = useState<UserRole | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('paspor')) return 'pembeli';
    const saved = safeGetItem(ROLE_STORAGE_KEY) as UserRole | null;
    if (saved && ['petani', 'operator', 'admin', 'pembeli'].includes(saved)) {
      return saved;
    }
    return null;
  });

  const [activeUserId, setActiveUserId] = useState<string>(() => 'usr-petani-1');

  const [activeScreen, setActiveScreenState] = useState<ScreenId>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('paspor')) return 'verifikasi_paspor';
    const saved = safeGetItem(ROLE_STORAGE_KEY) as UserRole | null;
    if (saved === 'petani') return 'beranda_petani';
    if (saved === 'operator') return 'konsol_operator';
    if (saved === 'admin') return 'laporan_koperasi';
    if (saved === 'pembeli') return 'verifikasi_paspor';
    return 'masuk';
  });

  const [historyDepth, setHistoryDepth] = useState<number>(0);
  const historyDepthRef = useRef<number>(0);
  const activeScreenRef = useRef<ScreenId>(activeScreen);
  const activeRoleRef = useRef<UserRole | null>(activeRole);

  useEffect(() => {
    activeScreenRef.current = activeScreen;
  }, [activeScreen]);

  useEffect(() => {
    activeRoleRef.current = activeRole;
  }, [activeRole]);

  const [selectedSessionId, setSelectedSessionId] = useState<string>(() => {
    const awal = muatStateAwal();
    const berjalan = awal.sessions.find((s) => s.status === 'berjalan');
    return berjalan?.id ?? awal.sessions[0]?.id ?? '';
  });

  const [urlPassport, setUrlPassport] = useState<QualityPassport | null>(() =>
    bacaPasporDariUrl(window.location.search)
  );

  const [selectedPassportNumber, setSelectedPassportNumber] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const dariUrl = params.get('paspor');
    if (dariUrl) return dariUrl;
    const awal = muatStateAwal();
    return awal.passports[0]?.nomor ?? 'PAS-2026-001';
  });

  const [simulator, setSimulator] = useState<SimulatorControls>({
    berjalan: true,
    kecepatan: 60,
    kondisiCuaca: 'cerah',
    jamSimulasi: 11.5,
  });

  const stateRef = useRef<AppState>(state);
  const simulatorRef = useRef<SimulatorControls>(simulator);

  useEffect(() => {
    stateRef.current = state;
    safeSetItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    simulatorRef.current = simulator;
  }, [simulator]);

  // Sinkronisasi awal riwayat peramban & pendengar tombol Back (popstate)
  useEffect(() => {
    const existingState = window.history.state as Partial<HistoryStatePayload> | null;
    if (!existingState || typeof existingState.gabahinScreen !== 'string') {
      const initialPayload: HistoryStatePayload = {
        gabahinScreen: activeScreenRef.current,
        gabahinRole: activeRoleRef.current,
        gabahinDepth: 0,
      };
      window.history.replaceState(initialPayload, '', window.location.href);
      historyDepthRef.current = 0;
      setHistoryDepth(0);
    } else {
      const depth = typeof existingState.gabahinDepth === 'number' ? existingState.gabahinDepth : 0;
      historyDepthRef.current = depth;
      setHistoryDepth(depth);
    }

    const handlePopState = (event: PopStateEvent) => {
      const payload = event.state as Partial<HistoryStatePayload> | null;
      if (payload && typeof payload.gabahinScreen === 'string') {
        const nextRole = payload.gabahinRole ?? null;
        const nextScreen = payload.gabahinScreen;
        const nextDepth = typeof payload.gabahinDepth === 'number' ? payload.gabahinDepth : 0;

        activeRoleRef.current = nextRole;
        activeScreenRef.current = nextScreen;
        historyDepthRef.current = nextDepth;

        setActiveRole(nextRole);
        setActiveScreenState(nextScreen);
        setHistoryDepth(nextDepth);

        if (nextRole) {
          safeSetItem(ROLE_STORAGE_KEY, nextRole);
        } else {
          safeRemoveItem(ROLE_STORAGE_KEY);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigasiDenganRiwayat = useCallback(
    (
      nextScreen: ScreenId,
      nextRole: UserRole | null,
      opsi?: { hapusParamPaspor?: boolean }
    ) => {
      if (nextScreen === activeScreenRef.current && nextRole === activeRoleRef.current) {
        return;
      }

      const nextDepth = historyDepthRef.current + 1;
      const payload: HistoryStatePayload = {
        gabahinScreen: nextScreen,
        gabahinRole: nextRole,
        gabahinDepth: nextDepth,
      };

      const targetUrl =
        opsi?.hapusParamPaspor && window.location.search.includes('paspor=')
          ? window.location.pathname
          : window.location.href;

      window.history.pushState(payload, '', targetUrl);

      historyDepthRef.current = nextDepth;
      activeRoleRef.current = nextRole;
      activeScreenRef.current = nextScreen;

      setHistoryDepth(nextDepth);
      setActiveRole(nextRole);
      setActiveScreenState(nextScreen);
    },
    []
  );

  const setActiveScreen = useCallback(
    (screen: ScreenId) => {
      navigasiDenganRiwayat(screen, activeRoleRef.current);
    },
    [navigasiDenganRiwayat]
  );

  const kembaliKeLayarSebelumnya = useCallback(() => {
    if (historyDepthRef.current > 0) {
      window.history.back();
    } else {
      safeRemoveItem(ROLE_STORAGE_KEY);
      setUrlPassport(null);
      navigasiDenganRiwayat('masuk', null, { hapusParamPaspor: true });
    }
  }, [navigasiDenganRiwayat]);

  const activeUser = useMemo(() => {
    const foundById = state.users.find((u) => u.id === activeUserId && u.peran === activeRole);
    if (foundById) return foundById;
    const foundByRole = state.users.find((u) => u.peran === (activeRole ?? 'petani'));
    return foundByRole ?? state.users[0];
  }, [state.users, activeUserId, activeRole]);

  const masukDenganPeran = useCallback(
    (peran: UserRole, userId?: string) => {
      safeSetItem(ROLE_STORAGE_KEY, peran);
      const targetUser = userId
        ? state.users.find((u) => u.id === userId)
        : state.users.find((u) => u.peran === peran);
      if (targetUser) {
        setActiveUserId(targetUser.id);
      }

      const targetScreen: ScreenId =
        peran === 'petani'
          ? 'beranda_petani'
          : peran === 'operator'
            ? 'konsol_operator'
            : peran === 'admin'
              ? 'laporan_koperasi'
              : 'verifikasi_paspor';

      navigasiDenganRiwayat(targetScreen, peran);
    },
    [navigasiDenganRiwayat, state.users]
  );

  const keluarPeran = useCallback(() => {
    safeRemoveItem(ROLE_STORAGE_KEY);
    setUrlPassport(null);
    navigasiDenganRiwayat('masuk', null, { hapusParamPaspor: true });
  }, [navigasiDenganRiwayat]);

  const masukDenganKredensial: GabahinContextValue['masukDenganKredensial'] = useCallback(
    (identitas, kataSandi) => {
      const bersih = identitas.trim().toLowerCase();
      const bersihHp = bersih.replace(/[^0-9]/g, '');
      const ditemukan = state.users.find((u) => {
        const emailCocok = u.email?.toLowerCase() === bersih;
        const hpCocok = bersihHp.length >= 6 && u.kontak.replace(/[^0-9]/g, '') === bersihHp;
        return emailCocok || hpCocok;
      });
      if (!ditemukan) {
        return {
          sukses: false,
          pesan: 'Akun tidak ditemukan. Periksa email/nomor telepon atau gunakan Mode Demo di samping.',
        };
      }
      const sandiBenar = (ditemukan.kataSandi ?? 'gabahin123') === kataSandi;
      if (!sandiBenar) {
        return {
          sukses: false,
          pesan: 'Kata sandi salah. Untuk akun demo gunakan kata sandi: gabahin123',
        };
      }
      masukDenganPeran(ditemukan.peran, ditemukan.id);
      return { sukses: true };
    },
    [masukDenganPeran, state.users]
  );

  const daftarPenggunaBaru: GabahinContextValue['daftarPenggunaBaru'] = useCallback(
    (input) => {
      const emailBersih = input.email.trim().toLowerCase();
      if (!input.nama.trim() || !emailBersih || input.kataSandi.length < 4) {
        return {
          sukses: false,
          pesan: 'Lengkapi nama, email atau nomor HP, serta kata sandi minimal 4 karakter.',
        };
      }
      const sudahAda = state.users.some(
        (u) => u.email?.toLowerCase() === emailBersih || u.kontak === input.kontak.trim()
      );
      if (sudahAda) {
        return {
          sukses: false,
          pesan: 'Email atau nomor telepon sudah terdaftar. Silakan masuk menggunakan akun tersebut.',
        };
      }
      const userBaru: User = {
        id: `usr-${Date.now()}`,
        nama: input.nama.trim(),
        peran: input.peran,
        kontak: input.kontak.trim() || '-',
        email: emailBersih,
        kataSandi: input.kataSandi,
        kelompokTani: input.kelompokTani?.trim() || 'Anggota Koperasi',
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, userBaru],
      }));
      safeSetItem(ROLE_STORAGE_KEY, userBaru.peran);
      setActiveUserId(userBaru.id);
      const targetScreen: ScreenId =
        userBaru.peran === 'petani'
          ? 'beranda_petani'
          : userBaru.peran === 'operator'
            ? 'konsol_operator'
            : userBaru.peran === 'admin'
              ? 'laporan_koperasi'
              : 'verifikasi_paspor';
      navigasiDenganRiwayat(targetScreen, userBaru.peran);
      return { sukses: true };
    },
    [navigasiDenganRiwayat, state.users]
  );

  const buatPasporUntukSesi = (
    sesi: DryingSession,
    units: DryerUnit[],
    existingPassports: QualityPassport[],
    statusTeks: string
  ): QualityPassport => {
    const unit = units.find((u) => u.id === sesi.unitId);
    const pembacaanAkhir = sesi.pembacaan[sesi.pembacaan.length - 1];
    const nomorUrut = existingPassports.length + 1;
    const nomor = `PAS-2026-${String(nomorUrut).padStart(3, '0')}`;
    const totalMenit = pembacaanAkhir?.waktuMenit ?? 0;

    return {
      id: `pas-${Date.now()}`,
      sessionId: sesi.id,
      nomor,
      tanggal: new Date().toISOString().slice(0, 10),
      namaPetani: sesi.namaPetani,
      namaOperator: sesi.namaOperator,
      namaUnit: unit?.namaUnit ?? 'Lumbung Surya-Sekam 01',
      kadarAirAwalPersen: sesi.m0Persen,
      kadarAirAkhirPersen: pembacaanAkhir?.estimasiKadarAirPersen ?? sesi.targetKadarAirPersen,
      beratAwalKg: sesi.w0Kg,
      beratAkhirKg: pembacaanAkhir?.beratKg ?? sesi.beratTargetKg,
      lamaProsesMenit: totalMenit,
      persenEnergiSurya: sesi.persenSuryaRataRata,
      modeEnergiDominan: sesi.persenSuryaRataRata >= 65 ? 'Surya' : 'Hibrida',
      statusSimulasi: statusTeks,
      kodeVerifikasi: `GABAHIN-${nomor}`,
    };
  };

  // Loop Simulator IoT berjalan setiap 1 detik nyata untuk sesi berstatus "berjalan"
  useEffect(() => {
    if (!simulator.berjalan) return;

    const interval = window.setInterval(() => {
      const prev = stateRef.current;
      const sim = simulatorRef.current;
      if (!sim.berjalan) return;

      const idx = prev.sessions.findIndex((s) => s.status === 'berjalan');
      if (idx === -1) return;

      const sesi = prev.sessions[idx];
      const menitLangkah = sim.kecepatan === 1 ? 1 / 60 : sim.kecepatan === 60 ? 1 : 5;

      const hasil = jalankanLangkahSimulator({
        sesi,
        settings: prev.settings,
        menitLangkah,
        jamSimulasi: sim.jamSimulasi,
        cuaca: sim.kondisiCuaca,
        stokSekamTersediaKg: prev.stokSekamKg,
      });

      const pembacaanBaruList = [...sesi.pembacaan, hasil.pembacaanBaru].slice(-120);
      const rataSurya = Math.round(
        pembacaanBaruList.reduce((acc, r) => acc + r.persenSurya, 0) / pembacaanBaruList.length
      );

      const stokSekamBaru = Math.max(0, Number((prev.stokSekamKg - hasil.tambahanSekamKg).toFixed(2)));
      const sekamTerpakaiBaru = Number((sesi.sekamTerpakaiKg + hasil.tambahanSekamKg).toFixed(2));

      let notifikasiBaru = [...prev.notifications];
      if (hasil.peringatanSuhu) {
        const duplikatBaru = notifikasiBaru.some(
          (n) => !n.dibaca && n.jenis === 'suhu_ambang' && n.pesan === hasil.peringatanSuhu
        );
        if (!duplikatBaru) {
          notifikasiBaru = [
            {
              id: `ntf-${Date.now()}-suhu`,
              jenis: 'suhu_ambang',
              judul: 'Peringatan suhu pengering',
              pesan: hasil.peringatanSuhu,
              waktu: `Simulasi ${hasil.pembacaanBaru.jamLabel}`,
              dibaca: false,
              tautanLayar: 'dasbor_sesi',
            },
            ...notifikasiBaru,
          ];
        }
      }

      if (stokSekamBaru <= prev.settings.batasStokSekamMinimumKg) {
        const sudahAdaNotifSekam = notifikasiBaru.some(
          (n) => !n.dibaca && n.jenis === 'sekam_rendah'
        );
        if (!sudahAdaNotifSekam) {
          notifikasiBaru = [
            {
              id: `ntf-${Date.now()}-sekam`,
              jenis: 'sekam_rendah',
              judul: 'Stok sekam di bawah batas aman',
              pesan: `Sisa stok sekam ${stokSekamBaru.toFixed(1)} kg (batas minimum ${prev.settings.batasStokSekamMinimumKg} kg). Segera isi ulang di Bank Sekam.`,
              waktu: `Simulasi ${hasil.pembacaanBaru.jamLabel}`,
              dibaca: false,
              tautanLayar: 'bank_sekam',
            },
            ...notifikasiBaru,
          ];
        }
      }

      const sesiDiperbarui: DryingSession = {
        ...sesi,
        modeEnergiSaatIni: hasil.modeEnergiBaru,
        umpanSekamSaatIni: hasil.umpanSekamBaru,
        menitDiBawahAmbang: hasil.menitDiBawahAmbangBaru,
        persenSuryaRataRata: rataSurya,
        sekamTerpakaiKg: sekamTerpakaiBaru,
        pembacaan: pembacaanBaruList,
        status: hasil.selesaiOtomatis ? 'selesai' : 'berjalan',
        selesaiPada: hasil.selesaiOtomatis ? new Date().toISOString() : undefined,
      };

      const sessionsBaru = [...prev.sessions];
      sessionsBaru[idx] = sesiDiperbarui;

      let passportsBaru = prev.passports;
      let bookingsBaru = prev.bookings;
      let huskLogsBaru = prev.huskLogs;
      let nomorPasporTerbit: string | null = null;

      if (hasil.selesaiOtomatis) {
        const pasporBaru = buatPasporUntukSesi(
          sesiDiperbarui,
          prev.units,
          prev.passports,
          'Hasil simulasi'
        );
        passportsBaru = [pasporBaru, ...prev.passports];
        nomorPasporTerbit = pasporBaru.nomor;

        bookingsBaru = prev.bookings.map((b) =>
          b.id === sesi.bookingId ? { ...b, status: 'selesai' } : b
        );

        if (sekamTerpakaiBaru > 0) {
          huskLogsBaru = [
            {
              id: `hk-${Date.now()}`,
              tanggal: new Date().toISOString().slice(0, 10),
              jenis: 'keluar',
              jumlahKg: Number(sekamTerpakaiBaru.toFixed(1)),
              saldoSetelahKg: Number(stokSekamBaru.toFixed(1)),
              sumber: `Sesi ${sesi.nomorAntrean} (${sesi.namaPetani})`,
              catatan: 'Pemakaian otomatis selama sesi simulasi selesai.',
            },
            ...prev.huskLogs,
          ];
        }

        notifikasiBaru = [
          {
            id: `ntf-${Date.now()}-selesai`,
            jenis: 'target_tercapai',
            judul: `Target kadar air ${sesi.targetKadarAirPersen}% tercapai`,
            pesan: `Sesi ${sesi.nomorAntrean} (${sesi.namaPetani}) selesai otomatis. Paspor ${pasporBaru.nomor} telah diterbitkan.`,
            waktu: `Simulasi ${hasil.pembacaanBaru.jamLabel}`,
            dibaca: false,
            tautanLayar: 'paspor_mutu',
          },
          ...notifikasiBaru,
        ];
      }

      const nextState: AppState = {
        ...prev,
        sessions: sessionsBaru,
        bookings: bookingsBaru,
        stokSekamKg: stokSekamBaru,
        huskLogs: huskLogsBaru,
        passports: passportsBaru,
        notifications: notifikasiBaru.slice(0, 30),
      };

      stateRef.current = nextState;
      setState(nextState);
      setSimulator((simPrev) => ({
        ...simPrev,
        jamSimulasi: hasil.jamSimulasiBaru,
      }));
      if (nomorPasporTerbit) {
        setSelectedPassportNumber(nomorPasporTerbit);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [simulator.berjalan]);

  const tambahAntrean: GabahinContextValue['tambahAntrean'] = useCallback(
    (input) => {
      const pemesan =
        state.users.find((u) => u.id === (input.petaniId ?? activeUser.id)) ?? activeUser;
      const nomorUrut = state.bookings.length + 1;
      const nomorAntrean = `A-${String(nomorUrut).padStart(2, '0')}`;
      const bookingBaru: Booking = {
        id: `bk-${Date.now()}`,
        nomorAntrean,
        userId: pemesan.id,
        namaPetani: pemesan.nama,
        unitId: input.unitId,
        tanggal: input.tanggal,
        jumlahKg: input.jumlahKg,
        kadarAirAwalPerkiraan: input.kadarAirAwalPerkiraan,
        catatan: input.catatan,
        status: 'siap_proses',
        dibuatPada: new Date().toISOString(),
        koordinatLat: input.koordinatLat,
        koordinatLng: input.koordinatLng,
      };

      const notifBaru: AppNotification = {
        id: `ntf-${Date.now()}-bk`,
        jenis: 'antrean_siap',
        judul: `Antrean baru ${nomorAntrean} terdaftar`,
        pesan: `${pemesan.nama} memesan ${input.jumlahKg} kg untuk tanggal ${input.tanggal}.`,
        waktu: 'Baru saja',
        dibaca: false,
        tautanLayar: 'konsol_operator',
      };

      setState((prev) => ({
        ...prev,
        bookings: [bookingBaru, ...prev.bookings],
        notifications: [notifBaru, ...prev.notifications],
      }));

      return bookingBaru;
    },
    [activeUser, state.bookings.length, state.users]
  );

  const mulaiSesiDariAntrean: GabahinContextValue['mulaiSesiDariAntrean'] = useCallback(
    ({ bookingId, w0Kg, m0Persen }) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return null;

      const operator = state.users.find((u) => u.peran === 'operator') ?? activeUser;
      const targetPersen = state.settings.targetKadarAirPersen;
      const beratTarget = Number(hitungBeratTarget(w0Kg, m0Persen, targetPersen).toFixed(1));
      const sessionId = `ses-${Date.now()}`;

      const bacaAwal = {
        id: `rd-${Date.now()}-0`,
        sessionId,
        waktuMenit: 0,
        jamLabel: '09.00',
        suhuPengeringC: 42.5,
        kelembapanPersen: 62.0,
        suhuLuarC: 29.8,
        kelembapanLuarPersen: 74.0,
        cahayaWm2: 710,
        beratKg: Number(w0Kg.toFixed(1)),
        estimasiKadarAirPersen: Number(m0Persen.toFixed(2)),
        modeEnergi: 'Surya' as const,
        persenSurya: 100,
        tingkatUmpanSekam: 0,
      };

      const sesiBaru: DryingSession = {
        id: sessionId,
        bookingId: booking.id,
        nomorAntrean: booking.nomorAntrean,
        unitId: booking.unitId,
        petaniId: booking.userId,
        namaPetani: booking.namaPetani,
        operatorId: operator.id,
        namaOperator: operator.nama,
        w0Kg,
        m0Persen,
        targetKadarAirPersen: targetPersen,
        beratTargetKg: beratTarget,
        mulaiPada: new Date().toISOString(),
        status: 'berjalan',
        modeEnergiSaatIni: 'Surya',
        persenSuryaRataRata: 100,
        umpanSekamSaatIni: 0,
        menitDiBawahAmbang: 0,
        sekamTerpakaiKg: 0,
        pembacaan: [bacaAwal],
      };

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === booking.id ? { ...b, status: 'diproses' } : b
        ),
        sessions: [
          sesiBaru,
          ...prev.sessions.map((s) =>
            s.status === 'berjalan' ? { ...s, status: 'dijeda' as const } : s
          ),
        ],
      }));

      setSelectedSessionId(sessionId);
      setSimulator((prev) => ({ ...prev, berjalan: true, jamSimulasi: 9.0 }));
      return sesiBaru;
    },
    [activeUser, state.bookings, state.settings.targetKadarAirPersen, state.users]
  );

  const selesaikanSesiManual: GabahinContextValue['selesaikanSesiManual'] = useCallback(
    (sessionId, dihentikanDarurat = false) => {
      const prev = stateRef.current;
      const targetSesi = prev.sessions.find((s) => s.id === sessionId);
      if (!targetSesi) return null;

      const sesiSelesai: DryingSession = {
        ...targetSesi,
        status: dihentikanDarurat ? 'dihentikan' : 'selesai',
        selesaiPada: new Date().toISOString(),
      };

      let pasporHasil: QualityPassport | null = null;
      let passportsBaru = prev.passports;
      let notifikasiBaru = prev.notifications;

      if (!dihentikanDarurat) {
        pasporHasil = buatPasporUntukSesi(
          sesiSelesai,
          prev.units,
          prev.passports,
          'Hasil simulasi'
        );
        passportsBaru = [pasporHasil, ...prev.passports];
        notifikasiBaru = [
          {
            id: `ntf-${Date.now()}-done`,
            jenis: 'target_tercapai',
            judul: `Sesi ${sesiSelesai.nomorAntrean} diselesaikan`,
            pesan: `Paspor Mutu Gabah ${pasporHasil.nomor} terbit untuk ${sesiSelesai.namaPetani}.`,
            waktu: 'Baru saja',
            dibaca: false,
            tautanLayar: 'paspor_mutu',
          },
          ...notifikasiBaru,
        ];
      } else {
        notifikasiBaru = [
          {
            id: `ntf-${Date.now()}-stop`,
            jenis: 'suhu_ambang',
            judul: `Sesi ${sesiSelesai.nomorAntrean} dihentikan darurat`,
            pesan: 'Operator menghentikan proses pengeringan untuk pemeriksaan ruang bakar dan gabah.',
            waktu: 'Baru saja',
            dibaca: false,
            tautanLayar: 'konsol_operator',
          },
          ...notifikasiBaru,
        ];
      }

      const nextState: AppState = {
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === sessionId ? sesiSelesai : s)),
        bookings: prev.bookings.map((b) =>
          b.id === sesiSelesai.bookingId
            ? { ...b, status: dihentikanDarurat ? 'siap_proses' : 'selesai' }
            : b
        ),
        passports: passportsBaru,
        notifications: notifikasiBaru,
      };

      stateRef.current = nextState;
      setState(nextState);
      if (pasporHasil) {
        setSelectedPassportNumber(pasporHasil.nomor);
      }
      return pasporHasil;
    },
    []
  );

  const tambahUmpanSekamManual = useCallback((sessionId: string, jumlahKg: number) => {
    if (jumlahKg <= 0) return;
    setState((prev) => {
      const stokBaru = Math.max(0, Number((prev.stokSekamKg - jumlahKg).toFixed(1)));
      const logBaru: HuskStockEntry = {
        id: `hk-${Date.now()}`,
        tanggal: new Date().toISOString().slice(0, 10),
        jenis: 'keluar',
        jumlahKg,
        saldoSetelahKg: stokBaru,
        sumber: 'Umpan manual operator',
        catatan: `Penambahan sekam manual ke ruang bakar (${jumlahKg} kg).`,
      };
      return {
        ...prev,
        stokSekamKg: stokBaru,
        huskLogs: [logBaru, ...prev.huskLogs],
        sessions: prev.sessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                umpanSekamSaatIni: Math.min(1, s.umpanSekamSaatIni + 0.4),
                sekamTerpakaiKg: Number((s.sekamTerpakaiKg + jumlahKg).toFixed(1)),
              }
            : s
        ),
      };
    });
  }, []);

  const catatMutasiSekam: GabahinContextValue['catatMutasiSekam'] = useCallback(
    ({ jenis, jumlahKg, sumber, catatan }) => {
      if (jumlahKg <= 0) return;
      setState((prev) => {
        const saldoBaru =
          jenis === 'masuk'
            ? Number((prev.stokSekamKg + jumlahKg).toFixed(1))
            : Math.max(0, Number((prev.stokSekamKg - jumlahKg).toFixed(1)));

        const entri: HuskStockEntry = {
          id: `hk-${Date.now()}`,
          tanggal: new Date().toISOString().slice(0, 10),
          jenis,
          jumlahKg,
          saldoSetelahKg: saldoBaru,
          sumber,
          catatan,
        };

        const notifikasiTambahan: AppNotification[] =
          saldoBaru <= prev.settings.batasStokSekamMinimumKg
            ? [
                {
                  id: `ntf-${Date.now()}-husk-low`,
                  jenis: 'sekam_rendah',
                  judul: 'Stok sekam di bawah batas minimum',
                  pesan: `Saldo sekam saat ini ${saldoBaru} kg (minimum ${prev.settings.batasStokSekamMinimumKg} kg).`,
                  waktu: 'Baru saja',
                  dibaca: false,
                  tautanLayar: 'bank_sekam',
                },
              ]
            : [];

        return {
          ...prev,
          stokSekamKg: saldoBaru,
          huskLogs: [entri, ...prev.huskLogs],
          notifications: [...notifikasiTambahan, ...prev.notifications],
        };
      });
    },
    []
  );

  const tandaiKalibrasiUnit = useCallback((unitId: string, catatan: string) => {
    const hariIni = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) =>
        u.id === unitId
          ? {
              ...u,
              terkalibrasiPada: hariIni,
              catatanKalibrasi: catatan || 'Sensor berat dan suhu telah dikalibrasi ulang.',
            }
          : u
      ),
    }));
  }, []);

  const updateLokasiUnit = useCallback((unitId: string, lat: number, lng: number) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) =>
        u.id === unitId
          ? {
              ...u,
              koordinatLat: Number(lat.toFixed(5)),
              koordinatLng: Number(lng.toFixed(5)),
            }
          : u
      ),
    }));
  }, []);

  const simpanPengaturan = useCallback((settingsBaru: AppSettings) => {
    setState((prev) => ({
      ...prev,
      settings: settingsBaru,
    }));
  }, []);

  const tambahUnitPengering = useCallback((unit: Omit<DryerUnit, 'id'>) => {
    setState((prev) => ({
      ...prev,
      units: [...prev.units, { ...unit, id: `unit-${Date.now()}` }],
    }));
  }, []);

  const tambahPengguna = useCallback((user: Omit<User, 'id'>) => {
    setState((prev) => ({
      ...prev,
      users: [...prev.users, { ...user, id: `usr-${Date.now()}` }],
    }));
  }, []);

  const tandaiNotifikasiDibaca = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, dibaca: true } : n)),
    }));
  }, []);

  const tandaiSemuaNotifikasiDibaca = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, dibaca: true })),
    }));
  }, []);

  const ubahKontrolSimulator = useCallback((patch: Partial<SimulatorControls>) => {
    setSimulator((prev) => ({ ...prev, ...patch }));
  }, []);

  const aturCuacaSimulator = useCallback((cuaca: WeatherCondition) => {
    setSimulator((prev) => ({ ...prev, kondisiCuaca: cuaca }));
  }, []);

  const resetDataContoh = useCallback(() => {
    const baru = buatDataContohAwal();
    setState(baru);
    setSelectedSessionId(baru.sessions[0]?.id ?? '');
    setSelectedPassportNumber(baru.passports[0]?.nomor ?? 'PAS-2026-001');
  }, []);

  return (
    <GabahinContext.Provider
      value={{
        state,
        activeRole,
        activeUser,
        activeScreen,
        canGoBack: historyDepth > 0,
        selectedSessionId,
        selectedPassportNumber,
        urlPassport,
        simulator,
        setActiveScreen,
        kembaliKeLayarSebelumnya,
        setSelectedSessionId,
        setSelectedPassportNumber,
        masukDenganPeran,
        masukDenganKredensial,
        daftarPenggunaBaru,
        keluarPeran,
        tambahAntrean,
        mulaiSesiDariAntrean,
        selesaikanSesiManual,
        tambahUmpanSekamManual,
        catatMutasiSekam,
        tandaiKalibrasiUnit,
        updateLokasiUnit,
        simpanPengaturan,
        tambahUnitPengering,
        tambahPengguna,
        tandaiNotifikasiDibaca,
        tandaiSemuaNotifikasiDibaca,
        ubahKontrolSimulator,
        aturCuacaSimulator,
        resetDataContoh,
      }}
    >
      {children}
    </GabahinContext.Provider>
  );
};

export function useGabahin() {
  const ctx = useContext(GabahinContext);
  if (!ctx) throw new Error('useGabahin harus digunakan di dalam GabahinProvider');
  return ctx;
}
