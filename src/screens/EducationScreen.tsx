import React, { useState } from 'react';
import { BookOpen, Loader2, MessageSquare, Send, Shield } from 'lucide-react';
import { useGabahin } from '../context/GabahinContext';

interface PesanAsisten {
  pengirim: 'petani' | 'asisten';
  teks: string;
}

const CONTOH_PERTANYAAN = [
  'Mengapa gabah sebaiknya dikeringkan sampai kadar air 14%?',
  'Bagaimana cara menyimpan gabah kering agar tidak berjamur?',
  'Apa yang harus dilakukan jika suhu ruang pengering terlalu tinggi?',
];

export const EducationScreen: React.FC = () => {
  const { state, selectedSessionId } = useGabahin();
  const [pertanyaan, setPertanyaan] = useState('');
  const [sedangMemuat, setSedangMemuat] = useState(false);
  const [galatAsisten, setGalatAsisten] = useState('');
  const [percakapan, setPercakapan] = useState<PesanAsisten[]>([
    {
      pengirim: 'asisten',
      teks: 'Halo! Saya Asisten GABAHIN. Semua jawaban di sini bersifat panduan umum. Untuk keputusan penting terkait panen atau pemasaran gabah, silakan hubungi penyuluh pertanian setempat.',
    },
  ]);

  const sesiAktif =
    state.sessions.find((s) => s.id === selectedSessionId) ?? state.sessions[0];

  const kirimPertanyaan = async (teksPertanyaan: string) => {
    const bersih = teksPertanyaan.trim();
    if (!bersih || sedangMemuat) return;

    setGalatAsisten('');
    setPertanyaan('');
    setPercakapan((prev) => [...prev, { pengirim: 'petani', teks: bersih }]);
    setSedangMemuat(true);

    try {
      const bacaTerkini = sesiAktif?.pembacaan[sesiAktif.pembacaan.length - 1];
      const konteks = sesiAktif
        ? `Sesi ${sesiAktif.nomorAntrean}, kadar air saat ini ${bacaTerkini?.estimasiKadarAirPersen ?? sesiAktif.m0Persen}%, suhu pengering ${bacaTerkini?.suhuPengeringC ?? 45} °C, mode energi ${sesiAktif.modeEnergiSaatIni}.`.slice(
            0,
            500
          )
        : '';

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: bersih.slice(0, 500), context: konteks }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        setGalatAsisten(
          data.error ??
            'Maaf, asisten belum dapat menjawab saat ini. Silakan baca panduan di atas atau hubungi penyuluh pertanian setempat.'
        );
      } else {
        setPercakapan((prev) => [...prev, { pengirim: 'asisten', teks: data.answer! }]);
      }
    } catch {
      setGalatAsisten(
        'Maaf, koneksi ke layanan asisten sedang terputus. Halaman edukasi dan fitur lainnya tetap dapat digunakan secara normal.'
      );
    } finally {
      setSedangMemuat(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Materi Edukasi Singkat */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-accent" />
          <h1 className="text-2xl font-bold text-ink">
            Edukasi Penjemuran dan Penyimpanan Gabah
          </h1>
        </div>
        <p className="mt-1 text-base text-muted">
          Panduan ringkas agar mutu gabah terjaga dari sawah sampai penggilingan.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-border pt-5 md:grid-cols-3">
          <article className="rounded-control bg-surface-muted p-5">
            <h2 className="text-lg font-semibold text-accent">1. Mengapa Harus 14%?</h2>
            <p className="mt-2 text-base text-ink">
              Pada kadar air 14%, pertumbuhan jamur dan hama gudang melambat drastis. Saat digiling,
              butir beras lebih utuh (tidak banyak beras patah) dan memenuhi syarat Gabah Kering
              Giling (GKG) tanpa potongan harga (rafaksi).
            </p>
          </article>

          <article className="rounded-control bg-surface-muted p-5">
            <h2 className="text-lg font-semibold text-accent">2. Cara Aman Menyimpan Gabah</h2>
            <p className="mt-2 text-base text-ink">
              Dinginkan gabah sejenak setelah keluar dari ruang pengering, masukkan ke karung yang
              bersih dan kering, lalu susun di atas palet kayu (jangan langsung menyentuh lantai
              semen) di gudang yang berventilasi baik.
            </p>
          </article>

          <article className="rounded-control bg-surface-muted p-5">
            <h2 className="text-lg font-semibold text-accent">3. Cara Membaca Paspor Mutu</h2>
            <p className="mt-2 text-base text-ink">
              Setiap sesi yang selesai menerbitkan Paspor Mutu Gabah berisi kadar air awal dan
              akhir, berat awal dan akhir, serta porsi energi surya. Pembeli cukup memindai kode QR
              untuk mengecek keaslian data tanpa perlu masuk akun.
            </p>
          </article>
        </div>
      </section>

      {/* Asisten Tanya-Jawab Pengeringan */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-ink">Asisten GABAHIN (Tanya Jawab)</h2>
        </div>
        <p className="mt-1 text-sm text-muted">
          Panduan umum seputar pengeringan gabah. Untuk keputusan penting, tetap konsultasikan dengan
          penyuluh pertanian setempat.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {CONTOH_PERTANYAAN.map((tanya) => (
            <button
              key={tanya}
              type="button"
              onClick={() => kirimPertanyaan(tanya)}
              className="min-h-[48px] rounded-control border border-border-strong bg-surface px-3.5 py-2 text-left text-sm font-semibold text-accent hover:bg-surface-muted"
            >
              {tanya}
            </button>
          ))}
        </div>

        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto rounded-control border border-border bg-surface-muted p-4">
          {percakapan.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-control p-3.5 text-base ${
                item.pengirim === 'petani'
                  ? 'ml-auto max-w-xl bg-accent text-on-accent'
                  : 'mr-auto max-w-2xl border border-border bg-surface text-ink'
              }`}
            >
              <p className="text-sm font-semibold opacity-80">
                {item.pengirim === 'petani' ? 'Anda' : 'Asisten GABAHIN'}
              </p>
              <p className="mt-1 whitespace-pre-line">{item.teks}</p>
            </div>
          ))}
          {sedangMemuat && (
            <div className="flex items-center gap-2 text-base text-muted">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
              <span>Sedang menyiapkan jawaban...</span>
            </div>
          )}
        </div>

        {galatAsisten && (
          <div
            role="status"
            className="mt-3 rounded-control border border-warn-border bg-warn-bg px-4 py-3 text-base font-medium text-warn"
          >
            {galatAsisten}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            kirimPertanyaan(pertanyaan);
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="input-asisten" className="sr-only">
            Tulis pertanyaan pengeringan gabah
          </label>
          <input
            id="input-asisten"
            type="text"
            maxLength={500}
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            placeholder="Tulis pertanyaan Anda di sini (maks. 500 karakter)..."
            className="min-h-[48px] flex-1 rounded-control border border-border-strong bg-surface px-4 text-base text-ink placeholder:text-subtle"
          />
          <button
            type="submit"
            disabled={sedangMemuat || !pertanyaan.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-accent px-5 py-3 text-base font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-50"
          >
            <Send className="h-5 w-5 shrink-0" />
            <span>Tanyakan</span>
          </button>
        </form>
      </section>

      {/* Kebijakan Privasi Singkat */}
      <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-ink">Kebijakan Privasi Singkat</h2>
        </div>
        <p className="mt-2 text-base text-muted">
          Aplikasi prototipe GABAHIN hanya menyimpan data operasional sederhana (nama panggilan,
          nomor kontak kelompok tani, antrean, dan hasil simulasi) di penyimpanan lokal peramban
          Anda. Aplikasi tidak mengumpulkan data kependudukan sensitif dan seluruh pembacaan sensor
          pada versi demo ini adalah data simulasi.
        </p>
      </section>
    </div>
  );
};
