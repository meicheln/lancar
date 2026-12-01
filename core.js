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
      st.streak = st.lastDay && dayDiff(st.lastDay, day) === 1 ? (st.streak || 0) + 1 : 1;
      st.lastDay = day;
    }
    return st;
  }
  const streakNow = (st, day) => (st.lastDay && dayDiff(st.lastDay, day) <= 1 ? st.streak || 0 : 0);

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
  // shortcut: skor dari 5–10 soal diskalakan ke 40 soal, jadi kasar; upgrade = bank soal 40 butir per mock.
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
    let o;
    try { o = JSON.parse(String(raw).replace(/^\s*```(?:json)?|```\s*$/g, '')); } catch { return null; }
    if (!o || typeof o.bands !== 'object') return null;
    const bands = {};
    for (const k of keys) {
      const v = Number(o.bands[k]);
      if (!Number.isFinite(v)) return null;
      bands[k] = Math.min(9, Math.max(0, Math.round(v * 2) / 2));
    }
    const list = (x) => (Array.isArray(x) ? x.filter((s) => typeof s === 'string' && s.trim()) : []);
    const fixes = Array.isArray(o.fixes) ? o.fixes.filter((f) => f && f.from && f.to).slice(0, 5) : [];
    return { bands, overall: overallBand(Object.values(bands)), summary: String(o.summary || ''), strengths: list(o.strengths), improve: list(o.improve), fixes };
  }

  // ---------- ngobrol ----------
  const LEVELS = {
    beginner: 'A2 beginner: use very simple, common words and short sentences',
    intermediate: 'B1–B2 intermediate: use everyday vocabulary and natural sentences',
    advanced: 'C1 advanced: speak naturally, with idioms and richer vocabulary',
  };
  function chatSystem(sc, level) {
    return `You are ${sc.role}. ${sc.setting}
You are talking with an Indonesian learner of English. Learner level: ${LEVELS[level] || LEVELS.intermediate}.
Rules:
- Stay in character and keep the conversation natural. Ask only one question at a time.
- Keep every reply short (1–3 sentences, under 40 words), because it will be read aloud.
- If the learner's last message has a grammar, vocabulary or word-order mistake, or is written in Indonesian, set "correction" to {"better": a natural English version of what they meant, "note": a short explanation in Indonesian}. If the message is already correct and natural, leave "correction" out. Never correct capitalisation or punctuation: the text comes from speech recognition.
- "translation": your reply translated into natural Indonesian.
- "suggestions": two short example answers the learner could say next, in English, at their level.
- Set "end" to true only when the conversation has naturally finished.
Reply only with JSON.`;
  }
  // Balasan AI → {reply, translation, correction|null, suggestions[], end}. Koreksi yang sama persis dengan ucapan dibuang.
  function parseChat(raw, userText = '') {
    let o;
    try { o = JSON.parse(String(raw).replace(/^\s*```(?:json)?|```\s*$/g, '')); } catch { return null; }
    if (!o || typeof o.reply !== 'string' || !o.reply.trim()) return null;
    const c = o.correction;
    const better = c && typeof c.better === 'string' ? c.better.trim() : '';
    const correction = better && norm(better) !== norm(userText) ? { better, note: String(c.note || '').trim() } : null;
    const suggestions = Array.isArray(o.suggestions) ? o.suggestions.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim()).slice(0, 3) : [];
    return { reply: o.reply.trim(), translation: String(o.translation || '').trim(), correction, suggestions, end: o.end === true };
  }
  // Mode terpandu: ucapan dianggap benar kalau ≥70% kata salah satu contoh kebilang.
  const GUIDED_PASS = 0.7;
  const bestMatch = (said, options) => Math.max(0, ...options.map((o) => speechMatch(said, o)));

  return {
    LEVELS, chatSystem, parseChat, GUIDED_PASS, bestMatch,
    shuffle, pick, esc, norm, words, speechMatch, dayStr, dayDiff, addXp, streakNow,
    sentenceItem, fillItem, buildLesson, itemFromRef, refKey, tilesCorrect,
    L_TABLE, R_TABLE, bandFromRaw, overallBand, textCorrect, isCorrect, countWords,
    analyzeWriting, analyzeSpeaking, feedbackPrompt, parseFeedback,
  };
})();
if (typeof module !== 'undefined') module.exports = Core;
