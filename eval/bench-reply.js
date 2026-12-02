// Ukur kecepatan balasan Nara lewat Ollama: node eval/bench-reply.js [model]
// Bandingkan skema lama (balasan + terjemahan + saran) dengan skema ramping (balasan saja).
const C = require('../core.js');
const model = process.argv[2] || 'qwen3.5:4b';
const FULL = { type: 'object', properties: { reply: { type: 'string' }, translation: { type: 'string' }, suggestions: { type: 'array', items: { type: 'string' } } }, required: ['reply', 'translation', 'suggestions'] };
const LEAN = { type: 'object', properties: { reply: { type: 'string' } }, required: ['reply'] };
const turns = ['hi nara, my name is Meichel', 'i study biomedical engineering', 'yesterday i go to the beach', 'do you like coffee?', 'what should i do this weekend?'];

async function ask(system, msgs, schema) {
  const t0 = Date.now();
  const r = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    body: JSON.stringify({ model, stream: false, think: false, format: schema, keep_alive: '30m', options: { temperature: 0.8, num_predict: 260, num_ctx: 4096 }, messages: [{ role: 'system', content: system }, ...msgs] }),
  }).then((x) => x.json());
  return { ms: Date.now() - t0, out: r.eval_count, prefillMs: Math.round(r.prompt_eval_duration / 1e6), genMs: Math.round(r.eval_duration / 1e6), text: r.message.content };
}

(async () => {
  for (const [label, schema, sys] of [['lama (balasan+terjemahan+saran)', FULL, C.chatSystem(C.BUDDY, 'intermediate', { withCorrection: false })], ['ramping (balasan saja)', LEAN, C.chatSystem(C.BUDDY, 'intermediate', { withCorrection: false, lean: true })]]) {
    await ask(sys, [{ role: 'user', content: 'hi' }], schema); // pemanasan, nggak dihitung
    const msgs = [{ role: 'user', content: '(The chat starts.)' }, { role: 'assistant', content: "Hey! I'm Nara. What's your name?" }];
    const rows = [];
    for (const u of turns) {
      msgs.push({ role: 'user', content: u });
      const r = await ask(sys, msgs, schema);
      rows.push(r);
      msgs.push({ role: 'assistant', content: (C.parseChat(r.text, u) || { reply: '' }).reply });
    }
    const avg = (k) => Math.round(rows.reduce((s, r) => s + r[k], 0) / rows.length);
    console.log(`${label}: rata-rata ${avg('ms')} ms per balasan (${avg('out')} token keluar, prefill ${avg('prefillMs')} ms, generate ${avg('genMs')} ms)`);
    console.log('  contoh: ' + (C.parseChat(rows[2].text, turns[2]) || {}).reply);
  }
})();
