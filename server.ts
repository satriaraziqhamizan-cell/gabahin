import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION =
  'Kamu asisten pengeringan gabah untuk petani. Jawab singkat, praktis, dan jujur. Katakan bahwa jawaban adalah panduan umum dan sarankan menghubungi penyuluh pertanian untuk keputusan penting.';

const GEMINI_MODEL = 'gemini-4-hydrogen';
const MAX_REQUESTS_PER_MINUTE = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_INPUT_LENGTH = 500;

const ipRequestTimestamps = new Map<string, number[]>();

function ambilAlamatIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function cekBatasPermintaan(ip: string): boolean {
  const sekarang = Date.now();
  const batasAwal = sekarang - RATE_LIMIT_WINDOW_MS;

  if (ipRequestTimestamps.size > 1000) {
    for (const [kunciIp, daftarWaktu] of ipRequestTimestamps.entries()) {
      const aktif = daftarWaktu.filter((t) => t > batasAwal);
      if (aktif.length === 0) {
        ipRequestTimestamps.delete(kunciIp);
      } else {
        ipRequestTimestamps.set(kunciIp, aktif);
      }
    }
  }

  const riwayat = (ipRequestTimestamps.get(ip) ?? []).filter((t) => t > batasAwal);
  if (riwayat.length >= MAX_REQUESTS_PER_MINUTE) {
    ipRequestTimestamps.set(ip, riwayat);
    return false;
  }

  riwayat.push(sekarang);
  ipRequestTimestamps.set(ip, riwayat);
  return true;
}

async function startServer() {
  const app = express();
  const port = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/assistant', async (req, res) => {
    const alamatIp = ambilAlamatIp(req);
    if (!cekBatasPermintaan(alamatIp)) {
      res.status(429).json({
        error:
          'Maaf, jumlah permintaan Anda sudah mencapai batas 10 kali per menit. Silakan tunggu sebentar sebelum bertanya kembali.',
      });
      return;
    }

    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question : '';
    const rawContext = typeof req.body?.context === 'string' ? req.body.context : '';
    const question = rawQuestion.trim();
    const contextText = rawContext.trim();

    if (!question) {
      res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      return;
    }

    if (question.length > MAX_INPUT_LENGTH) {
      res.status(400).json({
        error: `Maaf, pertanyaan terlalu panjang. Mohon ringkas pertanyaan menjadi maksimal ${MAX_INPUT_LENGTH} karakter.`,
      });
      return;
    }

    if (contextText.length > MAX_INPUT_LENGTH) {
      res.status(400).json({
        error: `Maaf, ringkasan konteks sesi terlalu panjang (maksimal ${MAX_INPUT_LENGTH} karakter).`,
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Layanan asisten belum aktif karena kunci layanan belum tersedia di lingkungan aplikasi. Silakan baca panduan edukasi di halaman ini atau hubungi penyuluh pertanian setempat.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = contextText
        ? `Konteks sesi saat ini: ${contextText}\n\nPertanyaan petani: ${question}`
        : question;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'Maaf, asisten belum menghasilkan jawaban. Silakan coba tanyakan ulang dengan kalimat yang lebih singkat.',
        });
        return;
      }

      res.json({ answer });
    } catch (error) {
      console.error('Gemini assistant error:', error);
      res.status(500).json({
        error:
          'Maaf, layanan asisten sedang mengalami gangguan sementara. Silakan periksa kembali nanti atau hubungi penyuluh pertanian setempat.',
      });
      return;
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server GABAHIN berjalan di http://0.0.0.0:${port}`);
  });
}

startServer();
