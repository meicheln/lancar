// Baca mentah gaya bahasa Nara: node eval/buddy-samples.js [model]
// Dinilai pakai mata: kalimatnya harus Inggris yang benar dan wajar, karena user bakal niru.
const C = require('../core.js');
const model = process.argv[2] || 'qwen3.5:4b';
const says = ['hi nara, my name is Budi, how are you?', 'i just woke up, so lazy today', 'yesterday i go to the beach with my friends', 'do you like coffee?', 'what are you doing now?', 'i have exam tomorrow, i am nervous', 'my football team lost again', 'bahasa inggrisnya "macet" apa ya?', 'what should i do this weekend?', 'i want to buy new laptop but expensive', 'tell me something funny', 'i dont know what to talk about', 'what is your hobby?', 'i feel sad today'];
(async () => {
  const sys = C.chatSystem(C.BUDDY, 'intermediate', { withCorrection: false, lean: true });
  for (const say of says) {
    const r = await fetch('http://localhost:11434/api/chat', { method: 'POST', body: JSON.stringify({ model, stream: false, think: false, keep_alive: '30m', format: { type: 'object', properties: { reply: { type: 'string' } }, required: ['reply'] }, options: { temperature: 0.7, seed: 7, num_predict: 120, num_ctx: 4096, num_batch: 128, num_gpu: 99 }, messages: [{ role: 'system', content: sys }, { role: 'user', content: '(The chat starts.)' }, { role: 'assistant', content: "Hey! I'm Nara. What's up?" }, { role: 'user', content: say }] }) }).then((x) => x.json());
    console.log(`- ${say}\n    ${(C.parseChat(r.message.content, say) || {}).reply}`);
  }
})();
