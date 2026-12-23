// Logika murni (tanpa DOM) supaya bisa dites pakai node: check.js
var Core = (function () {
  const shuffle = (arr, rnd = Math.random) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (arr, n, rnd) => shuffle(arr, rnd).slice(0, n);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const norm = (s) => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = (en) => en.replace(/[.,!?;:"]/g, '').split(/\s+/).filter(Boolean);

  // Pengenal suara bisa nulis "5" atau "I'm"; samakan dulu sebelum dibandingkan.
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const speechNorm = (s) => norm(s)
    .replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b|\bcannot\b/g, 'can not')
    .replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'s\b/g, ' is')
    .replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would')
    .replace(/\b(\d{1,2})\b/g, (m, d) => NUM[+d] || m)
    .split(' ').filter(Boolean);
  function speechMatch(said, target) {
    const bag = speechNorm(said);
    const want = speechNorm(target);
    let hit = 0;
    for (const w of want) {
      const k = bag.indexOf(w);
      if (k >= 0) { hit++; bag.splice(k, 1); }
    }
    return want.length ? hit / want.length : 0;
  }

  // ---------- XP & streak ----------
  const dayStr = (d = new Date()) => {
    const z = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  function addXp(st, n, day) {
    st.xp = (st.xp || 0) + n;
    st.daily = st.daily || {};
    st.daily[day] = (st.daily[day] || 0) + n;
    for (const k of Object.keys(st.daily)) if (dayDiff(k, day) > 30) delete st.daily[k];
    if (st.lastDay !== day) {
      const gap = st.lastDay ? dayDiff(st.lastDay, day) - 1 : -1; // hari bolong sejak terakhir belajar
      const kept = gap >= 0 && gap <= (st.freeze || 0); // tiap hari bolong ditutup satu penjaga streak
      if (kept && gap > 0) { st.freeze -= gap; st.frozeUsed = gap; }
      st.streak = kept ? (st.streak || 0) + 1 : 1;
      st.lastDay = day;
    }
    return st;
  }
  const streakNow = (st, day) => (st.lastDay && dayDiff(st.lastDay, day) - 1 <= (st.freeze || 0) ? st.streak || 0 : 0);

  // ---------- misi harian: 3 misi per hari, beres semua dapat 1 penjaga streak (maks 2) ----------
  const FREEZE_MAX = 2;
  const QUEST_POOL = [
    { k: 'lesson', need: 2, text: 'Selesaikan 2 pelajaran' },
    { k: 'perfect', need: 1, text: 'Selesaikan 1 pelajaran tanpa salah' },
    { k: 'combo', need: 8, text: 'Jawab benar 8 kali beruntun' },
    { k: 'ielts', need: 1, text: 'Kerjakan 1 latihan IELTS' },
  ];
  const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  function questsFor(day, goal) {
    const h = [...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); // sama seharian, ganti tiap hari
    return [{ k: 'xp', need: goal, text: `Kumpulkan ${goal} XP` }, ...PAIRS[h % PAIRS.length].map((i) => QUEST_POOL[i])];
  }
  const questProg = (st, day, q) => Math.min(q.need, q.k === 'xp' ? (st.daily && st.daily[day]) || 0
    : st.quest && st.quest.day === day ? st.quest.p[q.k] || 0 : 0);
  // Catat kemajuan misi (k kosong = cuma cek). Balik true sekali, pas misi hari itu baru beres semua.
  function questBump(st, day, k, n = 1) {
    if (!st.quest || st.quest.day !== day) st.quest = { day, p: {}, paid: false };
    if (k) st.quest.p[k] = k === 'combo' ? Math.max(st.quest.p[k] || 0, n) : (st.quest.p[k] || 0) + n;
    if (st.quest.paid || !questsFor(day, st.goal || 30).every((q) => questProg(st, day, q) >= q.need)) return false;
    st.quest.paid = true;
    st.freeze = Math.min(FREEZE_MAX, (st.freeze || 0) + 1);
    return true;
  }

  // ---------- soal pelajaran ----------
  function sentenceItem(lesson, i, kind, rnd = Math.random, ref = null) {
    const [en, id, alts = []] = lesson.s[i];
    const others = lesson.s.filter((_, k) => k !== i);
    const r = ref && { ...ref, k: 's', i };
    if (kind === 'choiceEn' || kind === 'choiceId') {
      const toId = kind === 'choiceEn';
      const answer = toId ? id : en;
      const options = shuffle([answer, ...pick(others, 3, rnd).map((p) => (toId ? p[1] : p[0]))], rnd);
      return { type: 'choice', head: toId ? 'Apa artinya?' : 'Pilih bahasa Inggrisnya', text: toId ? en : id, say: toId ? en : null, options, answer, ref: r };
    }
    if (kind === 'speak') return { type: 'speak', head: 'Ucapkan kalimat ini', text: en, sub: id, say: en, answer: en, ref: r };
    const own = new Set(words(en).map(norm));
    const pool = [...new Set(others.flatMap((p) => words(p[0])).filter((w) => !own.has(norm(w))))];
    const tiles = shuffle([...words(en), ...pick(pool, 3, rnd)], rnd);
    return kind === 'listen'
      ? { type: 'tiles', head: 'Susun apa yang kamu dengar', say: en, tiles, answer: en, alts, reveal: id, ref: r }
      : { type: 'tiles', head: 'Terjemahkan ke bahasa Inggris', text: id, tiles, answer: en, alts, ref: r };
  }
  function fillItem(f, rnd = Math.random, ref = null) {
    const [q, opts, a, why] = f;
    return { type: 'choice', head: 'Pilih yang tepat', text: q, options: shuffle(opts, rnd), answer: opts[a], why, ref };
  }
  function buildLesson(lesson, { tts = true, speech = false, rnd = Math.random, ref = null } = {}) {
    const listen = tts ? 'listen' : 'build';
    const kinds = ['build', 'choiceEn', listen, 'choiceId', listen];
    const items = lesson.s.map((_, i) => sentenceItem(lesson, i, kinds[i % kinds.length], rnd, ref));
    if (speech) items.push(sentenceItem(lesson, Math.floor(rnd() * lesson.s.length), 'speak', rnd, ref));
    lesson.f.forEach((f, i) => items.push(fillItem(f, rnd, ref && { ...ref, k: 'f', i })));
    const match = { type: 'match', pairs: pick(lesson.v, 5, rnd) };
    return [match, ...shuffle(items, rnd)];
  }
  // ref = {u, l, k:'s'|'f', i} -> soal ulangan
  function itemFromRef(units, ref, { tts = true, rnd = Math.random } = {}) {
    const lesson = units[ref.u] && units[ref.u].lessons[ref.l];
    if (!lesson) return null;
    if (ref.k === 'f') return lesson.f[ref.i] ? fillItem(lesson.f[ref.i], rnd, ref) : null;
    if (!lesson.s[ref.i]) return null;
    return sentenceItem(lesson, ref.i, tts && rnd() < 0.5 ? 'listen' : 'build', rnd, { u: ref.u, l: ref.l });
  }
  const refKey = (r) => `${r.u}.${r.l}.${r.k}.${r.i}`;
  const tilesCorrect = (item, picked) => [item.answer, ...(item.alts || [])].some((a) => norm(a) === norm(picked.join(' ')));

  // ---------- IELTS ----------
  // Tabel konversi skor mentah (dari 40) ke band yang umum dipublikasikan. Perkiraan, bukan tabel resmi tiap tes.
  const L_TABLE = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 2], [0, 0]];
  const R_TABLE = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 2], [0, 0]];
  // shortcut: skor dari 5–22 soal diskalakan ke 40 soal, jadi kasar; upgrade = bank soal 40 butir per bagian.
  function bandFromRaw(correct, total, table) {
    const scaled = Math.round((correct / total) * 40);
    return table.find(([min]) => scaled >= min)[1];
  }
  // Aturan IELTS: rata-rata dibulatkan ke 0.5 terdekat (.25 naik ke .5, .75 naik ke angka bulat).
  const overallBand = (bands) => Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2;
  const textCorrect = (q, input) => q.a.some((a) => norm(a) === norm(input));
  const isCorrect = (q, ans) => (q.o ? ans === q.a : ans != null && textCorrect(q, ans));

  const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'consequently', 'as a result', 'on the other hand', 'for example', 'for instance', 'in conclusion', 'to sum up', 'although', 'whereas', 'while', 'firstly', 'secondly', 'finally', 'nevertheless', 'in contrast', 'similarly', 'overall', 'because', 'despite', 'instead', 'such as', 'thus', 'hence'];
  const STOP = new Set('the a an and or but of to in on at for with is are was were be been being it its this that these those as by from i you he she we they my your his her our their not no do does did have has had will would can could should may might must there here which who whom what when where why how so than then also very more most such into about over many much some any all can also just only other people'.split(' '));
  const COMMON_ERRORS = [
    [/\binformations\b/i, '"information" tidak bisa dijamakkan: pakai "information".'],
    [/\badvices\b/i, '"advice" tidak bisa dijamakkan: pakai "advice" atau "pieces of advice".'],
    [/\bknowledges\b/i, '"knowledge" tidak bisa dijamakkan.'],
    [/\bequipments\b/i, '"equipment" tidak bisa dijamakkan.'],
    [/\bresearchs\b/i, '"research" tidak dijamakkan dengan -s.'],
    [/\bchildrens\b/i, '"children" sudah jamak.'],
    [/\bpeoples\b/i, '"people" sudah jamak ("peoples" cuma untuk arti bangsa-bangsa).'],
    [/\bdiscuss(es|ed)? about\b/i, '"discuss" tidak pakai "about": "discuss the issue".'],
    [/\bmore (better|worse|easier|bigger|cheaper|faster|higher|lower)\b/i, 'Perbandingan dobel: "more better" → "better".'],
    [/\bmost (best|worst)\b/i, '"most best" → "best".'],
    [/\bin the other hand\b/i, 'Yang benar "on the other hand".'],
    [/\b(can|must|should) to\b/i, 'Setelah modal tidak pakai "to": "can go", bukan "can to go".'],
    [/\bmake(s)? (me|him|her|us|them|people|students) to\b/i, '"make someone do", tanpa "to".'],
    [/\bdid(?:n't| not) (?!need|proceed|succeed|exceed|feed|speed|shed|embed)\w+ed\b/i, "Setelah did/didn't, kata kerja kembali ke bentuk dasar."],
    [/\b(doesn't|does not) has\b/i, '"doesn\'t have", bukan "doesn\'t has".'],
    [/\balthough\b[^.!?]*,\s*but\b/i, '"Although" dan "but" jangan dipakai bersamaan dalam satu kalimat.'],
    [/\ba lot of (people|students|children) (is|was|has)\b/i, 'Subjek jamak → are/were/have.'],
  ];
  const countWords = (text) => (String(text).match(/[A-Za-z0-9'’-]+/g) || []).length;

  function analyzeWriting(text, minWords = 250) {
    const t = String(text).trim();
    const tokens = (t.toLowerCase().match(/[a-z'’-]+/g) || []);
    const n = countWords(t);
    const paragraphs = t.split(/\n\s*\n|\n(?=\s*\S)/).filter((p) => countWords(p) > 0).length;
    const sentences = t.split(/[.!?]+(?:\s|$)/).filter((s) => countWords(s) > 0).length;
    const avgSentence = sentences ? Math.round(n / sentences) : 0;
    const variety = tokens.length ? Math.round((new Set(tokens).size / tokens.length) * 100) : 0;
    const low = ' ' + tokens.join(' ') + ' ';
    const linkers = LINKERS.filter((l) => low.includes(' ' + l + ' '));
    const freq = {};
    for (const w of tokens) if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1;
    const limit = Math.max(4, Math.round(n / 60));
    const repeated = Object.entries(freq).filter(([, c]) => c >= limit).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const errors = COMMON_ERRORS.map(([re, msg]) => { const m = t.match(re); return m && { found: m[0], msg }; }).filter(Boolean);
    const tips = [];
    if (n < minWords) tips.push(`Baru ${n} kata, kurang dari ${minWords}. Di IELTS, esai di bawah batas kena potong nilai Task Response.`);
    if (paragraphs < 4) tips.push('Pakai 4–5 paragraf: pendahuluan, 2–3 paragraf isi, kesimpulan.');
    if (linkers.length < 4) tips.push('Variasikan kata penghubung (however, for example, as a result, in addition) supaya alurnya jelas.');
    if (!/\b(in conclusion|to sum up|to conclude|overall)\b/i.test(t)) tips.push('Tutup dengan kesimpulan yang jelas, misal diawali "In conclusion".');
    if (avgSentence > 30) tips.push(`Kalimatmu rata-rata ${avgSentence} kata, kepanjangan. Pecah biar nggak gampang salah grammar.`);
    if (avgSentence && avgSentence < 11) tips.push('Kalimatnya pendek-pendek. Gabungkan sebagian pakai which, although, because buat nunjukin variasi grammar.');
    for (const [w, c] of repeated) tips.push(`Kata "${w}" muncul ${c}×. Cari sinonim atau parafrase.`);
    return { words: n, paragraphs, sentences, avgSentence, variety, linkers, repeated, errors, tips };
  }

  // answers: [{part, q, text, secs}]
  function analyzeSpeaking(answers) {
    const per = answers.map((a) => countWords(a.text));
    const total = per.reduce((s, x) => s + x, 0);
    const timed = answers.filter((a) => a.secs >= 10);
    const tWords = timed.reduce((s, a) => s + countWords(a.text), 0);
    const tSecs = timed.reduce((s, a) => s + a.secs, 0);
    const wpm = tSecs ? Math.round(tWords / (tSecs / 60)) : null;
    const all = ' ' + answers.map((a) => a.text.toLowerCase()).join(' ') + ' ';
    const linkers = LINKERS.filter((l) => all.includes(' ' + l + ' '));
    const p1 = answers.map((a, i) => (a.part === 1 ? per[i] : null)).filter((x) => x != null);
    const p2 = answers.map((a, i) => (a.part === 2 ? per[i] : null)).filter((x) => x != null);
    const tips = [];
    if (p1.length && p1.reduce((s, x) => s + x, 0) / p1.length < 20) tips.push('Jawaban Part 1 terlalu pendek. Kasih jawaban + alasan + contoh (2–3 kalimat).');
    if (p2.length && p2[0] < 150) tips.push(`Part 2 baru ${p2[0]} kata. Idealnya ngomong hampir 2 menit penuh (sekitar 200–250 kata).`);
    if (wpm != null && wpm < 90) tips.push(`Tempo ${wpm} kata/menit, agak lambat. Latih supaya mengalir tanpa jeda panjang.`);
    if (linkers.length < 3) tips.push('Pakai penghubung (because, for example, on the other hand) supaya jawaban runtut.');
    return { words: total, per, wpm, linkers, tips };
  }

  // ---------- feedback AI (Gemini) ----------
  function feedbackPrompt(kind, task, text) {
    if (kind === 'writing') {
      return `You are an experienced, strict IELTS examiner. Assess this IELTS Academic Writing Task 2 response against the public IELTS band descriptors.
Return ONLY a JSON object of this shape:
{"bands":{"TR":0,"CC":0,"LR":0,"GRA":0},"summary":"","strengths":[""],"improve":[""],"fixes":[{"from":"","to":"","why":""}]}
Rules: bands are numbers from 0 to 9 in steps of 0.5; do not inflate scores; penalise responses under 250 words under TR. "summary", "strengths", "improve" and "why" must be written in Indonesian (clear, casual). "from" must quote the candidate's text exactly and "to" is the corrected English. Give at most 5 fixes, most important first.

TASK:
${task}

RESPONSE:
${text}`;
    }
    return `You are an experienced, strict IELTS examiner. Assess this IELTS Speaking test using the public band descriptors for Fluency and Coherence (FC), Lexical Resource (LR) and Grammatical Range and Accuracy (GRA).
The answers come from an automatic speech-to-text transcript: pronunciation cannot be judged, so leave it out, and do not penalise obvious recognition errors or missing punctuation.
Return ONLY a JSON object of this shape:
{"bands":{"FC":0,"LR":0,"GRA":0},"summary":"","strengths":[""],"improve":[""],"fixes":[{"from":"","to":"","why":""}]}
Rules: bands are numbers from 0 to 9 in steps of 0.5; do not inflate scores. "summary", "strengths", "improve" and "why" must be written in Indonesian (clear, casual). "from" must quote the candidate exactly and "to" is a better English version. Give at most 5 fixes.

TEST:
${text}`;
  }
  function parseFeedback(raw, keys) {
    const o = readJson(raw);
    if (!o || typeof o.bands !== 'object') return null;
    const bands = {};
    for (const k of keys) {
      const v = Number(o.bands[k]);
      if (!Number.isFinite(v)) return null;
      bands[k] = Math.min(9, Math.max(0, Math.round(v * 2) / 2));
    }
    // Model lokal kadang nulis nama kunci JSON jadi isi daftar ("improve [", "fixes [{"): buang.
    const junk = (s) => /[[\]{}]/.test(s) || /^(summary|strengths|improve|fixes|bands|from|to|why)\W*$/i.test(s);
    const list = (x) => (Array.isArray(x) ? x.map((s) => (typeof s === 'string' ? s.trim() : '')).filter((s) => s && !junk(s)) : []);
    const fixes = Array.isArray(o.fixes) ? o.fixes.filter((f) => f && f.from && f.to).slice(0, 5) : [];
    return { bands, overall: overallBand(Object.values(bands)), summary: String(o.summary || ''), strengths: list(o.strengths), improve: list(o.improve), fixes };
  }

  // ---------- ngobrol ----------
  const LEVELS = {
    beginner: 'A2 beginner: use very simple, common words and short sentences',
    intermediate: 'B1–B2 intermediate: use everyday vocabulary and natural sentences',
    advanced: 'C1 advanced: speak naturally, with idioms and richer vocabulary',
  };
  // withCorrection=false untuk AI lokal: koreksi dikerjakan panggilan terpisah (grammarMessages).
  // lean=true: cuma minta "reply" biar model lokal cepat; terjemahan & saran dibuat terpisah kalau diminta.
  function chatSystem(sc, level, { withCorrection = true, memory = '', lean = false } = {}) {
    const correction = withCorrection
      ? `- If the learner's last message has a grammar, vocabulary or word-order mistake, or mixes Indonesian words into English, set "correction" to {"better": a natural English version of what they meant, "note": a short explanation in Indonesian}. If the message is already correct and natural, or is mostly Indonesian (they are asking or chatting in Indonesian), leave "correction" out. Never correct capitalisation or punctuation: the text comes from speech recognition.\n`
      : '- Never correct the learner inside your reply; corrections are shown to them separately.\n';
    const extras = lean
      ? 'Reply only with JSON: {"reply": "..."}'
      : `- "translation": your reply translated into natural, casual Indonesian.
- "suggestions": two short example answers the learner could say next, in English, at their level.
- Set "end" to true only when the conversation has naturally finished.
Reply only with JSON.`;
    return `You are ${sc.role}. ${sc.setting}
You are talking with an Indonesian learner of English. Learner level: ${LEVELS[level] || LEVELS.intermediate}.
${memory ? `What you remember about them from earlier chats:\n${memory}\n` : ''}Rules:
- Stay in character and keep the conversation natural. Ask only one question at a time.
- Keep every reply short (1–3 sentences, under 40 words), because it will be read aloud.
${correction}${extras}`;
  }
  // Gemini Live: Nara dengerin dan ngomong langsung, jadi aturan JSON diganti aturan ngobrol lewat suara.
  function liveSystem(sc, level, memory = '') {
    return `You are ${sc.role}. ${sc.setting}
You are on a voice call with an Indonesian learner of English. Learner level: ${LEVELS[level] || LEVELS.intermediate}.
${memory ? `What you remember about them from earlier chats:\n${memory}\n` : ''}Rules:
- This is a live voice call: talk like a real person on the phone. Keep each turn short (1–3 sentences) and ask only one question at a time.
- Use the language your friend just used. If they speak Indonesian, or mix Indonesian and English, answer in casual Indonesian (pakai aku/kamu) and say the English words and example sentences in clear, natural English. If they speak English, answer in English.
- Don't correct their grammar out loud: corrections appear on their screen separately. Just keep chatting and use the correct form naturally in your reply.
- If you couldn't understand what they said, ask them to say it again.
- A message in parentheses is a note from the app, not something your friend said. Follow it.`;
  }
  // Audio Gemini Live: PCM 16-bit little-endian dalam base64.
  function pcmToB64(f32) {
    const i16 = Int16Array.from(f32, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 0x7fff));
    const b = new Uint8Array(i16.buffer);
    let s = '';
    for (let k = 0; k < b.length; k += 0x8000) s += String.fromCharCode(...b.subarray(k, k + 0x8000));
    return btoa(s);
  }
  function b64ToPcm(b64) {
    const s = atob(b64);
    const b = new Uint8Array(s.length);
    for (let k = 0; k < s.length; k++) b[k] = s.charCodeAt(k);
    return Float32Array.from(new Int16Array(b.buffer, 0, b.length >> 1), (x) => x / 0x8000);
  }
  // Kokoro nambahin hening ±0,3 dtk di depan dan ±0,5 dtk di belakang tiap kalimat, jadi kalau disambung kedengeran putus-putus.
  // Disisain 0,3 dtk biar jedanya wajar. WAV-nya float32 mono 24 kHz dengan header 44 byte; format lain dibiarin.
  function trimWav(buf, tail = 0.25) {
    if (buf.byteLength < 48 || new DataView(buf).getUint16(20, true) !== 3) return buf;
    const x = new Float32Array(buf, 44);
    const loud = (v) => Math.abs(v) > 0.01;
    const from = x.findIndex(loud);
    if (from < 0) return buf;
    const pcm = x.slice(Math.max(0, from - 1200), x.findLastIndex(loud) + Math.round(tail * 24000));
    const head = new DataView(buf.slice(0, 44));
    head.setUint32(4, 36 + pcm.byteLength, true);
    head.setUint32(40, pcm.byteLength, true);
    const out = new Uint8Array(44 + pcm.byteLength);
    out.set(new Uint8Array(head.buffer));
    out.set(new Uint8Array(pcm.buffer), 44);
    return out.buffer;
  }
  // Kalimat panjang → beberapa klausa, biar Kokoro bisa mulai muter potongan pertama selagi sisanya dibuat.
  function clauses(s) {
    if (s.length <= 45) return [s];
    const out = [];
    for (const w of s.split(/(?<=[,;:])\s+|\s+(?=(?:and|but|because|when|while|if|which)\b)/i)) {
      if (out.length && (out[out.length - 1].length < 25 || w.length < 15)) out[out.length - 1] += ` ${w}`; else out.push(w);
    }
    return out.map((w, i) => (i < out.length - 1 && !/[,;:]$/.test(w) ? `${w},` : w)); // koma: nadanya nggak turun kayak akhir kalimat
  }
  // Dibuat terpisah (saat diminta) untuk AI lokal: terjemahan balasan dan contoh jawaban.
  const translateMessages = (text) => [
    { role: 'system', content: 'Translate the English message into natural, casual Indonesian (like chatting with a friend, pakai aku/kamu). Reply with JSON only: {"id": "..."}' },
    { role: 'user', content: text },
  ];
  const suggestMessages = (partner, level) => [
    { role: 'system', content: `An Indonesian learner of English (level: ${LEVELS[level] || LEVELS.intermediate}) is chatting with a friend. Write two short, natural, casual things the learner could reply next, in English. Reply with JSON only: {"suggestions": ["...", "..."]}` },
    { role: 'user', content: partner },
  ];
  function parseField(raw, key) {
    const o = readJson(raw);
    const v = o && o[key];
    if (key === 'suggestions') return Array.isArray(v) ? v.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')).slice(0, 2) : null;
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  }
  // Keluaran model kadang diawali blok <think></think> (Qwen) atau dibungkus ``` — ambil objek JSON-nya saja.
  function readJson(raw) {
    const s = String(raw).replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```(?:json)?/g, '');
    const a = s.indexOf('{');
    const b = s.lastIndexOf('}');
    if (a < 0 || b < a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
  }
  // Balasan AI → {reply, translation, correction|null, suggestions[], end}. Koreksi yang sama persis dengan ucapan dibuang.
  function parseChat(raw, userText = '') {
    const o = readJson(raw);
    if (!o || typeof o.reply !== 'string' || !o.reply.trim()) return null;
    const c = o.correction;
    const better = c && typeof c.better === 'string' ? c.better.trim() : '';
    const correction = better && norm(better) !== norm(userText) ? { better, note: String(c.note || '').trim() } : null;
    const suggestions = Array.isArray(o.suggestions) ? o.suggestions.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')).slice(0, 3) : [];
    return { reply: o.reply.trim(), translation: String(o.translation || '').trim(), correction, suggestions, end: o.end === true };
  }
  // Mode terpandu: ucapan dianggap benar kalau ≥70% kata salah satu contoh kebilang.
  const GUIDED_PASS = 0.7;
  const bestMatch = (said, options) => Math.max(0, ...options.map((o) => speechMatch(said, o)));

  // ---------- AI lokal: cek grammar terpisah dari balasan (model kecil lebih akurat kalau tugasnya satu) ----------
  const GRAMMAR_SYSTEM = `You check one message from an Indonesian learner of English in a casual chat with a friend.
Decide whether it has a real grammar or vocabulary mistake, or contains Indonesian words.
Casual English is fine and is NOT a mistake: contractions, slang (lol, gonna, wanna, kinda, tbh, idk), a dropped subject at the very start ("gonna watch a movie", "sounds good"), short answers, and missing capital letters or punctuation (the text comes from speech recognition).
But a missing verb is a real mistake even in casual speech: "I happy", "the weather so hot" need am/is/are, and "I studying" needs am.
Check especially the mistakes Indonesian speakers often make:
- tense with time words: yesterday / last ... / ago → past tense; "since" or "for" + time → present perfect (have lived, have been); after did/didn't → base verb
- he/she/it or a singular noun + present verb needs -s; "am/is/are" + base verb is wrong; "very like" is wrong; do/does/did + can/will is wrong (Can you...?)
- there is + plural; double comparatives (more taller); a/an
- prepositions: in/on/at with dates and times, listen to, go there (not "go to there"), discuss (no "about")
- word pairs learners mix up: borrow/lend, say/tell; plural and uncountable nouns (homework, information, news); plural after two/three/many (two weeks)
- he/she/his/her must match the person: my sister → she, my brother → he
- questions need do/does/did or a helper verb before the subject: "where do you live?", not "where you live?"
- after when/if/before/after about the future, use the present, not will: "when I arrive"
- word choice: do homework (not make), turn on the light (not open), join the club (no "with"), let's go (no "we"), used to + verb, bored = how you feel / boring = what makes you feel it
If there is a mistake: ok=false, better = the whole message fixed with the smallest change that keeps the meaning and casual tone, note = one short casual sentence in Indonesian: quote the wrong words first, then the correct rule. Explain only real mistakes, never style changes like contractions.
If the message contains Indonesian words (a hint line lists them): ok=false, better = how a native speaker would casually say the whole thing in English, note = "Versi Inggrisnya gini."
If it is fine: ok=true, better="", note="".
Reply with JSON only.`;
  // Kata Indonesia yang hampir nggak mungkin berarti lain di kalimat Inggris. Dipakai buat ngasih petunjuk ke model kecil.
  const INDO = new Set('aku kamu gue gua lo lu lagi banget bgt nggak ngga gak enggak engga udah sudah belum yang sama kemarin kemaren besok nanti malam pagi siang sore mau pengen ingin itu ini temen teman makan minum nonton laper lapar capek cape senang seneng sedih kuliah kampus habis abis pantai rumah kerja tidur pergi juga karena soalnya gimana bagaimana kenapa siapa kapan dimana bisa harus buat untuk aja saja dong sih deh kok nih tuh banyak sedikit bagus jelek enak susah gampang lucu marah takut main sekarang tadi kayak seperti apa apakah cara bilang ngomong bicara tanya nanya jelasin jelaskan tolong beda bedanya arti artinya maksud maksudnya kalimat kata contoh contohnya inggris inggrisnya dalam pakai pake bukan tapi terus atau dengan kalau kalo bener benar betul boleh tau tahu ngerti paham gitu begitu kita kami mereka dia saya anda iya makasih kasih terima bahasa eh ga'.split(' '));
  const indoWords = (text) => [...new Set(norm(text).split(' ').filter((w) => INDO.has(w)))];
  // Teks dalam kutip (dua, atau satu yang bukan apostrof kayak I'm) = contoh kalimat Inggris.
  const QUOTED = /["“”][^"“”]*["“”]|(?<!\p{L})['‘].+?['’](?!\p{L})/gu;
  // Pesan yang sebagian besar bahasa Indonesia (nanya/ngobrol pakai bahasa Indonesia), bukan kalimat Inggris yang keselip satu-dua kata.
  function isIndo(text) {
    const w = norm(String(text).replace(QUOTED, ' ')).split(' ').filter(Boolean);
    return w.length > 0 && w.filter((x) => INDO.has(x)).length / w.length >= 0.4;
  }
  // Bahasa balasan Nara. Kalau diminta jawab bahasa Indonesia, cukup ada 2 kata Indonesia (penjelasan panjang banyak kata yang nggak ada di daftar).
  const replyLang = (reply, askedIndo) => ((askedIndo ? indoWords(String(reply).replace(QUOTED, ' ')).length >= 2 : isIndo(reply)) ? 'id' : 'en');
  // Petunjuk bahasa di pesan terakhir user: model kecil suka kebawa bahasa riwayat obrolan.
  const langHint = (say, indo = isIndo(say)) => (indo ? "\n(Reply in casual Indonesian. Put English words and sentences in single quotes.)" : "\n(Reply in English. Don't correct their sentence: corrections are shown separately.)");
  // Model kecil suka nulis *kata* ala markdown. Di jawaban bahasa Indonesia itu contoh Inggris → jadi kutip; selain itu bintangnya dibuang.
  const tidyReply = (reply, lang) => String(reply).replace(/\*+([^*\n]+?)\*+/g, lang === 'id' ? '"$1"' : '$1').replace(/\*/g, '');
  // Buat suara: balasan berbahasa Indonesia dibaca suara Indonesia, contoh Inggris dalam kutip tetap suara Inggris.
  function voiceParts(text, lang = isIndo(text) ? 'id' : 'en') {
    if (lang !== 'id') return [{ text, lang: 'en' }];
    const out = [];
    for (const s of String(text).split(new RegExp(`(${QUOTED.source})`, 'u')).map((x) => x.replace(/^[\s.,!?;:]+/, '').trim())) {
      if (!/[\p{L}\p{N}]/u.test(s)) continue;
      const p = /^["“”'‘]/.test(s) && !isIndo(s.slice(1, -1)) ? { text: s.slice(1, -1), lang: 'en' } : { text: s, lang: 'id' };
      const last = out[out.length - 1];
      if (last && last.lang === p.lang) last.text += ` ${p.text}`; else out.push(p); // digabung biar suaranya nggak putus-putus
    }
    return out;
  }
  const grammarUser = (say) => { const id = indoWords(say); return id.length ? `${say}\n[Indonesian words: ${id.join(', ')}]` : say; };
  // Contoh sengaja beda dari kalimat di eval/grammar-set.js dan eval/grammar-holdout.js supaya skor ujiannya jujur.
  const GRAMMAR_SHOTS = [
    ['I bought three book yesterday.', { ok: false, better: 'I bought three books yesterday.', note: "Lebih dari satu, jadi 'book' pakai -s: books." }],
    ['idk, maybe later', { ok: true, better: '', note: '' }],
    ['We watch that film two weeks ago.', { ok: false, better: 'We watched that film two weeks ago.', note: "'Two weeks ago' udah lewat, jadi pakai bentuk lampau: watched." }],
    ["I'm good in math.", { ok: false, better: "I'm good at math.", note: "Pasangannya 'good at', bukan 'good in'." }],
    ['nanti malam aku mau main game', { ok: false, better: "I'm gonna play games tonight.", note: 'Versi Inggrisnya gini.' }],
    ['He arrived at Monday.', { ok: false, better: 'He arrived on Monday.', note: "Hari pakai 'on': on Monday." }],
    ['She is work at a bank.', { ok: false, better: 'She works at a bank.', note: "'is work' salah: 'is' nggak dipakai bareng kata kerja biasa, jadi she works (atau she's working)." }],
    ['my room so messy right now', { ok: false, better: 'My room is so messy right now.', note: "'room so messy' kurang kata kerja: perlu 'is', jadi my room is so messy." }],
    ['my mom is a chef, he cooks really well', { ok: false, better: 'My mom is a chef, she cooks really well.', note: "'he' salah: mom itu perempuan, jadi pakai 'she'." }],
    ['how often you go to the gym', { ok: false, better: 'How often do you go to the gym?', note: "'how often you go' salah: pertanyaan butuh 'do' sebelum 'you': how often do you go?" }],
    ['been there, done that', { ok: true, better: '', note: '' }],
    ['Do you can come tomorrow?', { ok: false, better: 'Can you come tomorrow?', note: "'do you can' salah: 'can' udah kata bantu, jadi 'do' dibuang: Can you...?" }],
  ];
  const grammarMessages = (say) => [
    { role: 'system', content: GRAMMAR_SYSTEM },
    ...GRAMMAR_SHOTS.flatMap(([u, a]) => [{ role: 'user', content: grammarUser(u) }, { role: 'assistant', content: JSON.stringify(a) }]),
    { role: 'user', content: grammarUser(say) },
  ];
  // Model kecil kadang menulis "many homeworks" di koreksinya sendiri. Kata benda tak terhitung dibetulkan di sini.
  const UNCOUNTABLE = ['homework', 'information', 'advice', 'equipment', 'knowledge', 'research', 'furniture', 'luggage'];
  function polish(text) {
    let s = text;
    for (const w of UNCOUNTABLE) {
      s = s.replace(new RegExp(`\\b(many|several|a few|few)\\s+${w}s\\b`, 'gi'), (m, q) => `${/^[A-Z]/.test(q) ? 'A' : 'a'} lot of ${w}`)
        .replace(new RegExp(`\\b${w}s\\b`, 'gi'), w);
    }
    return s;
  }
  // → {ok:true} | {ok:false, better, note} | null kalau rusak. Koreksi yang sama dengan ucapan = benar.
  function parseGrammar(raw, say) {
    const o = readJson(raw);
    if (!o || typeof o.ok !== 'boolean') return null;
    const better = typeof o.better === 'string' ? polish(o.better.trim()) : '';
    if (o.ok || !better || norm(better) === norm(say)) return { ok: true };
    return { ok: false, better, note: String(o.note || '').trim() };
  }
  // Penilaian eval: kalimat benar harus dibiarkan; kalimat salah harus dibetulkan sesuai need/not.
  function gradeGrammar(item, res) {
    if (!res) return { pass: false };
    if (item.ok) return { pass: res.ok };
    if (res.ok) return { pass: false };
    const b = ` ${res.better.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"]/g, ' ').replace(/\s+/g, ' ')} `;
    const has = (s) => b.includes(s.toLowerCase());
    const needOk = (item.need || []).every((n) => (Array.isArray(n) ? n.some(has) : has(n)));
    const notOk = !(item.not || []).some(has);
    return { pass: needOk && notOk };
  }

  // ---------- teman ngobrol (Nara) + memori ----------
  const BUDDY = {
    id: 'buddy', title: 'Ngobrol sama Nara', desc: 'Teman ngobrol santai. Ngomong apa aja, dikoreksi pelan-pelan.',
    role: 'Nara, a fun and friendly 22-year-old who loves chatting in English with an Indonesian friend who is practising',
    setting: `Always speak as Nara, in the first person. You are NOT the learner: never use their name for yourself and never describe their life as yours.
Talk like a real friend, not a teacher: casual, warm and a bit playful. Use everyday spoken English with contractions. Your friend copies how you talk, so every sentence must be correct, complete and something a native speaker would really say. Simple words beat clever slang. Never sound formal or like a textbook.
React to what your friend actually said, share a little about yourself sometimes, and usually end with an easy follow-up question so the chat keeps going.
Answer in the language your friend uses. If they write in Indonesian, reply in casual Indonesian (pakai aku/kamu), still short and still as Nara. If they ask about English (how to say something, what a word means, grammar), answer with the English first, explain simply in Indonesian, and put every English word or sentence in single quotes. When they write in English, reply in English. If they seem stuck, help casually.
Examples when they ask in Indonesian:
Friend: bahasa inggrisnya ngantuk apa?
Nara: Ngantuk itu 'sleepy'. Misalnya 'I'm so sleepy right now.' Kamu lagi ngantuk ya?
Friend: gimana bilang aku udah kerja di sini dua tahun?
Nara: Bilangnya 'I've been working here for two years.' Pakai 'have been working' karena sampai sekarang kamu masih kerja di situ.
If they joke around or ask you to play a word game, play along like a friend would.`,
  };
  // memori = {facts: [...], weak: [{from,to,note}]}
  function memoryText(mem) {
    if (!mem) return '';
    const lines = [];
    if (mem.facts && mem.facts.length) lines.push(...mem.facts.map((f) => `- ${f}`));
    if (mem.weak && mem.weak.length) lines.push(`- Mistakes they often make (use these structures correctly in your own replies so they hear them, without lecturing): ${mem.weak.slice(-5).map((w) => `"${w.to}"`).join(', ')}`);
    return lines.join('\n');
  }
  function buddyOpener(mem) {
    const name = mem && mem.name;
    const pool = name
      ? [`Heyy ${name}! Good to see you again. What's up?`, `Yo ${name}! How's your day going?`, `Hey ${name}! Long time no see. What have you been up to?`]
      : ["Heyy! I'm Nara. What's your name?", "Hey there! I'm Nara, nice to meet you! What should I call you?"];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const MEMORY_SYSTEM = `Read this chat between Nara and a learner. List up to 3 short facts about the LEARNER that are worth remembering for future chats: lasting things like their name, studies, job, hobbies, plans and likes. Skip temporary things (how they feel today, what they are doing right now). Only use things the learner clearly said. Write each fact in English, under 12 words, starting with "Their" or "They".
Also give the learner's first name if they said it, otherwise "".
Reply with JSON only: {"name":"","facts":[""]}`;
  function parseMemory(raw) {
    const o = readJson(raw);
    if (!o) return null;
    const facts = Array.isArray(o.facts) ? o.facts.filter((f) => typeof f === 'string' && f.trim().length > 3).map((f) => f.trim()).slice(0, 3) : [];
    const name = typeof o.name === 'string' && /^[\p{L}' -]{2,30}$/u.test(o.name.trim()) ? o.name.trim() : '';
    return { name, facts };
  }
  // Gabung memori lama + baru: fakta kembar dibuang, maksimal 12 fakta dan 8 kesalahan terakhir.
  function mergeMemory(mem, add = {}, weak = []) {
    const m = { name: mem.name || '', facts: [...(mem.facts || [])], weak: [...(mem.weak || [])] };
    if (add.name) m.name = add.name;
    for (const f of add.facts || []) if (!m.facts.some((x) => norm(x) === norm(f))) m.facts.push(f);
    m.facts = m.facts.slice(-12);
    // Kalimat berbahasa Indonesia yang diterjemahkan bukan "kesalahan grammar", jadi nggak dicatat sebagai kelemahan.
    for (const w of weak) if (!indoWords(w.from).length && !m.weak.some((x) => norm(x.from) === norm(w.from))) m.weak.push(w);
    m.weak = m.weak.slice(-8);
    return m;
  }

  // ---------- pindah perangkat (progres dibungkus jadi link) ----------
  // Link bisa datang dari siapa saja dan isinya ikut digambar di halaman, jadi tiap field disaring. API key sengaja nggak ikut.
  function cleanProgress(o) {
    const num = (x) => (Number.isFinite(x) && x > 0 ? Math.min(1e7, Math.floor(x)) : 0);
    const isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));
    const arr = (x) => (Array.isArray(x) ? x : []);
    const str = (x) => (typeof x === 'string' ? x.slice(0, 300) : '');
    const nums = (x, okKey) => Object.fromEntries(Object.entries(x || {}).filter(([k]) => okKey(k)).map(([k, v]) => [k, num(v)]));
    const mem = o.memory || {};
    return {
      xp: num(o.xp), streak: num(o.streak), lastDay: isDay(o.lastDay) ? o.lastDay : null, freeze: Math.min(FREEZE_MAX, num(o.freeze)),
      daily: nums(o.daily, isDay),
      done: Object.fromEntries(Object.keys(o.done || {}).filter((k) => /^(\d+\.\d+|s\d+)$/.test(k) && o.done[k]).map((k) => [k, true])),
      mistakes: arr(o.mistakes).filter((k) => /^\d+\.\d+\.[sf]\.\d+$/.test(k)),
      ielts: arr(o.ielts).filter((e) => e && num(e.t)).map((e) => Object.fromEntries([['t', num(e.t)], ...['L', 'R', 'W', 'S'].filter((k) => Number.isFinite(e[k]) && e[k] >= 0 && e[k] <= 9).map((k) => [k, e[k]])])),
      quest: o.quest && isDay(o.quest.day) ? { day: o.quest.day, p: nums(o.quest.p, (k) => QUEST_POOL.some((q) => q.k === k)), paid: o.quest.paid === true } : null,
      goal: [10, 20, 30, 50].includes(o.goal) ? o.goal : 30,
      level: Object.hasOwn(LEVELS, o.level) ? o.level : 'intermediate',
      memory: { name: str(mem.name), facts: arr(mem.facts).map(str).filter(Boolean), weak: arr(mem.weak).map((w) => ({ from: str(w?.from), to: str(w?.to), note: str(w?.note) })).filter((w) => w.from && w.to) },
    };
  }
  // Digabung, bukan ditimpa, jadi aman diulang dan bolak-balik. Balik cuma field progres; setelan mesin AI dan key tetap punya perangkat ini.
  // shortcut: XP di hari yang sama diambil yang terbesar, bukan dijumlah; butuh catatan XP per perangkat kalau mau pas.
  function mergeProgress(st, inc) {
    const [a, b] = (inc.lastDay || '') > (st.lastDay || '') ? [inc, st] : [st, inc]; // a = yang terakhir belajar
    const gap = b.lastDay ? dayDiff(b.lastDay, a.lastDay) : Infinity;
    const daily = {};
    for (const d of Object.keys({ ...st.daily, ...inc.daily })) if (dayDiff(d, a.lastDay || d) <= 30) daily[d] = Math.max(st.daily[d] || 0, inc.daily[d] || 0);
    const xp = (s) => Object.keys(daily).reduce((n, d) => n + daily[d] - (s.daily[d] || 0), s.xp); // XP-nya ditambah hari yang cuma ada di perangkat satunya
    const isNew = !st.xp && !Object.keys(st.done).length;
    return {
      xp: Math.max(xp(st), xp(inc)), daily, lastDay: a.lastDay,
      streak: gap <= a.streak ? Math.max(a.streak, b.streak + gap) : a.streak, // streak nyambung kalau hari belajarnya bersebelahan
      freeze: Math.max(st.freeze || 0, inc.freeze),
      done: { ...inc.done, ...st.done },
      mistakes: [...new Set([...st.mistakes, ...inc.mistakes])],
      ielts: [...new Map([...inc.ielts, ...st.ielts].map((e) => [e.t, e])).values()].sort((x, y) => x.t - y.t).slice(-60),
      quest: inc.quest && (!st.quest || inc.quest.day > st.quest.day) ? inc.quest : st.quest,
      goal: isNew ? inc.goal : st.goal, level: isNew ? inc.level : st.level,
      memory: mergeMemory(inc.memory, st.memory, (st.memory || {}).weak),
    };
  }
  const pipe = (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer().then((b) => new Uint8Array(b));
  async function packProgress(st) {
    const bytes = await pipe(JSON.stringify(cleanProgress(st)), new CompressionStream('gzip')); // gzip punya checksum: link kepotong ketahuan
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function unpackProgress(link) {
    const code = /#pindah=([\w-]+)/.exec(link)[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(code), (c) => c.charCodeAt(0));
    return cleanProgress(JSON.parse(new TextDecoder().decode(await pipe(bytes, new DecompressionStream('gzip')))));
  }

  // ---------- statistik bicara (ala review GoPrep) ----------
  // turns: [{text, ms (lama ngomong), wait (jeda sebelum mulai ngomong)}]
  const FILLERS = /\b(u+m+|u+h+|e+r+m*|hmm+|you know|i mean|kind of like)\b/gi;
  function speechStats(turns) {
    const spoken = turns.filter((t) => t.text);
    const words = spoken.reduce((s, t) => s + countWords(t.text), 0);
    const timed = spoken.filter((t) => t.ms >= 800);
    const tw = timed.reduce((s, t) => s + countWords(t.text), 0);
    const tm = timed.reduce((s, t) => s + t.ms, 0);
    const fillers = spoken.reduce((s, t) => s + ((t.text.match(FILLERS) || []).length), 0);
    const slowStarts = spoken.filter((t) => t.wait > 4000).length;
    return { turns: spoken.length, words, avgWords: spoken.length ? Math.round(words / spoken.length) : 0, wpm: tm ? Math.round(tw / (tm / 60000)) : null, fillers, slowStarts };
  }
  function speechTips(s, silences = 0) {
    const tips = [];
    if (s.wpm != null && s.wpm < 90) tips.push(`Tempomu masih lambat (${s.wpm} kata/menit). Ngobrol santai biasanya 110–150. Latih kalimat yang sering dipakai sampai lancar di mulut.`);
    if (s.wpm != null && s.wpm > 190) tips.push(`Kamu ngomong cepat banget (${s.wpm} kata/menit). Pelanin dikit biar jelas.`);
    if (s.turns >= 2 && s.avgWords < 6) tips.push('Jawabanmu pendek-pendek. Tiap jawab, tambahin satu alasan atau contoh.');
    if (s.fillers >= 3) tips.push('Banyak kata pengisi (um, uh). Diam sebentar sambil mikir lebih enak didengar daripada "umm".');
    if (s.slowStarts + silences >= 2) tips.push('Kamu sering lama mulai ngomong. Pakai pembuka sambil mikir, misalnya "Well…", "Hmm, I think…", "That\'s a good question…".');
    if (!tips.length && s.turns) tips.push('Ngobrolnya udah ngalir. Pertahankan!');
    return tips;
  }

  return {
    BUDDY, memoryText, buddyOpener, MEMORY_SYSTEM, parseMemory, mergeMemory, speechStats, speechTips,
    liveSystem, pcmToB64, b64ToPcm, trimWav, clauses, GRAMMAR_SYSTEM, grammarMessages, parseGrammar, gradeGrammar, indoWords, isIndo, replyLang, langHint, tidyReply, voiceParts,
    LEVELS, chatSystem, translateMessages, suggestMessages, parseField, parseChat, GUIDED_PASS, bestMatch,
    shuffle, pick, esc, norm, words, speechMatch, dayStr, dayDiff, addXp, streakNow, questsFor, questProg, questBump, FREEZE_MAX,
    cleanProgress, mergeProgress, packProgress, unpackProgress,
    sentenceItem, fillItem, buildLesson, itemFromRef, refKey, tilesCorrect,
    L_TABLE, R_TABLE, bandFromRaw, overallBand, textCorrect, isCorrect, countWords,
    analyzeWriting, analyzeSpeaking, feedbackPrompt, parseFeedback,
  };
})();
if (typeof module !== 'undefined') module.exports = Core;
