// Uji Nara jawab pakai bahasa yang dipakai user (Inggris/Indonesia): node eval/bilingual.js [model] [ronde]
// Pesan dibangun sama kayak app.js (prompt ramping + petunjuk bahasa di pesan terakhir).
const C = require('../core.js');
const model = process.argv[2] || 'qwen3.5:4b';
const rounds = +process.argv[3] || 2;
const LEAN = { type: 'object', properties: { reply: { type: 'string' } }, required: ['reply'] };
const turns = [
  ['hi, my name is Meichel', 'en'],
  ['eh bahasa inggrisnya jambu apa?', 'id', ['guava']],
  ['what is "kangen" in English?', 'en', ['miss']],
  ['I want to buy durian tapi nggak tau bahasa inggrisnya', 'id', ['durian']],
  ['bahasa inggrisnya capek banget apa ya?', 'id', ['exhausted', 'so tired', 'really tired', 'worn out', 'beat', 'drained']],
  ["oh okay, i'm so exhausted today", 'en'],
  ['apa bedanya make sama do?', 'id'],
  ['kalau aku mau bilang aku udah tinggal di lampung dari kecil gimana?', 'id', ["i've lived", 'have lived', 'been living', 'grew up in lampung']],
  ['I have lived in Lampung since I was a kid', 'en'],
  ['kenapa pakai have lived, bukan live?', 'id'],
  ['cool, what do you usually do on weekends?', 'en'],
];

async function ask(msgs) {
  const t0 = Date.now();
  const r = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    body: JSON.stringify({ model, stream: false, think: false, format: LEAN, keep_alive: '30m', options: { temperature: 0.7, num_predict: 120, num_ctx: 4096, num_batch: 128, num_gpu: 99 }, messages: msgs }),
  }).then((x) => x.json());
  return { ms: Date.now() - t0, reply: (C.parseChat(r.message.content, '') || { reply: '' }).reply };
}

(async () => {
  const sys = C.chatSystem(C.BUDDY, 'intermediate', { withCorrection: false, lean: true });
  let pass = 0;
  let total = 0;
  let quoted = 0;
  let teach = 0;
  let asked = 0;
  let answered = 0;
  let lectures = 0;
  let cut = 0;
  for (let k = 0; k < rounds; k++) {
    const hist = [{ role: 'assistant', content: "Heyy! I'm Nara. What's your name?" }];
    for (const [say, want, need] of turns) {
      hist.push({ role: 'user', content: say });
      const msgs = [{ role: 'system', content: sys }, { role: 'user', content: '(The chat starts.)' }, ...hist.slice(0, -1), { role: 'user', content: say + C.langHint(say) }];
      const r = await ask(msgs);
      const got = C.replyLang(r.reply, C.isIndo(say));
      r.reply = C.tidyReply(r.reply, got);
      total++;
      if (got === want) pass++;
      // Pertanyaan "bahasa inggrisnya ...": jawabannya harus ngasih versi Inggris yang bener.
      if (need) { asked++; if (need.some((n) => r.reply.toLowerCase().replace(/’/g, "'").includes(n))) answered++; else console.log('    !! nggak ngasih versi Inggris yang diminta'); }
      // Kutip dua yang lupa di-escape bikin JSON nutup duluan: balasan kepotong di tengah.
      if (!/[.!?…'"”)\p{Extended_Pictographic}]\s*$/u.test(r.reply)) { cut++; console.log('    !! balasan kepotong'); }
      // Jawaban bahasa Inggris nggak boleh ngoreksi (koreksi tampil terpisah).
      if (want === 'en' && /\b(you used|just remember|instead of|should be|correct(ly)?|close!)\b/i.test(r.reply)) { lectures++; console.log('    !! ngoreksi di balasan'); }
      // Jawaban bahasa Indonesia yang ngajarin kata Inggris harus pakai tanda kutip biar suaranya dipisah.
      if (want === 'id') { teach++; if (/["“”]|(?<!\p{L})'/u.test(r.reply)) quoted++; }
      console.log(`${got === want ? 'ok ' : 'XX '} [${want}→${got}] ${r.ms}ms  ${say}\n      ${r.reply}`);
      hist.push({ role: 'assistant', content: r.reply });
    }
  }
  console.log(`\nBahasa cocok: ${pass}/${total}. Jawaban Indonesia pakai kutip: ${quoted}/${teach}. "Bahasa inggrisnya..." dijawab bener: ${answered}/${asked}. Balasan Inggris yang ngoreksi: ${lectures}. Kepotong: ${cut}.`);
})();
