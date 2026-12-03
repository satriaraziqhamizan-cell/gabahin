import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Eye,
  EyeOff,
  LogIn,
  PlayCircle,
  QrCode,
  ShieldCheck,
  Sprout,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useGabahin } from '../context/GabahinContext';
import { UserRole } from '../types/gabahin';

export const LoginRoleScreen: React.FC = () => {
  const {
    state,
    masukDenganPeran,
    masukDenganKredensial,
    daftarPenggunaBaru,
    setSelectedPassportNumber,
    setActiveScreen,
  } = useGabahin();

  const petaniList = state.users.filter((u) => u.peran === 'petani');
  const [modeTab, setModeTab] = useState<'masuk' | 'daftar'>('masuk');
  const [demoModalOpen, setDemoModalOpen] = useState<boolean>(false);

  // Form masuk
  const [identitas, setIdentitas] = useState<string>('');
  const [kataSandi, setKataSandi] = useState<string>('');
  const [tampilkanSandi, setTampilkanSandi] = useState<boolean>(false);
  const [galatLogin, setGalatLogin] = useState<string>('');

  // Form daftar
  const [namaDaftar, setNamaDaftar] = useState<string>('');
  const [kontakDaftar, setKontakDaftar] = useState<string>('');
  const [emailDaftar, setEmailDaftar] = useState<string>('');
  const [sandiDaftar, setSandiDaftar] = useState<string>('');
  const [peranDaftar, setPeranDaftar] = useState<UserRole>('petani');
  const [kelompokDaftar, setKelompokDaftar] = useState<string>('');

  // Pilihan di modal Mode Demo
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>(
    petaniList[0]?.id ?? 'usr-petani-1'
  );
  const [kodePaspor, setKodePaspor] = useState<string>(
    state.passports[0]?.nomor ?? 'PAS-2026-001'
  );

  const handleSubmitMasuk = (e: React.FormEvent) => {
    e.preventDefault();
    setGalatLogin('');
    if (!identitas.trim() || !kataSandi) {
      setGalatLogin('Masukkan email atau nomor telepon serta kata sandi Anda.');
      return;
    }
    const hasil = masukDenganKredensial(identitas, kataSandi);
    if (!hasil.sukses && hasil.pesan) {
      setGalatLogin(hasil.pesan);
    }
  };

  const handleSubmitDaftar = (e: React.FormEvent) => {
    e.preventDefault();
    setGalatLogin('');
    const hasil = daftarPenggunaBaru({
      nama: namaDaftar,
      kontak: kontakDaftar,
      email: emailDaftar,
      kataSandi: sandiDaftar,
      peran: peranDaftar,
      kelompokTani: kelompokDaftar,
    });
    if (!hasil.sukses && hasil.pesan) {
      setGalatLogin(hasil.pesan);
    }
  };

  const handleCekQr = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedPassportNumber(kodePaspor.trim() || 'PAS-2026-001');
    setDemoModalOpen(false);
    masukDenganPeran('pembeli');
  };

  return (
    <div className="flex min-h-[88vh] flex-col">
      {/* Bilah Atas Halaman Masuk */}
      <header className="flex items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/Logo_Gabahin__Lumbung_Padi_Pintar_ef8b32bf.png"
            alt="Logo GABAHIN"
            className="h-10 w-10 rounded-control border border-border bg-surface object-contain p-1"
          />
          <span className="text-lg font-bold tracking-tight text-ink">GABAHIN</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={() => setDemoModalOpen(true)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-ink transition hover:bg-surface-muted whitespace-nowrap shrink-0"
          >
            <PlayCircle className="h-5 w-5 shrink-0 text-accent" />
            <span>Mode Demo</span>
          </button>
        </div>
      </header>

      {/* Kartu Login Utama */}
      <div className="flex flex-1 items-center justify-center py-6">
        <div className="w-full max-w-md rounded-card border border-border bg-surface p-6 sm:p-8">
          <div className="text-center">
            <img
              src="/assets/aistudio/Logo_Gabahin__Lumbung_Padi_Pintar_ef8b32bf.png"
              alt="Logo GABAHIN"
              className="mx-auto h-14 w-14 rounded-card border border-border bg-surface object-contain p-1.5"
            />
            <h1 className="mt-4 text-2xl font-bold text-ink">
              {modeTab === 'masuk' ? 'Masuk ke GABAHIN' : 'Buat Akun Baru'}
            </h1>
            <p className="mt-1 text-base text-muted">
              Pendamping pengering gabah hibrida kelompok tani dan koperasi.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-control border border-border bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => {
                setModeTab('masuk');
                setGalatLogin('');
              }}
              className={`min-h-[48px] rounded-control px-3 py-2 text-base font-semibold transition ${
                modeTab === 'masuk'
                  ? 'bg-accent text-on-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setModeTab('daftar');
                setGalatLogin('');
              }}
              className={`min-h-[48px] rounded-control px-3 py-2 text-base font-semibold transition ${
                modeTab === 'daftar'
                  ? 'bg-accent text-on-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Daftar
            </button>
          </div>

          {galatLogin && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-control border border-danger-border bg-danger-bg px-4 py-3 text-base font-medium text-danger"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{galatLogin}</span>
            </div>
          )}

          {modeTab === 'masuk' ? (
            <form onSubmit={handleSubmitMasuk} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-identitas"
                  className="block text-sm font-semibold text-ink"
                >
                  Email atau Nomor Telepon
                </label>
                <input
                  id="login-identitas"
                  type="text"
                  autoComplete="username"
                  value={identitas}
                  onChange={(e) => setIdentitas(e.target.value)}
                  placeholder="nama@desa.id atau 0812..."
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                />
              </div>

              <div>
                <label
                  htmlFor="login-sandi"
                  className="block text-sm font-semibold text-ink"
                >
                  Kata Sandi
                </label>
                <div className="relative mt-1.5 flex items-center">
                  <input
                    id="login-sandi"
                    type={tampilkanSandi ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={kataSandi}
                    onChange={(e) => setKataSandi(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="min-h-[48px] w-full rounded-control border border-border-strong bg-surface pl-3.5 pr-12 text-base text-ink placeholder:text-subtle"
                  />
                  <button
                    type="button"
                    onClick={() => setTampilkanSandi(!tampilkanSandi)}
                    aria-label={tampilkanSandi ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                    className="absolute right-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control text-muted hover:text-ink"
                  >
                    {tampilkanSandi ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="mt-1.5 text-sm font-medium text-danger">
                  Akun demo, jangan dipakai untuk data nyata
                </p>
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent transition hover:bg-accent-hover"
              >
                <LogIn className="h-5 w-5 shrink-0" />
                <span>Masuk</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitDaftar} className="mt-5 space-y-4">
              <div>
                <label htmlFor="reg-nama" className="block text-sm font-semibold text-ink">
                  Nama Lengkap
                </label>
                <input
                  id="reg-nama"
                  type="text"
                  value={namaDaftar}
                  onChange={(e) => setNamaDaftar(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-hp" className="block text-sm font-semibold text-ink">
                    Nomor Telepon
                  </label>
                  <input
                    id="reg-hp"
                    type="tel"
                    value={kontakDaftar}
                    onChange={(e) => setKontakDaftar(e.target.value)}
                    placeholder="0812..."
                    className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                  />
                </div>
                <div>
                  <label htmlFor="reg-peran" className="block text-sm font-semibold text-ink">
                    Peran
                  </label>
                  <select
                    id="reg-peran"
                    value={peranDaftar}
                    onChange={(e) => setPeranDaftar(e.target.value as UserRole)}
                    className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
                  >
                    <option value="petani">Petani</option>
                    <option value="operator">Operator Pengering</option>
                    <option value="admin">Pengurus Koperasi</option>
                    <option value="pembeli">Pembeli / Penggilingan</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-semibold text-ink">
                  Email atau Nama Pengguna
                </label>
                <input
                  id="reg-email"
                  type="text"
                  value={emailDaftar}
                  onChange={(e) => setEmailDaftar(e.target.value)}
                  placeholder="contoh: warga@desa.id"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                />
              </div>

              <div>
                <label htmlFor="reg-kelompok" className="block text-sm font-semibold text-ink">
                  Kelompok Tani / Koperasi (opsional)
                </label>
                <input
                  id="reg-kelompok"
                  type="text"
                  value={kelompokDaftar}
                  onChange={(e) => setKelompokDaftar(e.target.value)}
                  placeholder="Contoh: Poktan Sri Rejeki"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                />
              </div>

              <div>
                <label htmlFor="reg-sandi" className="block text-sm font-semibold text-ink">
                  Buat Kata Sandi
                </label>
                <input
                  id="reg-sandi"
                  type="password"
                  value={sandiDaftar}
                  onChange={(e) => setSandiDaftar(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3.5 text-base text-ink placeholder:text-subtle"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover"
              >
                <UserPlus className="h-5 w-5 shrink-0" />
                <span>Daftar dan Masuk</span>
              </button>
            </form>
          )}

          {/* Tautan Bawah Ringkas */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-sm">
            <button
              type="button"
              onClick={() => {
                setSelectedPassportNumber('PAS-2026-001');
                masukDenganPeran('pembeli');
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-accent hover:underline"
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Verifikasi Paspor QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                masukDenganPeran('petani', selectedFarmerId);
                setActiveScreen('edukasi');
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-muted hover:text-ink hover:underline"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Panduan &amp; Privasi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Alat Mode Demo */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-card border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 id="demo-modal-title" className="text-lg font-semibold text-ink">
                  Mode Demo — Coba Semua Peran
                </h2>
                <p className="mt-1 text-base text-muted">
                  Pilih salah satu peran di bawah ini untuk langsung mencoba seluruh fitur GABAHIN
                  lengkap dengan Simulator IoT dan data contoh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                aria-label="Tutup menu mode demo"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-control border border-border-strong bg-surface text-ink hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Demo Petani */}
              <div className="flex flex-col justify-between rounded-card border border-border bg-surface p-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-accent">
                      <Sprout className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-ink">Petani</h3>
                      <p className="text-sm text-muted">Pesan antrean, pantau, Paspor</p>
                    </div>
                  </div>
                  <label
                    htmlFor="modal-demo-petani"
                    className="mt-4 block text-sm font-semibold text-ink"
                  >
                    Akun Petani Contoh
                  </label>
                  <select
                    id="modal-demo-petani"
                    value={selectedFarmerId}
                    onChange={(e) => setSelectedFarmerId(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 text-base text-ink"
                  >
                    {petaniList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    masukDenganPeran('petani', selectedFarmerId);
                  }}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-4 py-2.5 text-base font-semibold text-on-accent hover:bg-accent-hover"
                >
                  <span>Masuk Demo Petani</span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </button>
              </div>

              {/* Demo Operator */}
              <div className="flex flex-col justify-between rounded-card border border-border bg-surface p-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-accent">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-ink">Operator Pengering</h3>
                      <p className="text-sm text-muted">Simulator IoT, sekam, kalibrasi</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted">
                    Jalankan sesi pengeringan hingga 300x lebih cepat, atur cuaca, dan terbitkan
                    Paspor Mutu Gabah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    masukDenganPeran('operator');
                  }}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-4 py-2.5 text-base font-semibold text-on-accent hover:bg-accent-hover"
                >
                  <span>Masuk Demo Operator</span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </button>
              </div>

              {/* Demo Pengurus Koperasi */}
              <div className="flex flex-col justify-between rounded-card border border-border bg-surface p-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-accent">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-ink">Pengurus Koperasi</h3>
                      <p className="text-sm text-muted">Laporan 7 hari, tarif, ekspor CSV</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted">
                    Lihat bagi hasil, ekspor laporan ke berkas CSV, serta atur tarif jasa dan
                    ambang suhu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    masukDenganPeran('admin');
                  }}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-accent px-4 py-2.5 text-base font-semibold text-on-accent hover:bg-accent-hover"
                >
                  <span>Masuk Demo Pengurus</span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </button>
              </div>

              {/* Demo Pembeli / Cek QR */}
              <form
                onSubmit={handleCekQr}
                className="flex flex-col justify-between rounded-card border border-border bg-surface p-5"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-accent">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-ink">Pembeli / Cek QR</h3>
                      <p className="text-sm text-muted">Verifikasi Paspor &amp; Kamera</p>
                    </div>
                  </div>
                  <label
                    htmlFor="modal-kode-paspor"
                    className="mt-4 block text-sm font-semibold text-ink"
                  >
                    Nomor Paspor Contoh
                  </label>
                  <input
                    id="modal-kode-paspor"
                    type="text"
                    value={kodePaspor}
                    onChange={(e) => setKodePaspor(e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-control border border-border-strong bg-surface px-3 font-mono-code text-base font-semibold text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2.5 text-base font-semibold text-ink hover:bg-surface-muted"
                >
                  <QrCode className="h-5 w-5 shrink-0 text-accent" />
                  <span>Buka Verifikasi &amp; Kamera</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
