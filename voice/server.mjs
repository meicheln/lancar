// Suara Nara di laptop: Kokoro 82M (Apache 2.0) di CPU, ±0,4× durasi audio di Ryzen 5 5600H.
// POST /tts {text, voice, speed} → audio/wav. GET /health → ok. Cuma dengerin 127.0.0.1 dan cuma situs Lancar yang boleh baca.
// Kenapa nggak di browser: WASM di GitHub Pages jalan satu thread (nggak ada COOP/COEP), jadi 3–5× lebih lambat.
// Kenapa bukan Chatterbox (bisa [laugh]): di CPU ini 3× lebih lambat dari durasi audionya; GPU udah penuh dipakai Ollama.
import http from 'node:http';
import { KokoroTTS } from 'kokoro-js';

const PORT = 8880;
const ORIGINS = new Set(['https://meicheln.github.io', 'http://localhost:4180', 'http://127.0.0.1:4180']);
const VOICES = new Set(['af_heart', 'af_bella', 'am_michael', 'am_fenrir']);

// Udah nyala dari Startup? Jangan muat model 400 MB dua kali.
if (await fetch(`http://127.0.0.1:${PORT}/health`).then((r) => r.ok, () => false)) {
  console.log('Suara Nara udah jalan (otomatis dari Startup). Jendela ini boleh ditutup.');
  process.exit(0);
}

// fp32, bukan q8: q8 di onnxruntime CPU malah 3× lebih lambat (RTF 1,3 vs 0,4).
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
let queue = Promise.resolve(); // satu-satu: kalimat diminta sekaligus, tapi dikerjain urut biar kalimat pertama cepat siap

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
