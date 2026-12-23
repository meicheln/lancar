// node check.js : cek konten + logika inti. Keluar dengan error kalau ada yang rusak.
const assert = require('assert');
const C = require('./core.js');
const { UNITS, STORIES, IELTS, TALK } = require('./content.js');

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const seeded = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bag = (ws) => ws.map(C.norm).sort().join('|');
const hasAll = (tiles, want) => { const left = tiles.map(C.norm); return want.every((w) => { const k = left.indexOf(C.norm(w)); if (k < 0) return false; left.splice(k, 1); return true; }); };

// ---------- konten pelajaran ----------
UNITS.forEach((u, ui) => u.lessons.forEach((l, li) => {
  const at = `unit ${ui + 1} pelajaran ${li + 1}`;
  ok(l.s.length >= 4 && l.v.length >= 4 && l.f.length >= 1, `${at}: konten kurang`);
  ok(new Set(l.s.map((s) => s[1])).size === l.s.length && new Set(l.s.map((s) => s[0])).size === l.s.length, `${at}: kalimat kembar`);
  ok(new Set(l.v.map((v) => v[1])).size === l.v.length, `${at}: arti kosakata kembar (soal cocokkan jadi ambigu)`);
  l.f.forEach(([q, o, a, why]) => {
    ok(q.includes('___') && why, `${at}: soal isian tanpa ___ atau penjelasan: ${q}`);
    ok(a >= 0 && a < o.length && new Set(o).size === o.length, `${at}: pilihan isian rusak: ${q}`);
  });
  l.s.forEach(([en, , alts = []]) => alts.forEach((alt) => ok(bag(C.words(alt)) === bag(C.words(en)), `${at}: urutan alternatif pakai kata lain: ${alt}`)));
  for (let seed = 1; seed <= 6; seed++) {
    C.buildLesson(l, { speech: true, rnd: seeded(seed), ref: { u: ui, l: li } }).forEach((it) => {
      if (it.type === 'choice') ok(it.options.includes(it.answer) && new Set(it.options).size === it.options.length, `${at}: pilihan ganda rusak`);
      if (it.type === 'tiles') {
        ok(hasAll(it.tiles, C.words(it.answer)), `${at}: kartu kata kurang untuk: ${it.answer}`);
        ok(C.tilesCorrect(it, C.words(it.answer)), `${at}: jawaban benar ditolak: ${it.answer}`);
      }
      if (it.type === 'match') ok(it.pairs.length >= 4, `${at}: soal cocokkan kurang`);
      if (it.ref) ok(C.itemFromRef(UNITS, it.ref), `${at}: ref ulangan rusak`);
    });
  }
}));
// ---------- cerita ----------
ok(new Set(STORIES.map((x) => x.after)).size === STORIES.length && STORIES.every((x) => UNITS[x.after - 1]), 'cerita harus nempel ke unit yang ada, satu per unit');
STORIES.forEach((x) => {
  const qs = x.parts.filter((p) => p.q), lines = x.parts.filter((p) => !p.q);
  ok(qs.length >= 3 && !x.parts[0].q, `cerita ${x.title}: soal kurang, atau dibuka pakai soal`);
  lines.forEach(([who, en, id]) => ok((who === 'N' || x.cast[who]) && en && id && !C.isIndo(en), `cerita ${x.title}: kalimat rusak: ${en}`));
  qs.forEach((p) => ok(p.o.length === 3 && new Set(p.o).size === 3 && p.why, `cerita ${x.title}: soal rusak: ${p.q}`));
});
ok(C.tilesCorrect({ answer: 'I visited my grandmother yesterday.', alts: ['Yesterday I visited my grandmother'] }, ['yesterday', 'I', 'visited', 'my', 'grandmother']), 'urutan alternatif diterima');
ok(!C.tilesCorrect({ answer: 'She drinks tea before class.' }, ['She', 'drinks', 'tea']), 'jawaban sepotong ditolak');

// ---------- bank IELTS ----------
const sets = [...IELTS.listening, ...IELTS.reading];
sets.forEach((s) => s.qs.forEach((q) => {
  ok(q.why, `soal IELTS tanpa pembahasan: ${q.q}`);
  if (q.o) ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `kunci pilihan rusak: ${q.q}`);
  else ok(Array.isArray(q.a) && q.a.length && C.textCorrect(q, ` ${q.a[0].toUpperCase()} `), `isian rusak: ${q.q}`);
}));
IELTS.listening.forEach((s) => ok(s.lines.length && s.lines.every(([w, t]) => (w === 'M' || w === 'W') && t), `rekaman rusak: ${s.title}`));
[1, 2, 3, 4].forEach((p) => ok(IELTS.listening.filter((s) => s.part === p).length >= 2, `Listening Part ${p} kurang dari 2 rekaman`));
ok(IELTS.listening.every((s) => [1, 2, 3, 4].includes(s.part)) && IELTS.reading.length >= 2, 'bank mock kurang (Part 1–4 + 2 bacaan)');
// Jawaban isian harus kedengeran di rekaman / ada di bacaan, biar nggak ada kunci yang salah ketik.
const said = (s) => ` ${C.norm(s.lines ? s.lines.map((l) => l[1]).join(' ') : s.text.join(' '))} `;
sets.forEach((s) => s.qs.filter((q) => !q.o).forEach((q) => ok(q.a.some((a) => said(s).includes(` ${C.norm(a)} `)), `kunci isian nggak ada di teks: ${q.q}`)));
ok(C.textCorrect({ a: ['7', 'seven', '7.00', '7:00'] }, '7:00') && C.textCorrect({ a: ['30', 'thirty'] }, '$30'), 'variasi isian diterima');
ok(C.isCorrect({ o: ['a', 'b'], a: 1 }, 1) && !C.isCorrect({ o: ['a', 'b'], a: 1 }, null) && !C.isCorrect({ a: ['x'] }, null), 'jawaban kosong salah');

// ---------- XP & streak ----------
const st = {};
C.addXp(st, 10, '2026-12-01'); ok(st.streak === 1 && st.xp === 10, 'streak hari pertama');
C.addXp(st, 5, '2026-12-01'); ok(st.streak === 1 && st.daily['2026-12-01'] === 15, 'xp di hari yang sama');
C.addXp(st, 5, '2026-12-02'); ok(st.streak === 2, 'streak lanjut');
ok(C.streakNow(st, '2026-12-03') === 2 && C.streakNow(st, '2026-12-04') === 0, 'streak putus setelah bolong sehari');
C.addXp(st, 5, '2026-12-05'); ok(st.streak === 1, 'streak mulai ulang');
C.addXp(st, 1, '2027-01-02'); ok(!st.daily['2026-12-01'], 'catatan harian lama dipangkas');
const y = {}; C.addXp(y, 1, '2026-12-31'); C.addXp(y, 1, '2027-01-01'); ok(y.streak === 2, 'streak lintas tahun');

// ---------- penjaga streak & misi harian ----------
const fz = { freeze: 1 }; C.addXp(fz, 5, '2026-12-01'); C.addXp(fz, 5, '2026-12-02');
ok(C.streakNow(fz, '2026-12-04') === 2 && C.streakNow(fz, '2026-12-05') === 0, 'penjaga streak nutup sehari bolong, nggak dua');
C.addXp(fz, 5, '2026-12-04'); ok(fz.streak === 3 && fz.freeze === 0 && fz.frozeUsed === 1, 'penjaga kepakai, streak lanjut');
C.addXp(fz, 5, '2026-12-06'); ok(fz.streak === 1, 'bolong tanpa penjaga: streak mulai ulang');
const f2 = { freeze: 2, streak: 5, lastDay: '2026-12-01' }; C.addXp(f2, 5, '2026-12-04'); ok(f2.streak === 6 && f2.freeze === 0, 'dua hari bolong makan dua penjaga');
const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
days.forEach((d) => {
  const qs = C.questsFor(d, 30);
  ok(qs.length === 3 && qs[0].k === 'xp' && qs[0].need === 30 && new Set(qs.map((q) => q.k)).size === 3, `misi ${d} harus 3 & beda`);
  ok(JSON.stringify(qs) === JSON.stringify(C.questsFor(d, 30)), 'misi sama sepanjang hari');
});
ok(new Set(days.map((d) => C.questsFor(d, 30).map((q) => q.k).join())).size > 1, 'misi ganti-ganti tiap hari');
const qd = '2026-12-01', qs1 = C.questsFor(qd, 20), qst = { goal: 20 };
let paid = 0;
qs1.slice(1).forEach((q) => { for (let i = 0; i < q.need; i++) paid += C.questBump(qst, qd, q.k, q.k === 'combo' ? i + 1 : 1); });
ok(paid === 0 && qst.freeze === undefined, 'misi belum beres sebelum XP cukup');
C.addXp(qst, 20, qd); paid += C.questBump(qst, qd);
ok(paid === 1 && qst.freeze === 1, 'misi beres semua: dapat 1 penjaga streak');
ok(!C.questBump(qst, qd, 'lesson') && qst.freeze === 1, 'hadiah misi cuma sekali sehari');
ok(C.questProg(qst, '2026-12-02', qs1[1]) === 0, 'kemajuan misi mulai dari nol besok');
const cb = { goal: 30 }; C.questBump(cb, qd, 'combo', 5); C.questBump(cb, qd, 'combo', 2); ok(cb.quest.p.combo === 5, 'combo dihitung yang paling panjang');
const mx = { goal: 1, freeze: C.FREEZE_MAX }; C.addXp(mx, 1, qd);
C.questsFor(qd, 1).slice(1).forEach((q) => C.questBump(mx, qd, q.k, q.need)); ok(mx.freeze === C.FREEZE_MAX, 'penjaga streak maksimal 2');

// ---------- band ----------
ok(C.bandFromRaw(10, 10, C.L_TABLE) === 9 && C.bandFromRaw(0, 10, C.L_TABLE) === 0, 'band ujung');
ok(C.bandFromRaw(30, 40, C.L_TABLE) === 7 && C.bandFromRaw(23, 40, C.L_TABLE) === 6 && C.bandFromRaw(33, 40, C.R_TABLE) === 7.5, 'band sesuai tabel');
ok(C.overallBand([6.5, 6.5, 5, 7]) === 6.5, 'overall 6.25 naik ke 6.5');
ok(C.overallBand([6.5, 6.5, 6.5, 7.5]) === 7, 'overall 6.75 naik ke 7');
ok(C.overallBand([6, 6, 6, 6.5]) === 6, 'overall 6.125 turun ke 6');

// ---------- suara ----------
ok(C.speechMatch("I'm fine thank you", 'I am fine, thank you.') === 1, 'kontraksi disamakan');
ok(C.speechMatch('i wake up at 5 every morning', 'I wake up at five every morning.') === 1, 'angka disamakan');
ok(C.speechMatch('hello', 'Hello, my name is Rina.') < 0.8, 'jawaban sepotong ditolak');

// ---------- analisis writing / speaking ----------
const a = C.analyzeWriting('Some people discuss about informations.\n\nIn conclusion, it is good.');
ok(a.errors.length === 2 && a.paragraphs === 2 && a.tips.some((t) => t.includes('kurang dari 250')), 'analisis esai');
ok(!C.analyzeWriting("They didn't need help. Although it rained, we went.").errors.length, 'kalimat benar nggak ditandai salah');
const sp = C.analyzeSpeaking([{ part: 1, q: 'q', text: 'Yes I do.', secs: 3 }, { part: 2, q: 'c', text: 'word '.repeat(100), secs: 60 }]);
ok(sp.words === 103 && sp.wpm === 100 && sp.tips.length >= 2, 'analisis speaking');

// ---------- parser feedback AI ----------
const fb = C.parseFeedback('```json\n{"bands":{"TR":6.3,"CC":6,"LR":7,"GRA":"5.5"},"summary":"ok","strengths":["a"],"improve":[],"fixes":[{"from":"x","to":"y"},{"from":"","to":"z"}]}\n```', ['TR', 'CC', 'LR', 'GRA']);
ok(fb && fb.bands.TR === 6.5 && fb.bands.GRA === 5.5 && fb.overall === 6.5 && fb.fixes.length === 1, 'parse feedback');
const fbJunk = C.parseFeedback('{"bands":{"TR":6},"strengths":["Ide jelas","improve [","fixes [{"," "],"improve":["Kurang contoh","fixes:"]}', ['TR']);
ok(fbJunk.strengths.join('|') === 'Ide jelas' && fbJunk.improve.join('|') === 'Kurang contoh', 'item sampah di feedback dibuang');
ok(C.parseFeedback('bukan json', ['TR']) === null && C.parseFeedback('{"bands":{}}', ['TR']) === null, 'feedback rusak ditolak');
ok(C.feedbackPrompt('writing', 'T', 'E').includes('"TR"') && C.feedbackPrompt('speaking', '', 'E').includes('"FC"'), 'prompt sesuai jenis');

// ---------- ngobrol ----------
ok(new Set(TALK.map((s) => s.id)).size === TALK.length, 'id skenario kembar');
TALK.forEach((sc) => {
  ok(sc.title && sc.desc && sc.role && sc.setting && sc.opener, `skenario ${sc.id} kurang lengkap`);
  ok(C.chatSystem(sc, 'beginner').includes(sc.role) && C.chatSystem(sc, 'beginner').includes('A2'), `prompt ${sc.id}`);
  (sc.script || []).forEach((turn, i) => {
    ok(turn.task && turn.reply && turn.say.length >= 2, `skenario ${sc.id} giliran ${i + 1} kurang lengkap`);
    turn.say.forEach((s) => ok(C.bestMatch(s, turn.say) >= C.GUIDED_PASS, `contoh nggak lolos sendiri: ${s}`));
    // contoh dari giliran lain di skenario yang sama tidak boleh ikut lolos
    sc.script.forEach((other, j) => { if (j !== i) ok(C.bestMatch(other.say[0], turn.say) < C.GUIDED_PASS, `${sc.id}: "${other.say[0]}" ikut lolos di giliran ${i + 1}`); });
  });
});
const turnOf = (id, i) => TALK.find((s) => s.id === id).script[i].say;
ok(C.bestMatch("I'm looking for the train station", turnOf('directions', 0)) >= C.GUIDED_PASS, 'variasi wajar diterima');
ok(C.bestMatch('can I pay by credit card', turnOf('cafe', 3)) >= C.GUIDED_PASS, 'tambahan kata diterima');
ok(C.bestMatch('hello', turnOf('cafe', 0)) < C.GUIDED_PASS && C.bestMatch('', turnOf('cafe', 0)) === 0, 'jawaban ngawur ditolak');
const chat = C.parseChat('{"reply":"Nice! What do you study?","translation":"Keren! Kamu belajar apa?","correction":{"better":"I am a student.","note":"Pakai am."},"suggestions":["I study biology."," ",3],"end":false}', 'I is a student');
ok(chat && chat.correction.better === 'I am a student.' && chat.suggestions.length === 1 && chat.end === false, 'parse balasan chat');
ok(C.parseChat('{"reply":"Good.","translation":"Bagus.","correction":{"better":"I am a student.","note":""},"suggestions":[]}', 'i am a student').correction === null, 'koreksi yang sama dengan ucapan dibuang');
ok(C.parseChat('{"reply":"","translation":""}') === null && C.parseChat('halo') === null, 'balasan chat rusak ditolak');
ok(C.parseChat('{"reply":"Hi","translation":"Hai","suggestions":["\\"It was a sad film\\""]}').suggestions[0] === 'It was a sad film', 'kutip di saran dibuang');

// ---------- AI lokal: koreksi grammar, teman ngobrol, memori, statistik bicara ----------
ok(C.isIndo('apa bedanya make sama do') && C.isIndo('bahasa inggrisnya "tired" itu apa') && !C.isIndo("I'm so capek today") && !C.isIndo('Dan is my friend') && !C.isIndo('I went to pantai with temen temen yesterday'), 'deteksi pesan bahasa Indonesia');
{ const v = C.voiceParts(`Bahasa Inggrisnya "I'm tired". Kalau capek banget, bilang "I'm exhausted" atau "capek" aja.`);
  ok(v.map((x) => x.lang).join() === 'id,en,id,en,id' && v[1].text === "I'm tired" && v[4].text.includes('"capek"') && C.voiceParts('Haha, cool! What did you eat?').length === 1, 'suara dipecah per bahasa'); }
{ const v = C.voiceParts("Jambu itu 'guava' lho! Misalnya 'I'm eating a guava.' Kamu suka?", 'id');
  ok(v.map((x) => x.lang).join() === 'id,en,id,en,id' && v[3].text === "I'm eating a guava.", 'kutip satu juga dipecah'); }
{ const s = C.liveSystem(C.BUDDY, 'beginner', '- Their name is Budi');
  ok(s.includes('Nara') && s.includes('A2 beginner') && s.includes('Budi') && !s.includes('JSON'), 'prompt Gemini Live tanpa JSON'); }
{ const x = new Float32Array([0, 0.5, -0.5, 1, -1, 0.25]);
  const y = C.b64ToPcm(C.pcmToB64(x));
  ok(y.length === x.length && y.every((v, i) => Math.abs(v - x[i]) < 1e-3), 'PCM 16-bit bolak-balik base64'); }
ok(C.indoWords('aku lagi laper banget').length === 4 && C.indoWords('I usually go to bed around midnight.').length === 0 && C.indoWords("I'm so capek today").includes('capek'), 'deteksi kata Indonesia');
const gm = C.grammarMessages('besok aku mau ke pantai');
ok(gm[0].role === 'system' && gm[gm.length - 1].content.includes('[Indonesian words:') && gm.length % 2 === 0, 'pesan koreksi grammar');
ok(C.grammarMessages('She go home.').slice(-1)[0].content === 'She go home.', 'tanpa petunjuk kalau nggak ada kata Indonesia');
const SETS = [...require('./eval/grammar-set.js'), ...require('./eval/grammar-holdout.js')];
const shots = gm.slice(1, -1).filter((m) => m.role === 'user').map((m) => C.norm(m.content.split('\n')[0]));
ok(!SETS.some((it) => shots.includes(C.norm(it.say))), 'contoh di prompt nggak boleh sama dengan soal ujian');
ok(C.parseGrammar('{"ok":false,"better":"She goes home.","note":"pakai -s"}', 'She go home.').better === 'She goes home.', 'parse koreksi');
ok(C.parseGrammar('{"ok":false,"better":"she go home","note":""}', 'She go home.').ok === true, 'koreksi yang sama dianggap benar');
ok(C.parseGrammar('nope', 'x') === null, 'koreksi rusak ditolak');
ok(C.parseChat('<think>\n\n</think>\n\n{"reply":"Hey!","translation":"Hai!","suggestions":[]}').reply === 'Hey!' && C.parseGrammar('```json\n{"ok":true,"better":"","note":""}\n```', 'hi').ok === true, 'blok <think> dan ``` dibuang');
ok(C.gradeGrammar({ say: 'She go.', need: ['goes'] }, { ok: false, better: 'She goes.' }).pass && !C.gradeGrammar({ say: 'She go.', need: ['goes'] }, { ok: true }).pass, 'penilaian ujian');
ok(C.gradeGrammar({ say: 'fine', ok: true }, { ok: true }).pass && !C.gradeGrammar({ say: 'fine', ok: true }, { ok: false, better: 'Fine!' }).pass, 'kalimat benar harus dibiarkan');
ok(C.chatSystem(C.BUDDY, 'beginner', { withCorrection: false }).includes('Never correct') && !C.chatSystem(C.BUDDY, 'beginner', { withCorrection: false }).includes('"correction"'), 'prompt AI lokal tanpa koreksi');
ok(C.chatSystem(C.BUDDY, 'advanced', { memory: '- Their name is Meichel' }).includes('Meichel'), 'memori masuk prompt');
ok(C.buddyOpener({ name: 'Rina' }).includes('Rina') && !C.buddyOpener({}).includes('undefined'), 'sapaan Nara');
const mem = C.mergeMemory({ name: '', facts: ['They study biomedical engineering'], weak: [] }, { name: 'Rina', facts: ['they study biomedical engineering', 'They play futsal'] }, [{ from: 'I go yesterday', to: 'I went yesterday', note: '' }]);
ok(mem.name === 'Rina' && mem.facts.length === 2 && mem.weak.length === 1, 'gabung memori tanpa kembar');
ok(C.mergeMemory({}, {}, [{ from: 'aku capek banget', to: "I'm so tired", note: 'Versi Inggrisnya gini.' }]).weak.length === 0, 'terjemahan bukan kelemahan');
ok(C.memoryText(mem).includes('They play futsal') && C.memoryText(mem).includes('I went yesterday') && C.memoryText({}) === '', 'teks memori');
ok(C.parseMemory('{"name":"Rina","facts":["They like cats","","x"]}').facts.length === 1 && C.parseMemory('{"name":"<script>","facts":[]}').name === '', 'parse memori');
const ss = C.speechStats([{ text: 'um I think it is good', ms: 3000, wait: 5000 }, { text: 'yes', ms: 600, wait: 200 }, { text: '', ms: 0, wait: 9000 }]);
ok(ss.turns === 2 && ss.fillers === 1 && ss.slowStarts === 1 && ss.wpm === 120, 'statistik bicara');
ok(C.speechTips({ turns: 3, wpm: 70, avgWords: 3, fillers: 4, slowStarts: 2 }).length === 4 && C.speechTips({ turns: 3, wpm: 130, avgWords: 9, fillers: 0, slowStarts: 0 })[0].includes('ngalir'), 'saran cara ngomong');

ok(C.parseGrammar('{"ok":false,"better":"My lecturer gave us many homeworks.","note":""}', 'my lecturer give us many homework').better === 'My lecturer gave us a lot of homework.', 'homeworks dibetulkan');
ok(C.parseGrammar('{"ok":false,"better":"The informations is useful.","note":""}', 'x').better === 'The information is useful.', 'informations dibetulkan');
ok(C.parseGrammar('{"ok":false,"better":"I did my homework.","note":""}', 'i do my homework').better === 'I did my homework.', 'kata yang sudah benar nggak diubah');

// ---------- AI lokal ramping: terjemahan & saran dibuat terpisah ----------
const lean = C.chatSystem(C.BUDDY, 'intermediate', { withCorrection: false, lean: true });
ok(lean.includes('{"reply"') && !lean.includes('"translation"') && !lean.includes('"suggestions"'), 'prompt ramping cuma minta balasan');
ok(C.parseChat('{"reply":"Nice!"}').reply === 'Nice!' && C.parseChat('{"reply":"Nice!"}').suggestions.length === 0, 'balasan ramping kebaca');
ok(C.parseField('{"id":"Keren!"}', 'id') === 'Keren!' && C.parseField('{"id":""}', 'id') === null && C.parseField('rusak', 'id') === null, 'parse terjemahan');
ok(C.parseField('{"suggestions":["\\"Yeah!\\"","Not really.","Maybe."]}', 'suggestions').join('|') === 'Yeah!|Not really.', 'parse saran: buang kutip, maksimal 2');
ok(C.translateMessages('Hi').length === 2 && C.suggestMessages('How are you?', 'beginner')[0].content.includes('A2'), 'pesan terjemahan & saran');

// ---------- potong hening di ujung suara Kokoro ----------
const wavOf = (pcm, fmt = 3) => { const b = new ArrayBuffer(44 + pcm.length * 4); const v = new DataView(b); v.setUint16(20, fmt, true); v.setUint32(40, pcm.length * 4, true); new Float32Array(b, 44).set(pcm); return b; };
const quiet = (n) => Array(n).fill(0.001);
const cut = C.trimWav(wavOf([...quiet(7200), ...Array(2400).fill(0.5), ...quiet(12000)]));
const cutPcm = new Float32Array(cut, 44);
ok(cutPcm.length === 1200 + 2400 + 5999 && cutPcm.filter((v) => v === 0.5).length === 2400, 'hening dipotong, suaranya utuh');
ok(new DataView(cut).getUint32(40, true) === cutPcm.length * 4 && new DataView(cut).getUint32(4, true) === cut.byteLength - 8, 'header WAV ikut disesuaiin');
for (const same of [wavOf(quiet(500)), wavOf([0.5, 0.5], 1), new ArrayBuffer(10)]) ok(C.trimWav(same) === same, 'WAV hening, format lain, atau rusak dibiarin');

ok(C.clauses('Sure! That sounds fun.').length === 1, 'kalimat pendek nggak dipecah');
ok(C.clauses('Last weekend I went hiking with my friends and totally forgot my phone.').join('|') === 'Last weekend I went hiking with my friends,|and totally forgot my phone.', 'dipecah di kata sambung');
ok(C.clauses("You might mean 'I have gone' if you're talking about a specific past trip, but 'gone' often implies they aren't back yet.").length === 3, 'dipecah di koma & kata sambung');
ok(C.clauses('Yesterday I walked to the old market with my mom and dad.').length === 1, 'ujung pendek nggak dipisah');

// ---------- PWA: file yang disimpan buat offline & ikon manifest harus ada, kalau nggak sw.js gagal dipasang ----------
const fs = require('fs');
const shell = JSON.parse(fs.readFileSync('sw.js', 'utf8').match(/const SHELL = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
shell.filter((f) => f !== './').forEach((f) => ok(fs.existsSync(f), `sw.js nyimpen file yang nggak ada: ${f}`));
const mf = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
ok(mf.icons.some((i) => i.sizes === '192x192') && mf.icons.some((i) => i.sizes === '512x512') && mf.icons.every((i) => fs.existsSync(i.src)), 'ikon manifest kurang/hilang');

// ---------- pindah perangkat ----------
const laptop = { xp: 320, streak: 5, lastDay: '2026-12-20', freeze: 1, daily: { '2026-12-19': 25, '2026-12-20': 30 }, done: { '0.0': true, '0.1': true, s1: true }, mistakes: ['0.0.s.1'], goal: 50, level: 'beginner',
  ielts: [{ t: 1000, L: 6.5 }], quest: { day: '2026-12-20', p: { lesson: 2 }, paid: true }, memory: { name: 'Mei', facts: ['Studies biomedical engineering'], weak: [{ from: 'I go yesterday', to: 'I went yesterday', note: 'past' }] }, key: 'AIza-rahasia', engine: 'ollama' };
const hp = () => ({ xp: 0, streak: 0, lastDay: null, daily: {}, done: {}, mistakes: [], goal: 30, level: 'intermediate', ielts: [], memory: { name: '', facts: [], weak: [] }, key: 'AIza-hp', engine: 'gemini' });
const same = (a, b, msg) => { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), msg); n++; };
const merge = (a, b) => ({ ...a, ...C.mergeProgress(a, C.cleanProgress(b)) });
const first = merge(hp(), laptop);
same({ ...first, key: '', engine: '' }, { ...laptop, key: '', engine: '' }, 'HP baru dapat semua progres laptop');
ok(first.key === 'AIza-hp' && first.engine === 'gemini', 'key & mesin AI tetap punya perangkat ini');
same(merge(first, laptop), first, 'link yang sama dibuka dua kali: hasilnya sama');
const hp2 = { ...first, daily: { ...first.daily } }; C.addXp(hp2, 15, '2026-12-21');
const lap2 = { ...laptop, daily: { ...laptop.daily } }; C.addXp(lap2, 10, '2026-12-22');
for (const m of [merge(hp2, lap2), merge(lap2, hp2)]) ok(m.xp === 345 && m.streak === 7 && m.lastDay === '2026-12-22', 'belajar gantian di dua perangkat: XP dan streak nyambung');
ok(merge({ ...hp(), xp: 5, streak: 1, lastDay: '2026-12-21', daily: { '2026-12-21': 5 }, done: { '3.0': true } }, laptop).streak === 6, 'HP baru dipakai sehari, streak laptop nyambung');
ok(merge({ ...hp(), xp: 5, streak: 1, lastDay: '2026-12-23', daily: { '2026-12-23': 5 }, done: {} }, laptop).streak === 1, 'streak yang udah putus nggak hidup lagi');
ok(merge({ ...hp(), xp: 5, goal: 20, done: { '3.0': true } }, laptop).goal === 20 && Object.keys(merge({ ...hp(), xp: 5, done: { '3.0': true } }, laptop).done).length === 4, 'setelan lama dipertahankan, pelajaran digabung');
const evil = '<img src=x onerror=alert(1)>';
const dirty = JSON.stringify(C.cleanProgress({ xp: evil, goal: evil, level: 'constructor', streak: -5, lastDay: evil, daily: { [evil]: 1, '2026-12-01': evil }, done: { [evil]: true }, mistakes: [evil, 5], ielts: [{ t: 1, L: evil, R: null }, null], quest: { day: '2026-12-01', p: { [evil]: 1, lesson: evil }, paid: evil }, freeze: 99, memory: 'x', key: evil }));
ok(!dirty.includes('<') && dirty.includes('"freeze":2') && dirty.includes('"level":"intermediate"') && dirty.includes('"ielts":[{"t":1}]'), 'isi link jahat disaring');

(async () => {
  const code = await C.packProgress(laptop);
  const link = `https://contoh.id/lancar/#pindah=${code}`;
  same(await C.unpackProgress(`Lanjut di HP: ${link} ya`), C.cleanProgress(laptop), 'bungkus lalu buka: isinya sama');
  ok(/^[\w-]+[A-Za-z0-9]$/.test(code) && !JSON.stringify(await C.unpackProgress(link)).includes('AIza'), 'link aman buat WhatsApp dan nggak bawa API key');
  for (const bad of ['', 'halo', link.slice(0, -10), link.replace(code, 'AAAA')]) await assert.rejects(C.unpackProgress(bad), `link rusak harus ditolak: ${bad.slice(0, 40)}`), n++;
  // pengguna berat: semua pelajaran selesai, banyak salah, riwayat penuh
  const heavy = { ...laptop, done: Object.fromEntries(UNITS.flatMap((u, i) => u.lessons.map((_, j) => [`${i}.${j}`, true]))), mistakes: [...Array(80)].map((_, i) => `${i % 16}.${i % 3}.s.${i % 5}`),
    daily: Object.fromEntries([...Array(30)].map((_, i) => [`2026-12-${String(i + 1).padStart(2, '0')}`, 10 + i])), ielts: [...Array(60)].map((_, i) => ({ t: 1.78e12 + i * 86413579, L: 6.5, R: 7 })) };
  const size = (await C.packProgress(heavy)).length;
  ok(size < 4000, `link pengguna berat kepanjangan: ${size}`);
  console.log(`OK: ${n} cek lolos (link terberat ${size} huruf)`);
})();
