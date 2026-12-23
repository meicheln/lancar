// Suara Nara di laptop: Kokoro 82M (Apache 2.0) di CPU, ±0,4× durasi audio di Ryzen 5 5600H.
// POST /tts {text, voice, speed} → audio/wav. POST /stt (Whisper, lihat di bawah). GET /health → ok. Cuma dengerin 127.0.0.1 dan cuma situs Lancar yang boleh baca.
// Kenapa nggak di browser: WASM di GitHub Pages jalan satu thread (nggak ada COOP/COEP), jadi 3–5× lebih lambat.
// Kenapa bukan Chatterbox (bisa [laugh]): di CPU ini 3× lebih lambat dari durasi audionya; GPU udah penuh dipakai Ollama.
import http from 'node:http';
import os from 'node:os';
import { KokoroTTS } from 'kokoro-js';
import { AutoProcessor, WhisperForConditionalGeneration, Tensor } from '@huggingface/transformers';

const PORT = 8880;
const ORIGINS = new Set(['https://meicheln.github.io', 'http://localhost:4180', 'http://127.0.0.1:4180']);
const VOICES = new Set(['af_heart', 'af_bella', 'am_michael', 'am_fenrir']);

// Udah nyala dari Startup? Jangan muat model 400 MB dua kali.
if (await fetch(`http://127.0.0.1:${PORT}/health`).then((r) => r.ok, () => false)) {
  console.log('Suara Nara udah jalan (otomatis dari Startup). Jendela ini boleh ditutup.');
  process.exit(0);
}

// Didahulukan dari kerjaan berat lain (misalnya render video). Tanpa ini suaranya 3× lebih lambat dan Nara putus-putus.
os.setPriority(os.constants.priority.PRIORITY_ABOVE_NORMAL);

// fp32, bukan q8: q8 di onnxruntime CPU malah 3× lebih lambat (RTF 1,3 vs 0,4).
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
let queue = Promise.resolve(); // satu-satu: kalimat diminta sekaligus, tapi dikerjain urut biar kalimat pertama cepat siap

// Whisper buat mic Lancar: nebak ucapan barusan bahasa Inggris atau Indonesia, dan nulis yang bahasa Indonesia.
// Kalimat Inggris tetap pakai teks dari Chrome: Whisper diam-diam benerin grammar ("I goed" jadi "I go"), padahal salahnya mau dikoreksi.
// Dimuat pas obrolan dibuka (app manggil POST /stt kosong), dilepas lagi kalau 10 menit nggak dipakai: RAM laptop pas-pasan.
// base, bukan tiny/small: tiny salah tulis kata Indonesia ("jambuh"), small 3× lebih lambat (1,9 dtk) dan nggak lebih bagus.
// Arena memori onnxruntime dimatiin: hemat ±500 MB, tebak bahasa jadi 0,87 dtk (dari 0,65).
const STT_MODEL = 'onnx-community/whisper-base';
let stt = null;
let idle;
const loadStt = () => {
  clearTimeout(idle);
  idle = setTimeout(() => { const s = stt; stt = null; s?.then(([, m]) => m.dispose(), () => {}); }, 10 * 60e3);
  return (stt ??= Promise.all([
    AutoProcessor.from_pretrained(STT_MODEL),
    WhisperForConditionalGeneration.from_pretrained(STT_MODEL, { dtype: 'fp32', device: 'cpu', session_options: { enableCpuMemArena: false, enableMemPattern: false } }),
  ]).catch((e) => { stt = null; throw e; }));
};
// Bahasa Indonesia cuma kalau Whisper yakin (logit id − en > 2,5). Bahasa Inggris logat Indonesia di tes masih −0,5, ucapan Indonesia +8.
const ID_MARGIN = 2.5;
async function transcribe(pcm) {
  const [proc, model] = await loadStt();
  if (!pcm.length) return { lang: null };
  const gc = model.generation_config;
  const { input_features } = await proc(pcm);
  const sot = new Tensor('int64', BigInt64Array.from([BigInt(gc.decoder_start_token_id)]), [1, 1]);
  const L = (await model({ input_features, decoder_input_ids: sot })).logits.data;
  const margin = L[gc.lang_to_id['<|id|>']] - L[gc.lang_to_id['<|en|>']];
  if (margin <= ID_MARGIN) return { lang: 'en', margin };
  const ids = await model.generate({ inputs: input_features, language: 'id', task: 'transcribe', max_new_tokens: 128 });
  return { lang: 'id', margin, text: proc.batch_decode(ids, { skip_special_tokens: true })[0].trim() };
}

function readPcm(req, limit = 30 * 16000 * 4) {
  return new Promise((ok, bad) => {
    const parts = [];
    let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limit) { bad(new Error('too big')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { const b = Buffer.concat(parts); ok(new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4)).slice()); });
    req.on('error', bad);
  });
}

function readBody(req, limit = 4096) {
  return new Promise((ok, bad) => {
    let s = '';
    req.on('data', (c) => { s += c; if (s.length > limit) { bad(new Error('too big')); req.destroy(); } });
    req.on('end', () => ok(s));
    req.on('error', bad);
  });
}

http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') return res.end();
  if (req.method === 'GET' && req.url === '/health') return res.end('ok');
  // POST /stt: badan = PCM float32 mono 16 kHz (maks 30 detik) → {lang: 'en'|'id', margin, text kalau 'id'}. Badan kosong = muat model aja.
  if (req.method === 'POST' && req.url === '/stt') {
    try {
      const out = await transcribe(await readPcm(req));
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(out));
    } catch (e) {
      res.statusCode = 500;
      return res.end(String(e.message || e));
    }
  }
  if (req.method !== 'POST' || req.url !== '/tts') { res.statusCode = 404; return res.end(); }
  try {
    const { text, voice = 'af_heart', speed = 1 } = JSON.parse(await readBody(req));
    if (typeof text !== 'string' || !text.trim() || text.length > 600 || !VOICES.has(voice) || !(speed >= 0.5 && speed <= 1.5)) {
      res.statusCode = 400;
      return res.end('bad input');
    }
    const job = queue.then(() => tts.generate(text.trim(), { voice, speed }));
    queue = job.catch(() => {});
    const wav = Buffer.from(await (await job).toBlob().arrayBuffer());
    res.setHeader('Content-Type', 'audio/wav');
    res.end(wav);
  } catch (e) {
    res.statusCode = 500;
    res.end(String(e.message || e));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Suara Nara siap di http://127.0.0.1:${PORT}`));
