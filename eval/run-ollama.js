// Uji koreksi grammar pakai Ollama lokal: node eval/run-ollama.js qwen3.5:4b [set|holdout|hard|hard-holdout] [notes]
// Prompt dan few-shot diambil dari core.js (sama persis dengan yang dipakai app di browser).
const C = require('../core.js');
const SET = require(`./grammar-${process.argv[3] || 'set'}.js`); // set | holdout | hard | hard-holdout

const model = process.argv[2] || 'qwen3.5:4b';
const SCHEMA = { type: 'object', properties: { ok: { type: 'boolean' }, better: { type: 'string' }, note: { type: 'string' } }, required: ['ok', 'better', 'note'] };

async function check(say) {
  const t0 = Date.now();
  const r = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      model, stream: false, think: false, format: SCHEMA,
      options: { temperature: 0, num_ctx: 4096, num_batch: 128, num_gpu: 99 },
      messages: C.grammarMessages(say),
    }),
  });
  const d = await r.json();
  return { raw: d.message && d.message.content, ms: Date.now() - t0 };
}

(async () => {
  let pass = 0, caught = 0, errors = 0, fp = 0, oks = 0, ms = 0;
  const fails = [];
  for (const item of SET) {
    const { raw, ms: t } = await check(item.say);
    ms += t;
    const res = C.parseGrammar(raw, item.say);
    const v = C.gradeGrammar(item, res);
    if (item.ok) { oks++; if (!v.pass) fp++; } else { errors++; if (res && res.better) caught++; }
    if (process.argv.includes('notes') && res && res.better) console.log(`  ${item.say}  →  ${res.better}  | ${res.note}`);
    if (v.pass) pass++; else fails.push(`  ✗ ${item.say}  →  ${res ? (res.better || '(dianggap benar)') : 'RUSAK: ' + raw}`);
  }
  console.log(`${model}: ${pass}/${SET.length} lolos | kalimat salah terdeteksi ${caught}/${errors} | kalimat benar dikoreksi (salah-tandai) ${fp}/${oks} | rata-rata ${Math.round(ms / SET.length)} ms`);
  console.log(fails.join('\n'));
})();
