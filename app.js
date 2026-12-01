/* Lancar: UI. content.js dan core.js harus dimuat duluan. */
(function () {
  const C = Core;
  const { UNITS, IELTS, TALK } = LANCAR_CONTENT;
  const esc = C.esc;
  const KEY = 'lancar.v1';
  const GEMINI_MODEL = 'gemini-2.5-flash';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const HAS_TTS = 'speechSynthesis' in window;
  const $app = document.getElementById('app');

  const LESSONS = UNITS.flatMap((u, ui) => u.lessons.map((lesson, li) => ({ u: ui, l: li, id: `${ui}.${li}`, lesson })));
  const OFFS = [0, 46, 70, 46, 0, -46, -70, -46];

  // ---------- data tersimpan ----------
  const fresh = () => ({ xp: 0, streak: 0, lastDay: null, daily: {}, done: {}, mistakes: [], goal: 30, ielts: [], key: '', draft: '', wPrompt: null, level: 'intermediate', autoTalk: true });
  let st = fresh();
  try { st = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* private mode: jalan tanpa simpan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* idem */ } };

  const ui = { tab: 'learn', scroll: true };
  let run = null; // sesi pelajaran / ulang
  let grp = null; // sesi IELTS listening/reading
  let timer = null;

  const I = {
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.6 5.2-1.6 8.2 0 1.4 1 2.4 2.3 2.4 1.7 0 2.5-1.5 2.1-3.4C17.2 11 19 13.6 19 16.2A7 7 0 0 1 5 16c0-4.6 4.6-7.2 7-14z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2 4 14h7l-1.5 8L19 10h-7z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    learn: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="6" cy="19" r="2.2"/><path d="M8.2 5.5c5.8.4 7.8 2 7.8 4.3M16 14.2c0 2.3-2 3.9-7.8 4.3"/></svg>',
    review: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
    target: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  };

  // ---------- suara ----------
  let voices = [];
  function loadVoices() {
    const rank = (v) => (/en[-_]US/i.test(v.lang) ? 2 : /en[-_]GB/i.test(v.lang) ? 1 : 0) + (/google|natural|online/i.test(v.name) ? 2 : 0);
    voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
  }
  if (HAS_TTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const voiceFor = (who) => {
    const hint = who === 'M' ? /\bmale|david|mark|guy|george|james|ryan|daniel|christopher|eric/i : who === 'W' ? /female|zira|samantha|aria|jenny|susan|hazel|libby|sonia|michelle/i : null;
    return (hint && voices.find((v) => hint.test(v.name) && !(who === 'M' && /female/i.test(v.name)))) || voices[who === 'M' && voices.length > 1 ? 1 : 0];
  };
  // Resolve true kalau selesai diucapkan tanpa disela ucapan lain (dipakai mode lisan otomatis).
  let sayToken = 0;
  function say(lines, rate = 1) {
    const my = ++sayToken;
    return new Promise((resolve) => {
      if (!HAS_TTS || !lines) return resolve(false);
      speechSynthesis.cancel();
      const list = typeof lines === 'string' ? [['', lines]] : lines;
      let last = null;
      let chars = 0;
      for (const [who, text] of list) {
        // Chrome suka motong ucapan panjang, jadi dipecah per kalimat.
        for (const part of text.split(/(?<=[.!?])\s+/)) {
          const u = new SpeechSynthesisUtterance(part);
          u.lang = 'en-US';
          u.rate = rate;
          const v = voiceFor(who);
          if (v) u.voice = v;
          u.pitch = who === 'M' ? 0.9 : who === 'W' ? 1.1 : 1;
          speechSynthesis.speak(u);
          last = u;
          chars += part.length;
        }
      }
      if (!last) return resolve(false);
      // onend kadang nggak pernah datang di Chrome, jadi ada batas waktu cadangan.
      const backup = setTimeout(() => resolve(my === sayToken), 4000 + (chars * 110) / rate);
      last.onend = last.onerror = () => { clearTimeout(backup); resolve(my === sayToken); };
    });
  }

  const MIC_ERR = {
    'not-allowed': 'Izin mic ditolak. Izinkan mic untuk situs ini di browser.',
    'service-not-allowed': 'Izin mic ditolak.',
    network: 'Pengenal suara butuh internet.',
    'no-speech': 'Nggak kedengeran apa-apa. Coba lagi lebih dekat ke mic.',
    'audio-capture': 'Mic nggak ketemu.',
  };
  function recognize({ continuous = false, interim = continuous, onText, onEnd, onError }) {
    const r = new SR();
    r.lang = 'en-US';
    r.continuous = continuous;
    r.interimResults = interim;
    r.maxAlternatives = 3;
    let final = '';
    let alive = true;
    r.onresult = (e) => {
      let interim = '';
      const alts = [];
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) { final += res[0].transcript + ' '; for (const a of res) alts.push(a.transcript); } else interim += res[0].transcript;
      }
      onText(final.trim(), interim, alts);
    };
    r.onerror = (e) => {
      if (continuous && e.error === 'no-speech') return; // diam sebentar: biarkan onend menyalakan ulang
      if (e.error !== 'aborted') onError && onError(e.error);
      alive = false;
    };
    r.onend = () => {
      if (alive && continuous) { try { r.start(); return; } catch { /* jatuh ke selesai */ } }
      alive = false;
      onEnd && onEnd(final.trim());
    };
    try { r.start(); } catch { alive = false; setTimeout(() => { onError && onError('start'); onEnd && onEnd(''); }); }
    return { stop() { alive = false; try { r.stop(); } catch { /* sudah berhenti */ } } };
  }

  function stopAll() {
    clearInterval(timer);
    timer = null;
    sayToken++;
    if (HAS_TTS) speechSynthesis.cancel();
    const r = ui.rec;
    ui.rec = null; // onEnd yang telat bakal lihat ini dan diam
    ui.afterRec = null;
    if (r) r.stop();
    ui.recording = false;
    ui.listening = false;
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const letter = (k) => String.fromCharCode(65 + k);

  // ---------- beranda ----------
  const unlocked = (k) => k === 0 || !!st.done[LESSONS[k - 1].id];
  function header() {
    const day = C.dayStr();
    const today = st.daily[day] || 0;
    const streak = C.streakNow(st, day);
    return `<header class="top">
      <div class="brand">Lancar</div>
      <div class="stats">
        <span class="stat flame ${streak ? 'on' : ''}" title="Streak harian">${I.flame}<b>${streak}</b></span>
        <span class="stat" title="XP hari ini / target">${I.bolt}<b>${today}</b><small>/${st.goal}</small></span>
        <button class="icon-btn" data-act="settings" aria-label="Pengaturan">${I.gear}</button>
      </div></header>
      <div class="goalbar" role="progressbar" aria-label="Target XP harian" aria-valuemin="0" aria-valuemax="${st.goal}" aria-valuenow="${today}"><i style="width:${Math.min(100, (today / st.goal) * 100)}%"></i></div>`;
  }
  function home(tab = ui.tab) {
    stopAll();
    run = null;
    grp = null;
    ui.talk = null;
    ui.tab = tab;
    const body = { learn: learnTab, review: reviewTab, talk: talkTab, ielts: ieltsTab }[tab]();
    const t = (id, label, icon) => `<button class="tab ${tab === id ? 'on' : ''}" data-act="tab" data-tab="${id}" ${tab === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`;
    $app.innerHTML = `<div class="home">${header()}<main class="tabbody">${body}</main>
      <nav class="tabs">${t('learn', 'Belajar', I.learn)}${t('review', 'Ulang', I.review)}${t('talk', 'Ngobrol', I.chat)}${t('ielts', 'IELTS', I.target)}</nav></div>`;
    if (tab === 'learn' && ui.scroll) {
      const cur = $app.querySelector('.node.current');
      if (cur) cur.scrollIntoView({ block: 'center' });
    } else window.scrollTo(0, 0);
    ui.scroll = false;
  }
  function learnTab() {
    const firstOpen = LESSONS.findIndex((x) => !st.done[x.id]);
    let k = 0;
    return UNITS.map((u, uIdx) => {
      const nodes = u.lessons.map((l) => {
        const idx = k++;
        const done = !!st.done[LESSONS[idx].id];
        const cls = done ? 'done' : idx === firstOpen ? 'current' : unlocked(idx) ? 'open' : 'locked';
        const inner = done ? I.check : cls === 'locked' ? I.lock : `<b>${idx + 1}</b>`;
        const state = done ? ', selesai' : cls === 'locked' ? ', terkunci' : '';
        return `<div class="step" style="--x:${OFFS[idx % OFFS.length]}px">
          <button class="node ${cls}" data-act="lesson" data-k="${idx}" aria-label="Pelajaran ${idx + 1}: ${esc(l.title)}${state}">${inner}</button>
          <span class="node-title">${esc(l.title)}</span></div>`;
      }).join('');
      const doneN = u.lessons.filter((_, li) => st.done[`${uIdx}.${li}`]).length;
      return `<section class="unit">
        <div class="unit-head"><div><small>Unit ${uIdx + 1} · ${doneN}/${u.lessons.length} selesai</small><h2>${esc(u.title)}</h2></div>
          <button class="chip" data-act="note" aria-expanded="false">Catatan</button></div>
        <div class="note" hidden>${u.note}</div>
        <div class="path">${nodes}</div></section>`;
    }).join('');
  }
  function reviewTab() {
    const n = st.mistakes.length;
    const doneN = LESSONS.filter((x) => st.done[x.id]).length;
    return `<section class="card">
        <h2>Ulang kesalahan</h2>
        <p>${n ? `Ada <b>${n}</b> soal yang pernah salah. Jawab benar sekali, soalnya keluar dari daftar.` : 'Belum ada soal yang salah.'}</p>
        <button class="btn primary" data-act="review" ${n ? '' : 'disabled'}>Latihan kesalahan</button></section>
      <section class="card">
        <h2>Latihan cepat</h2>
        <p>${doneN ? `10 soal acak dari ${doneN} pelajaran yang sudah selesai.` : 'Selesaikan minimal satu pelajaran dulu.'}</p>
        <button class="btn" data-act="quick" ${doneN ? '' : 'disabled'}>Mulai</button></section>
      <section class="card stats-card">
        <div><b>${st.xp}</b><small>Total XP</small></div>
        <div><b>${doneN}/${LESSONS.length}</b><small>Pelajaran</small></div>
        <div><b>${C.streakNow(st, C.dayStr())}</b><small>Hari streak</small></div></section>`;
  }
  function latestBands() {
    const last = (k) => { for (let i = st.ielts.length - 1; i >= 0; i--) if (st.ielts[i][k] != null) return st.ielts[i][k]; return null; };
    const b = { L: last('L'), R: last('R'), W: last('W'), S: last('S') };
    const all = Object.values(b);
    b.O = all.every((x) => x != null) ? C.overallBand(all) : null;
    return b;
  }
  const bandCell = (v, label, extra = '') => `<div class="band-cell ${extra}"><b>${v != null ? v.toFixed(1) : '–'}</b><small>${label}</small></div>`;
  function ieltsTab() {
    const b = latestBands();
    return `<section class="card">
        <h2>Perkiraan band</h2>
        <div class="bands">${bandCell(b.L, 'Listening')}${bandCell(b.R, 'Reading')}${bandCell(b.W, 'Writing')}${bandCell(b.S, 'Speaking')}${bandCell(b.O, 'Overall', 'overall')}</div>
        <p class="fine">Dari latihan terakhir tiap bagian. Perkiraan kasar dari soal-soal pendek, bukan skor resmi. Overall muncul setelah keempat bagian punya nilai (Writing &amp; Speaking dinilai lewat feedback AI).</p></section>
      <section class="card">
        <h2>Mock mini</h2>
        <p>Listening 2 rekaman + Reading 1 bacaan. 18 soal, 20 menit, pembahasan di akhir.</p>
        <button class="btn primary" data-act="mock" ${HAS_TTS ? '' : 'disabled'}>Mulai mock</button></section>
      <div class="grid2">
        <button class="tile" data-act="prac" data-kind="L" ${HAS_TTS ? '' : 'disabled'}><b>Listening</b><small>1 rekaman, langsung dibahas</small></button>
        <button class="tile" data-act="prac" data-kind="R"><b>Reading</b><small>1 bacaan, langsung dibahas</small></button>
        <button class="tile" data-act="writing"><b>Writing</b><small>Task 2 · 40 menit</small></button>
        <button class="tile" data-act="speaking"><b>Speaking</b><small>Part 1–3 · pakai mic</small></button>
      </div>
      ${HAS_TTS ? '' : '<p class="fine warn">Browser ini nggak punya text-to-speech, jadi Listening nggak bisa diputar.</p>'}`;
  }

  // ---------- sesi pelajaran ----------
  function startLesson(k) {
    const x = LESSONS[k];
    if (!unlocked(k) && !st.done[x.id] && !confirm('Pelajaran ini masih terkunci. Tetap mulai? Cocok kalau kamu udah paham materi sebelumnya.')) return;
    startRun(C.buildLesson(x.lesson, { tts: HAS_TTS, speech: !!SR, ref: { u: x.u, l: x.l } }), { mode: 'lesson', lessonId: x.id });
  }
  const parseKey = (k) => { const [u, l, kind, i] = k.split('.'); return { u: +u, l: +l, k: kind, i: +i }; };
  function startReview() {
    const items = C.shuffle(st.mistakes).slice(0, 10).map((k) => C.itemFromRef(UNITS, parseKey(k), { tts: HAS_TTS })).filter(Boolean);
    if (!items.length) { st.mistakes = []; save(); return home('review'); }
    startRun(items, { mode: 'review' });
  }
  function startQuick() {
    const refs = LESSONS.filter((x) => st.done[x.id]).flatMap((x) => [
      ...x.lesson.s.map((_, i) => ({ u: x.u, l: x.l, k: 's', i })),
      ...x.lesson.f.map((_, i) => ({ u: x.u, l: x.l, k: 'f', i })),
    ]);
    startRun(C.pick(refs, 10).map((r) => C.itemFromRef(UNITS, r, { tts: HAS_TTS })).filter(Boolean), { mode: 'quick' });
  }
  function startRun(items, meta) {
    stopAll();
    run = { ...meta, queue: items.slice(), total: items.length, done: 0, wrong: 0, missed: new Set() };
    nextItem();
  }
  function nextItem() {
    stopAll();
    if (!run.queue.length) return finishRun();
    run.cur = run.queue.shift();
    const n = run.cur.pairs ? run.cur.pairs.length : 0;
    const idx = [...Array(n).keys()];
    Object.assign(ui, { sel: null, picked: [], heard: '', heardAlts: [], micErr: '', answered: false, match: { en: null, id: null, ok: [], bad: null }, matchOrder: { en: C.shuffle(idx), id: C.shuffle(idx) } });
    renderItem(true);
  }
  function canCheck() {
    const it = run.cur;
    return it.type === 'choice' ? ui.sel != null : it.type === 'tiles' ? ui.picked.length > 0 : it.type === 'speak' ? !!ui.heard && !ui.listening : false;
  }
  function renderItem(first) {
    const it = run.cur;
    const sayBtn = HAS_TTS ? `<button class="say" data-act="say" aria-label="Putar suara">${I.speaker}</button>` : '';
    let inner = `<p class="head">${esc(it.head || 'Cocokkan pasangannya')}</p>`;
    if (it.type === 'choice') {
      inner += `<div class="prompt">${it.say ? sayBtn : ''}<span ${it.say ? 'lang="en"' : ''}>${esc(it.text)}</span></div>
        <div class="opts">${it.options.map((o, k) => `<button class="opt ${ui.sel === k ? 'sel' : ''}" data-act="opt" data-k="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
    } else if (it.type === 'tiles') {
      inner += it.say
        ? `<div class="listen">${HAS_TTS ? `<button class="say big" data-act="say" aria-label="Putar kalimat">${I.speaker}</button><button class="chip" data-act="say-slow">Pelan</button>` : ''}</div>`
        : `<div class="prompt"><span>${esc(it.text)}</span></div>`;
      inner += `<div class="line" aria-label="Jawabanmu">${ui.picked.map((ti, pos) => `<button class="w" lang="en" data-act="unpick" data-pos="${pos}">${esc(it.tiles[ti])}</button>`).join('')}</div>
        <div class="bank">${it.tiles.map((t, ti) => { const used = ui.picked.includes(ti); return `<button class="w ${used ? 'used' : ''}" lang="en" data-act="pick" data-k="${ti}" ${used ? 'disabled aria-hidden="true"' : ''}>${esc(t)}</button>`; }).join('')}</div>`;
    } else if (it.type === 'speak') {
      inner += `<div class="prompt">${sayBtn}<span lang="en">${esc(it.text)}</span></div><p class="sub">${esc(it.sub)}</p>
        <button class="mic ${ui.listening ? 'rec' : ''}" data-act="mic">${I.mic}<span>${ui.listening ? 'Mendengarkan… ketuk buat stop' : ui.heard ? 'Ulangi' : 'Ketuk lalu bicara'}</span></button>
        <p class="heard" aria-live="polite">${ui.micErr ? `<span class="warn">${esc(ui.micErr)}</span>` : ui.heard ? `Terdengar: “${esc(ui.heard)}”` : ''}</p>
        <button class="link center" data-act="skip-speak">Nggak bisa ngomong sekarang</button>`;
    } else if (it.type === 'match') {
      const m = ui.match;
      const col = (side) => ui.matchOrder[side].map((p) => {
        const ok = m.ok.includes(p);
        const bad = m.bad && m.bad[side] === p;
        return `<button class="m ${ok ? 'ok' : ''} ${m[side] === p ? 'sel' : ''} ${bad ? 'bad' : ''}" data-act="m" data-side="${side}" data-p="${p}" ${ok ? 'disabled' : ''} ${side === 'en' ? 'lang="en"' : ''}>${esc(it.pairs[p][side === 'en' ? 0 : 1])}</button>`;
      }).join('');
      inner += `<div class="match"><div>${col('en')}</div><div>${col('id')}</div></div>`;
    }
    const foot = it.type === 'match' ? '' : `<button class="btn primary wide" data-act="check" id="checkBtn" ${canCheck() ? '' : 'disabled'}>Cek</button>`;
    $app.innerHTML = `<div class="screen lesson">
      <header class="lbar"><button class="icon-btn" data-act="quit" aria-label="Keluar">${I.x}</button>
        <div class="prog" role="progressbar" aria-label="Progres" aria-valuemin="0" aria-valuemax="${run.total}" aria-valuenow="${run.done}"><i style="width:${(run.done / run.total) * 100}%"></i></div><span></span></header>
      <section class="ex ${ui.answered ? 'locked' : ''}">${inner}</section>
      <footer class="foot" id="foot">${foot}</footer></div>`;
    if (first && it.say) say(it.say);
  }
  function check() {
    if (ui.answered || !canCheck()) return;
    const it = run.cur;
    let ok;
    if (it.type === 'choice') ok = it.options[ui.sel] === it.answer;
    else if (it.type === 'tiles') ok = C.tilesCorrect(it, ui.picked.map((k) => it.tiles[k]));
    else ok = Math.max(...[ui.heard, ...ui.heardAlts].map((h) => C.speechMatch(h, it.answer))) >= 0.8;
    settle(ok);
  }
  const PRAISE = ['Mantap!', 'Benar!', 'Keren!', 'Pas!', 'Nah, gitu!'];
  function settle(ok) {
    const it = run.cur;
    ui.answered = true;
    if (ok) {
      run.done++;
      if (run.mode === 'review' && it.ref) { st.mistakes = st.mistakes.filter((k) => k !== C.refKey(it.ref)); save(); }
    } else {
      run.wrong++;
      run.missed.add(it);
      if (it.type !== 'speak') {
        run.queue.push(it); // diulang di akhir sampai benar
        if (it.ref && !st.mistakes.includes(C.refKey(it.ref))) { st.mistakes.push(C.refKey(it.ref)); save(); }
      } else run.done++; // gagal ngomong nggak bikin macet
    }
    $app.querySelector('.ex').classList.add('locked');
    if (it.type === 'choice') {
      $app.querySelectorAll('.opt').forEach((b, k) => {
        if (it.options[k] === it.answer) b.classList.add('right');
        else if (k === ui.sel) b.classList.add('wrong');
      });
    }
    const bar = $app.querySelector('.prog i');
    if (bar) bar.style.width = `${(run.done / run.total) * 100}%`;
    const foot = $app.querySelector('#foot');
    foot.className = `foot ${ok ? 'ok' : 'bad'}`;
    foot.innerHTML = `<div class="fb" role="status"><b>${ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'Belum tepat'}</b>
        ${!ok && it.answer ? `<p>Jawaban benar: <span lang="en">${esc(it.answer)}</span></p>` : ''}
        ${it.reveal ? `<p>Artinya: ${esc(it.reveal)}</p>` : ''}
        ${it.why ? `<p class="why">${esc(it.why)}</p>` : ''}</div>
      <button class="btn ${ok ? 'ok' : 'bad'} wide" data-act="next" id="nextBtn">Lanjut</button>`;
    foot.querySelector('#nextBtn').focus();
  }
  function matchTap(side, p) {
    const m = ui.match;
    if (ui.answered || m.ok.includes(p)) return;
    if (side === 'en') say(run.cur.pairs[p][0]);
    m[side] = p;
    if (m.en != null && m.id != null) {
      if (m.en === m.id) m.ok.push(m.en);
      else {
        m.bad = { en: m.en, id: m.id };
        run.wrong++;
        run.missed.add(run.cur);
        setTimeout(() => { if (run && ui.match === m && m.bad) { m.bad = null; renderItem(); } }, 500);
      }
      m.en = m.id = null;
    }
    renderItem();
    if (m.ok.length === run.cur.pairs.length) settle(true);
  }
  function lessonMic() {
    if (!SR || ui.answered) return;
    if (ui.listening) { if (ui.rec) ui.rec.stop(); return; }
    if (HAS_TTS) speechSynthesis.cancel();
    Object.assign(ui, { micErr: '', listening: true });
    const h = recognize({
      onText: (final, _interim, alts) => { if (final) { ui.heard = final; ui.heardAlts = alts; } },
      onError: (err) => { ui.micErr = MIC_ERR[err] || `Mic error: ${err}`; },
      onEnd: () => {
        if (ui.rec !== h) return;
        ui.rec = null;
        ui.listening = false;
        if (run && run.cur.type === 'speak' && !ui.answered) renderItem();
      },
    });
    ui.rec = h;
    renderItem();
  }
  function finishRun() {
    const xp = run.mode === 'lesson' ? 10 + (run.wrong === 0 ? 5 : 0) : 10;
    const day = C.dayStr();
    const before = st.daily[day] || 0;
    C.addXp(st, xp, day);
    if (run.mode === 'lesson') st.done[run.lessonId] = true;
    save();
    const acc = Math.round(((run.total - run.missed.size) / run.total) * 100);
    const perfect = run.mode === 'lesson' && run.wrong === 0;
    $app.innerHTML = `<div class="screen done">
      <div class="done-mark">${I.check}</div>
      <h1>${run.mode === 'lesson' ? 'Pelajaran selesai!' : 'Latihan selesai!'}</h1>
      ${before < st.goal && st.daily[day] >= st.goal ? '<p class="goal-hit">Target XP hari ini tercapai.</p>' : ''}
      <div class="done-stats">
        <div><b>+${xp}</b><small>XP</small></div>
        <div><b>${acc}%</b><small>Akurasi</small></div>
        <div><b>${C.streakNow(st, day)}</b><small>Hari streak</small></div></div>
      ${perfect ? '<p class="fine">Tanpa salah: bonus +5 XP.</p>' : ''}
      <button class="btn primary wide" data-act="home" id="homeBtn">Lanjut</button></div>`;
    run = null;
    ui.scroll = true;
    $app.querySelector('#homeBtn').focus();
  }

  // ---------- IELTS listening & reading ----------
  function startGroups(mode, groups) {
    stopAll();
    grp = { mode, groups, gi: 0, results: [], checked: false };
    renderGroup();
    if (mode === 'mock') { grp.endAt = Date.now() + 20 * 60e3; timer = setInterval(tickMock, 1000); tickMock(); }
  }
  const startMock = () => startGroups('mock', [...C.pick(IELTS.listening, 2).map((set) => ({ kind: 'L', set })), { kind: 'R', set: C.pick(IELTS.reading, 1)[0] }]);
  const startPractice = (kind) => startGroups('practice', [{ kind, set: C.pick(kind === 'L' ? IELTS.listening : IELTS.reading, 1)[0] }]);
  const transcript = (lines) => lines.map(([w, t]) => `<p><b>${w === 'M' ? 'Pria' : 'Wanita'}:</b> <span lang="en">${esc(t)}</span></p>`).join('');
  const optText = (q, k) => `${letter(k)}. ${q.o[k]}`;
  function renderGroup() {
    const g = grp.groups[grp.gi];
    const s = g.set;
    const last = grp.gi === grp.groups.length - 1;
    const instr = s.instr || 'TRUE = sesuai teks, FALSE = bertentangan dengan teks, NOT GIVEN = tidak dibahas di teks. Isian: ambil kata dari bacaan.';
    const qs = s.qs.map((q, i) => `<li class="q" id="q${i}"><p lang="en">${esc(q.q)}</p>${q.o
      ? `<div class="radios" role="radiogroup" aria-label="Soal ${i + 1}">${q.o.map((o, k) => `<label class="radio"><input type="radio" name="q${i}" value="${k}"><span>${letter(k)}</span><em lang="en">${esc(o)}</em></label>`).join('')}</div>`
      : `<input class="gin" name="q${i}" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en" aria-label="Jawaban soal ${i + 1}">`}
      <div class="qfb" hidden></div></li>`).join('');
    const top = g.kind === 'L'
      ? `<div class="audio"><h3 class="set-title">${esc(s.title)}</h3>${HAS_TTS ? `<button class="btn" data-act="play">${I.speaker}<span>Putar rekaman</span></button>` : '<p class="warn">Browser ini nggak bisa memutar suara.</p>'}
         <p class="fine">Baca soalnya dulu, baru putar. Di tes asli rekaman cuma diputar sekali.</p></div>`
      : `<article class="passage" lang="en"><h3>${esc(s.title)}</h3>${s.text.map((p, i) => `<p><span class="pn" aria-hidden="true">${i + 1}</span>${esc(p)}</p>`).join('')}</article>`;
    $app.innerHTML = `<div class="screen group">
      <header class="lbar"><button class="icon-btn" data-act="quit" aria-label="Keluar">${I.x}</button>
        <div class="gtitle">${g.kind === 'L' ? 'Listening' : 'Reading'}<small>${grp.mode === 'mock' ? `Mock · bagian ${grp.gi + 1}/${grp.groups.length}` : 'Latihan'}</small></div>
        <div class="timer" id="timer"></div></header>
      <section class="gbody">${top}<p class="instr">${esc(instr)}</p><ol class="qs">${qs}</ol>
        ${g.kind === 'L' ? `<details class="script" hidden><summary>Transkrip</summary>${transcript(s.lines)}</details>` : ''}</section>
      <footer class="foot"><button class="btn primary wide" data-act="gsubmit">${grp.mode === 'practice' ? 'Cek jawaban' : last ? 'Selesai' : 'Berikutnya'}</button></footer></div>`;
    window.scrollTo(0, 0);
    tickMock();
  }
  function collect() {
    return grp.groups[grp.gi].set.qs.map((q, i) => {
      if (q.o) { const el = $app.querySelector(`input[name="q${i}"]:checked`); return el ? +el.value : null; }
      const el = $app.querySelector(`input[name="q${i}"]`);
      return el && el.value.trim() ? el.value.trim() : null;
    });
  }
  function gsubmit(btn) {
    const g = grp.groups[grp.gi];
    if (grp.mode === 'practice') {
      if (grp.checked) return finishGroups();
      const ans = collect();
      grp.results.push({ g, ans });
      grp.checked = true;
      if (HAS_TTS) speechSynthesis.cancel();
      g.set.qs.forEach((q, i) => {
        const ok = C.isCorrect(q, ans[i]);
        const li = $app.querySelector('#q' + i);
        li.classList.add(ok ? 'ok' : 'bad');
        const fb = li.querySelector('.qfb');
        fb.hidden = false;
        fb.innerHTML = `<b>${ok ? 'Benar.' : `Jawaban: <span lang="en">${esc(q.o ? optText(q, q.a) : q.a[0])}</span>`}</b> ${esc(q.why || '')}`;
      });
      $app.querySelectorAll('.gbody input').forEach((el) => { el.disabled = true; });
      const sc = $app.querySelector('.script');
      if (sc) sc.hidden = false;
      btn.textContent = 'Lihat hasil';
      return;
    }
    grp.results.push({ g, ans: collect() });
    if (grp.gi < grp.groups.length - 1) {
      if (HAS_TTS) speechSynthesis.cancel();
      grp.gi++;
      renderGroup();
    } else finishGroups();
  }
  function tickMock() {
    if (!grp || grp.mode !== 'mock' || !grp.endAt) return;
    const left = Math.max(0, grp.endAt - Date.now());
    const el = $app.querySelector('#timer');
    if (el) { el.textContent = fmt(left / 1000); el.classList.toggle('low', left < 120e3); }
    if (left <= 0) {
      grp.results.push({ g: grp.groups[grp.gi], ans: collect() });
      for (let i = grp.gi + 1; i < grp.groups.length; i++) grp.results.push({ g: grp.groups[i], ans: grp.groups[i].set.qs.map(() => null) });
      toast('Waktu habis.');
      finishGroups();
    }
  }
  function finishGroups() {
    stopAll();
    const sum = { L: [0, 0], R: [0, 0] };
    grp.results.forEach(({ g, ans }) => g.set.qs.forEach((q, i) => { sum[g.kind][1]++; if (C.isCorrect(q, ans[i])) sum[g.kind][0]++; }));
    const entry = { t: Date.now() };
    if (sum.L[1]) entry.L = C.bandFromRaw(sum.L[0], sum.L[1], C.L_TABLE);
    if (sum.R[1]) entry.R = C.bandFromRaw(sum.R[0], sum.R[1], C.R_TABLE);
    st.ielts = [...st.ielts, entry].slice(-60);
    C.addXp(st, grp.mode === 'mock' ? 20 : 10, C.dayStr());
    save();
    const cell = (k, label) => (sum[k][1] ? bandCell(entry[k], `${label} · ${sum[k][0]}/${sum[k][1]} benar`) : '');
    const review = grp.mode !== 'mock' ? '' : grp.results.map(({ g, ans }) => `<h3 class="set-title">${g.kind === 'L' ? 'Listening' : 'Reading'}: ${esc(g.set.title)}</h3>
      <ol class="qs review">${g.set.qs.map((q, i) => {
        const ok = C.isCorrect(q, ans[i]);
        const yours = ans[i] == null ? '(kosong)' : q.o ? optText(q, ans[i]) : ans[i];
        return `<li class="q ${ok ? 'ok' : 'bad'}"><p lang="en">${esc(q.q)}</p>
          <p class="yours">Jawabanmu: <span lang="en">${esc(yours)}</span>${ok ? ' ✓' : ` · Benar: <b lang="en">${esc(q.o ? optText(q, q.a) : q.a[0])}</b>`}</p>
          <p class="why">${esc(q.why || '')}</p></li>`;
      }).join('')}</ol>
      ${g.kind === 'L' ? `<details class="script"><summary>Transkrip</summary>${transcript(g.set.lines)}</details>` : ''}`).join('');
    $app.innerHTML = `<div class="screen result">
      <header class="lbar"><button class="icon-btn" data-act="home-ielts" aria-label="Tutup">${I.x}</button><div class="gtitle">Hasil ${grp.mode === 'mock' ? 'mock' : 'latihan'}<small>+${grp.mode === 'mock' ? 20 : 10} XP</small></div><span></span></header>
      <section class="gbody"><div class="bands two">${cell('L', 'Listening')}${cell('R', 'Reading')}</div>
        <p class="fine">Skor dari ${sum.L[1] + sum.R[1]} soal diskalakan ke 40 soal lalu dikonversi pakai tabel band yang umum dipakai, jadi ini perkiraan kasar.</p>${review}</section>
      <footer class="foot"><button class="btn primary wide" data-act="home-ielts">Kembali</button></footer></div>`;
    window.scrollTo(0, 0);
    grp = null;
  }

  // ---------- feedback (offline + Gemini) ----------
  const CRIT = { TR: 'Task Response', CC: 'Coherence & Cohesion', LR: 'Lexical Resource', GRA: 'Grammar', FC: 'Fluency & Coherence' };
  function basicFeedback(a, kind) {
    const facts = kind === 'writing'
      ? [['Kata', a.words], ['Paragraf', a.paragraphs], ['Kata/kalimat', a.avgSentence], ['Variasi kata', a.variety + '%']]
      : [['Total kata', a.words], ['Tempo', a.wpm ? `${a.wpm}/mnt` : '–'], ['Penghubung', a.linkers.length]];
    return `<section class="card fb-card"><h3>Cek otomatis</h3>
      <div class="facts">${facts.map(([k, v]) => `<div><b>${esc(v)}</b><small>${k}</small></div>`).join('')}</div>
      ${a.linkers.length ? `<p class="fine">Penghubung yang kepakai: <span lang="en">${a.linkers.map(esc).join(', ')}</span></p>` : ''}
      ${a.errors && a.errors.length ? `<h4>Kemungkinan salah</h4><ul>${a.errors.map((e) => `<li><span class="mark" lang="en">${esc(e.found)}</span> ${esc(e.msg)}</li>`).join('')}</ul>` : ''}
      ${a.tips.length ? `<h4>Saran</h4><ul>${a.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>Struktur dasarnya udah oke.</p>'}
      <p class="fine">Ini cuma cek pola dasar, belum menilai isi argumen atau ketepatan grammar.</p></section>`;
  }
  const aiSlot = () => (st.key
    ? '<section class="card fb-card" id="ai"><h3>Feedback AI</h3><p class="fine">Lagi dinilai Gemini…</p></section>'
    : '<section class="card fb-card"><h3>Mau band per kriteria?</h3><p>Isi API key Gemini (gratis) di <button class="link" data-act="settings">Pengaturan</button>. Nanti esai dan jawaban speaking dinilai per kriteria IELTS, lengkap dengan perbaikan kalimat.</p></section>');
  function aiHtml(fb, keys, note) {
    const list = (title, arr) => (arr.length ? `<h4>${title}</h4><ul>${arr.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '');
    return `<h3>Feedback AI <small>band ${fb.overall.toFixed(1)}</small></h3>
      <div class="facts">${keys.map((k) => `<div><b>${fb.bands[k].toFixed(1)}</b><small>${CRIT[k]}</small></div>`).join('')}</div>
      ${fb.summary ? `<p>${esc(fb.summary)}</p>` : ''}
      ${list('Yang udah bagus', fb.strengths)}${list('Yang perlu dibenahi', fb.improve)}
      ${fb.fixes.length ? `<h4>Perbaikan kalimat</h4><ul class="fixes">${fb.fixes.map((f) => `<li><s lang="en">${esc(f.from)}</s><span lang="en">${esc(f.to)}</span>${f.why ? `<small>${esc(f.why)}</small>` : ''}</li>`).join('')}</ul>` : ''}
      <p class="fine">${note ? esc(note) + ' ' : ''}Penilaian AI bisa meleset. Pakai sebagai arah latihan, bukan skor pasti.</p>`;
  }
  async function callGemini(payload) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': st.key },
      body: JSON.stringify(payload),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Gemini nolak (${r.status}): ${d?.error?.message || 'tanpa pesan'}`);
    const text = (d?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    if (!text) throw new Error(`Gemini balik kosong (${d?.candidates?.[0]?.finishReason || 'tanpa alasan'}).`);
    return text;
  }
  // Penilaian: 2.5 "mikir" dulu dan itu makan jatah keluaran, jadi batasnya dibuat longgar.
  const askGemini = (prompt) => callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 8192 },
  });
  async function runAi(kind, task, text, keys, bandKey, note) {
    const box = () => $app.querySelector('#ai');
    try {
      const fb = C.parseFeedback(await askGemini(C.feedbackPrompt(kind, task, text)), keys);
      if (!fb) throw new Error('Format jawaban Gemini nggak kebaca.');
      if (bandKey) { st.ielts = [...st.ielts, { t: Date.now(), [bandKey]: fb.overall }].slice(-60); save(); }
      if (box()) box().innerHTML = aiHtml(fb, keys, note);
    } catch (e) {
      ui.aiRetry = () => { if (box()) box().innerHTML = '<h3>Feedback AI</h3><p class="fine">Lagi dinilai Gemini…</p>'; runAi(kind, task, text, keys, bandKey, note); };
      if (box()) box().innerHTML = `<h3>Feedback AI</h3><p class="warn">${esc(e.message)}</p><button class="btn" data-act="ai-retry">Coba lagi</button>`;
    }
  }

  // ---------- writing ----------
  function startWriting(newPrompt) {
    stopAll();
    if (newPrompt || st.wPrompt == null || !IELTS.writing[st.wPrompt]) {
      const others = IELTS.writing.map((_, i) => i).filter((i) => i !== st.wPrompt);
      st.wPrompt = C.pick(others, 1)[0];
      st.draft = '';
      save();
    }
    ui.wEnd = Date.now() + 40 * 60e3;
    $app.innerHTML = `<div class="screen writing">
      <header class="lbar"><button class="icon-btn" data-act="home-ielts" aria-label="Keluar">${I.x}</button><div class="gtitle">Writing<small>Task 2 · min. 250 kata</small></div><div class="timer" id="timer"></div></header>
      <section class="gbody">
        <div class="task"><p class="task-q" lang="en">${esc(IELTS.writing[st.wPrompt])}</p>
          <p class="fine">Draf tersimpan otomatis di browser ini. Spell-check dimatikan, sama kayak tes asli. <button class="link" data-act="w-new">Ganti soal</button></p></div>
        <textarea id="essay" lang="en" spellcheck="false" autocapitalize="sentences" placeholder="Start writing here…" aria-label="Esai">${esc(st.draft)}</textarea>
        <div class="wc"><span id="wc">${C.countWords(st.draft)}</span> kata</div>
        <div id="wfb"></div>
      </section>
      <footer class="foot"><button class="btn primary wide" data-act="w-submit">Minta feedback</button></footer></div>`;
    timer = setInterval(tickWriting, 1000);
    tickWriting();
  }
  function tickWriting() {
    const el = $app.querySelector('#timer');
    if (!el) return;
    const left = Math.max(0, ui.wEnd - Date.now());
    el.textContent = left ? fmt(left / 1000) : 'Habis';
    el.classList.toggle('low', left < 5 * 60e3);
  }
  function submitWriting() {
    const text = st.draft.trim();
    if (C.countWords(text) < 40) return toast('Tulis dulu minimal satu-dua paragraf ya.');
    const box = $app.querySelector('#wfb');
    box.innerHTML = basicFeedback(C.analyzeWriting(text), 'writing') + aiSlot();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    C.addXp(st, 10, C.dayStr());
    save();
    if (st.key) runAi('writing', IELTS.writing[st.wPrompt], text, ['TR', 'CC', 'LR', 'GRA'], 'W');
  }

  // ---------- speaking ----------
  function startSpeaking() {
    stopAll();
    const p1 = C.pick(IELTS.speaking.p1, 1)[0];
    const p2 = C.pick(IELTS.speaking.p2, 1)[0];
    const steps = [...p1.qs.map((q) => ({ part: 1, q })), { part: 2, q: p2.card, points: p2.points }, ...p2.p3.map((q) => ({ part: 3, q }))];
    ui.sp = { steps, i: 0, topic: p1.topic, answers: steps.map((s) => ({ part: s.part, q: s.q, text: '', secs: 0 })) };
    timer = setInterval(tickSpeak, 500);
    renderSpeak(true);
  }
  function renderSpeak(first) {
    const sp = ui.sp;
    const s = sp.steps[sp.i];
    const a = sp.answers[sp.i];
    const last = sp.i === sp.steps.length - 1;
    if (first && s.part === 2) ui.prepEnd = Date.now() + 60e3;
    const label = { 1: `Part 1 · ${sp.topic}`, 2: 'Part 2 · Cue card', 3: 'Part 3 · Diskusi' }[s.part];
    $app.innerHTML = `<div class="screen speaking">
      <header class="lbar"><button class="icon-btn" data-act="quit-sp" aria-label="Keluar">${I.x}</button><div class="gtitle">Speaking<small>${label} · ${sp.i + 1}/${sp.steps.length}</small></div><div class="timer" id="timer"></div></header>
      <section class="gbody">
        <div class="examiner">${HAS_TTS ? `<button class="say" data-act="sp-say" aria-label="Dengar pertanyaan">${I.speaker}</button>` : ''}
          <div lang="en"><p class="task-q">${esc(s.q)}</p>${s.points ? `<p class="fine">You should say:</p><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div></div>
        <p class="fine">${s.part === 2 ? 'Persiapan 1 menit (timer kanan atas), lalu bicara 1–2 menit. Rekaman berhenti sendiri di 2 menit.' : 'Jawab 2–3 kalimat: jawaban, alasan, contoh.'}</p>
        ${SR ? `<button class="mic ${ui.recording ? 'rec' : ''}" data-act="sp-mic">${I.mic}<span>${ui.recording ? 'Stop' : a.text ? 'Rekam lagi (nyambung)' : 'Mulai bicara'}</span></button>` : '<p class="warn">Browser ini nggak punya pengenal suara. Pakai Chrome, atau ketik jawabanmu.</p>'}
        <textarea id="sp-text" lang="en" spellcheck="false" placeholder="${SR ? 'Transkrip muncul di sini. Bisa juga diketik atau dirapikan.' : 'Ketik jawabanmu di sini.'}" aria-label="Jawaban">${esc(a.text)}</textarea>
        <p class="heard" id="sp-err" aria-live="polite"></p>
      </section>
      <footer class="foot"><button class="btn primary wide" data-act="sp-next">${last ? 'Selesai & lihat feedback' : 'Berikutnya'}</button></footer></div>`;
    if (first) say(s.points ? [s.q, 'You should say:', ...s.points].join(' ') : s.q);
    tickSpeak();
  }
  function tickSpeak() {
    const el = $app.querySelector('#timer');
    if (!el || !ui.sp) return;
    const s = ui.sp.steps[ui.sp.i];
    const a = ui.sp.answers[ui.sp.i];
    if (ui.recording) {
      const secs = a.secs + (Date.now() - ui.recStart) / 1000;
      el.textContent = fmt(secs);
      if (s.part === 2 && secs >= 120 && ui.rec) ui.rec.stop();
    } else if (s.part === 2 && ui.prepEnd > Date.now() && !a.secs) el.textContent = `Siap ${fmt((ui.prepEnd - Date.now()) / 1000)}`;
    else el.textContent = a.secs ? fmt(a.secs) : '';
  }
  function toggleSpMic() {
    if (ui.recording) { if (ui.rec) ui.rec.stop(); return; }
    const a = ui.sp.answers[ui.sp.i];
    a.text = $app.querySelector('#sp-text').value.trim();
    const base = a.text ? a.text + ' ' : '';
    if (HAS_TTS) speechSynthesis.cancel();
    ui.recording = true;
    ui.recStart = Date.now();
    const h = recognize({
      continuous: true,
      onText: (final, interim) => { const el = $app.querySelector('#sp-text'); if (el && ui.rec === h) el.value = (base + final + (interim ? ' ' + interim : '')).trim(); },
      onError: (err) => { const el = $app.querySelector('#sp-err'); if (el) el.innerHTML = `<span class="warn">${esc(MIC_ERR[err] || `Mic error: ${err}`)}</span>`; },
      onEnd: (final) => {
        if (ui.rec !== h) return;
        ui.rec = null;
        a.secs += (Date.now() - ui.recStart) / 1000;
        a.text = (base + final).trim();
        ui.recording = false;
        const then = ui.afterRec;
        ui.afterRec = null;
        if (then) then(); else renderSpeak(false);
      },
    });
    ui.rec = h;
    const btn = $app.querySelector('.mic');
    btn.classList.add('rec');
    btn.querySelector('span').textContent = 'Stop';
  }
  function spNext() {
    if (ui.recording) { ui.afterRec = spNext; if (ui.rec) ui.rec.stop(); return; }
    const sp = ui.sp;
    sp.answers[sp.i].text = $app.querySelector('#sp-text').value.trim();
    if (sp.i < sp.steps.length - 1) { sp.i++; renderSpeak(true); } else finishSpeaking();
  }
  function finishSpeaking() {
    stopAll();
    const sp = ui.sp;
    if (!sp.answers.some((a) => a.text)) { toast('Belum ada jawaban yang terekam.'); return home('ielts'); }
    C.addXp(st, 10, C.dayStr());
    save();
    const test = sp.answers.map((x, i) => `Q${i + 1} (Part ${x.part}): ${x.q}\nA: ${x.text || '(no answer)'}`).join('\n\n');
    $app.innerHTML = `<div class="screen result">
      <header class="lbar"><button class="icon-btn" data-act="home-ielts" aria-label="Tutup">${I.x}</button><div class="gtitle">Feedback speaking<small>+10 XP</small></div><span></span></header>
      <section class="gbody">${basicFeedback(C.analyzeSpeaking(sp.answers), 'speaking')}${aiSlot()}
        <details class="script"><summary>Transkrip jawabanmu</summary>${sp.answers.map((x) => `<p lang="en"><b>${esc(x.q)}</b><br>${esc(x.text || '—')}</p>`).join('')}</details></section>
      <footer class="foot"><button class="btn primary wide" data-act="home-ielts">Kembali</button></footer></div>`;
    window.scrollTo(0, 0);
    if (st.key) runAi('speaking', '', test, ['FC', 'LR', 'GRA'], 'S', 'Pronunciation tidak dinilai karena cuma dari transkrip.');
  }

  // ---------- ngobrol ----------
  const LEVEL_LABEL = { beginner: 'Pemula', intermediate: 'Menengah', advanced: 'Mahir' };
  const CHAT_SCHEMA = {
    type: 'OBJECT',
    properties: {
      reply: { type: 'STRING' },
      translation: { type: 'STRING' },
      correction: { type: 'OBJECT', properties: { better: { type: 'STRING' }, note: { type: 'STRING' } } },
      suggestions: { type: 'ARRAY', items: { type: 'STRING' } },
      end: { type: 'BOOLEAN' },
    },
    required: ['reply', 'translation', 'suggestions'],
  };
  const talkRate = () => (st.level === 'beginner' ? 0.85 : 1);
  function talkTab() {
    const lv = Object.entries(LEVEL_LABEL).map(([k, v]) => `<button class="chip ${st.level === k ? 'on' : ''}" data-act="level" data-lv="${k}" aria-pressed="${st.level === k}">${v}</button>`).join('');
    return `<section class="card">
        <h2>Ngobrol</h2>
        <p><b>Terpandu</b>: tiap giliran ada tugas dan ucapanmu dicocokkan, jalan tanpa AI. <b>Ngobrol AI</b>: bebas ngobrol pakai suara, tiap kalimat dikoreksi. Butuh API key Gemini.</p>
        <div class="seg" role="group" aria-label="Level bahasa">${lv}</div>
        ${SR ? '' : '<p class="fine warn">Browser ini nggak punya pengenal suara. Pakai Chrome biar bisa ngomong. Di sini kamu masih bisa ngetik.</p>'}
      </section>
      ${TALK.map((sc) => `<section class="card scen">
        <h3>${esc(sc.title)}</h3><p>${esc(sc.desc)}</p>
        <div class="row">${sc.script ? `<button class="btn" data-act="talk" data-id="${sc.id}" data-mode="guided">Terpandu</button>` : ''}<button class="btn primary" data-act="talk" data-id="${sc.id}" data-mode="ai">Ngobrol AI</button></div>
      </section>`).join('')}`;
  }
  function startTalk(id, mode) {
    const sc = TALK.find((x) => x.id === id);
    if (mode === 'ai' && !st.key) { toast('Isi API key Gemini dulu di Pengaturan.'); return settings(); }
    stopAll();
    ui.talk = { sc, mode, msgs: [{ who: 'ai', text: sc.opener }], i: 0, good: 0, tries: 0, hint: false, busy: false, ended: false, suggestions: [], corrections: [], err: '', retry: false };
    renderTalk();
    speakThenListen(sc.opener);
  }
  // Mode lisan otomatis: begitu lawan bicara selesai ngomong, mic langsung nyala.
  async function speakThenListen(text) {
    const t = ui.talk;
    const fresh = await say(text, talkRate());
    if (fresh && t === ui.talk && st.autoTalk && SR && !t.ended && !t.busy && !ui.rec) talkMic();
  }
  function renderTalk() {
    const t = ui.talk;
    const turn = t.mode === 'guided' && !t.ended ? t.sc.script[t.i] : null;
    const bubble = (m, i) => (m.who === 'ai'
      ? `<div class="bubble ai"><p lang="en">${esc(m.text)}</p>
          <div class="bub-tools">${HAS_TTS ? `<button data-act="talk-say" data-i="${i}" aria-label="Putar lagi">${I.speaker}</button>` : ''}${m.tr ? `<button class="link" data-act="talk-tr" data-i="${i}">${m.showTr ? 'Tutup terjemahan' : 'Terjemahan'}</button>` : ''}</div>
          ${m.showTr ? `<p class="tr">${esc(m.tr)}</p>` : ''}</div>`
      : `<div class="bubble me ${m.skipped ? 'skip' : m.ok === true ? 'hit' : m.ok === false ? 'miss' : ''}"><p lang="en">${esc(m.text)}</p></div>
        ${m.corr ? `<div class="corr"><b>Lebih natural:</b> <span lang="en">${esc(m.corr.better)}</span>${m.corr.note ? `<small>${esc(m.corr.note)}</small>` : ''}</div>` : ''}`);
    const task = turn ? `<div class="task-card"><p><b>Tugasmu:</b> ${esc(turn.task)}</p>
        ${t.hint ? `<p class="hint">Contoh: <span lang="en">${esc(turn.say[0])}</span>${HAS_TTS ? ' <button class="link" data-act="talk-hint-say">Dengar</button>' : ''}</p>` : ''}
        <div class="row">${t.hint ? '' : '<button class="link" data-act="talk-hint">Lihat contoh</button>'}${t.tries ? '<button class="link" data-act="talk-skip">Lewati</button>' : ''}</div></div>` : '';
    const sugs = t.mode === 'ai' && t.suggestions.length && !t.ended
      ? `<div class="sugs" aria-label="Contoh jawaban">${t.suggestions.map((s, i) => `<button class="chip" lang="en" data-act="talk-sug" data-i="${i}">${esc(s)}</button>`).join('')}</div>` : '';
    const bar = t.ended
      ? '<button class="btn primary wide" data-act="talk-end">Lihat hasil</button>'
      : `${task}${sugs}${t.err ? `<p class="talk-err" role="status">${esc(t.err)}${t.retry ? ' <button class="link" data-act="talk-retry">Coba lagi</button>' : ''}</p>` : ''}
        <div class="inputrow">
          ${SR ? `<button class="mic-sm ${ui.rec ? 'rec' : ''}" data-act="talk-mic" aria-label="${ui.rec ? 'Stop' : 'Bicara'}">${I.mic}</button>` : ''}
          <input id="talk-in" lang="en" autocomplete="off" spellcheck="false" placeholder="${ui.rec ? 'Mendengarkan…' : SR ? 'Ngomong atau ketik…' : 'Ketik jawabanmu…'}" aria-label="Jawabanmu" ${t.busy ? 'disabled' : ''}>
          <button class="send" data-act="talk-send" aria-label="Kirim" ${t.busy ? 'disabled' : ''}>${I.send}</button>
        </div>
        ${SR && HAS_TTS ? `<label class="auto"><input type="checkbox" id="auto-talk" ${st.autoTalk ? 'checked' : ''}> Mode lisan otomatis: mic nyala sendiri habis lawan bicara ngomong</label>` : ''}`;
    const sub = t.mode === 'ai' ? `Ngobrol AI · ${LEVEL_LABEL[st.level]}` : `Terpandu · ${Math.min(t.i + 1, t.sc.script.length)}/${t.sc.script.length}`;
    $app.innerHTML = `<div class="screen chat">
      <header class="lbar"><button class="icon-btn" data-act="talk-quit" aria-label="Keluar">${I.x}</button>
        <div class="gtitle">${esc(t.sc.title)}<small>${sub}</small></div>
        ${t.mode === 'ai' && !t.ended ? '<button class="chip" data-act="talk-end">Selesai</button>' : '<span></span>'}</header>
      <section class="msgs">${t.msgs.map(bubble).join('')}${t.busy ? '<div class="bubble ai typing" role="status" aria-label="Lagi ngetik"><i></i><i></i><i></i></div>' : ''}</section>
      <footer class="talkbar">${bar}</footer></div>`;
    window.scrollTo(0, document.body.scrollHeight);
  }
  function talkMic() {
    const t = ui.talk;
    if (!SR || !t || t.busy || t.ended) return;
    if (ui.rec) { ui.rec.stop(); return; }
    sayToken++;
    if (HAS_TTS) speechSynthesis.cancel();
    t.err = '';
    const h = recognize({
      interim: true,
      onText: (final, interim) => { const el = $app.querySelector('#talk-in'); if (el && ui.rec === h) el.value = `${final} ${interim}`.trim(); },
      onError: (err) => { t.err = err === 'no-speech' ? 'Nggak kedengeran apa-apa. Ketuk mic buat ngomong.' : MIC_ERR[err] || `Mic error: ${err}`; },
      onEnd: (final) => {
        if (ui.rec !== h) return;
        ui.rec = null;
        if (final) talkAnswer(final); else renderTalk();
      },
    });
    ui.rec = h;
    renderTalk();
  }
  function talkAnswer(text) {
    const t = ui.talk;
    text = String(text || '').trim();
    if (!t || !text || t.busy || t.ended) return;
    if (ui.rec) { const r = ui.rec; ui.rec = null; r.stop(); }
    if (t.mode === 'guided') return guidedAnswer(text);
    t.msgs.push({ who: 'me', text });
    t.suggestions = [];
    replyChat();
  }
  async function replyChat() {
    const t = ui.talk;
    Object.assign(t, { busy: true, err: '', retry: false });
    renderTalk();
    try {
      const contents = [{ role: 'user', parts: [{ text: '(The conversation starts. Greet the learner.)' }] }];
      for (const m of t.msgs) {
        const role = m.who === 'ai' ? 'model' : 'user';
        const last = contents[contents.length - 1];
        if (last.role === role) last.parts[0].text += '\n' + m.text; else contents.push({ role, parts: [{ text: m.text }] });
      }
      const raw = await callGemini({
        systemInstruction: { parts: [{ text: C.chatSystem(t.sc, st.level) }] },
        contents,
        // thinkingBudget 0: tanpa "mikir" biar balasan cepat; ini percakapan, bukan penilaian.
        generationConfig: { responseMimeType: 'application/json', responseSchema: CHAT_SCHEMA, temperature: 0.7, maxOutputTokens: 1024, thinkingConfig: { thinkingBudget: 0 } },
      });
      if (t !== ui.talk) return;
      const me = [...t.msgs].reverse().find((m) => m.who === 'me');
      const r = C.parseChat(raw, me ? me.text : '');
      if (!r) throw new Error('Balasan AI nggak kebaca.');
      if (r.correction && me) { me.corr = r.correction; t.corrections.push({ from: me.text, to: r.correction.better, why: r.correction.note }); }
      t.msgs.push({ who: 'ai', text: r.reply, tr: r.translation });
      Object.assign(t, { suggestions: r.suggestions, ended: r.end, busy: false });
      renderTalk();
      speakThenListen(r.reply);
    } catch (e) {
      if (t !== ui.talk) return;
      Object.assign(t, { busy: false, err: e.message, retry: true });
      renderTalk();
    }
  }
  function guidedAnswer(text) {
    const t = ui.talk;
    const turn = t.sc.script[t.i];
    const ok = C.bestMatch(text, turn.say) >= C.GUIDED_PASS;
    t.msgs.push({ who: 'me', text, ok });
    if (!ok) {
      Object.assign(t, { tries: t.tries + 1, hint: true, err: 'Belum pas. Coba ucapkan lagi, contohnya ada di atas.' });
      return renderTalk();
    }
    if (!t.tries) t.good++;
    nextGuided();
  }
  function nextGuided() {
    const t = ui.talk;
    const reply = t.sc.script[t.i].reply;
    Object.assign(t, { i: t.i + 1, hint: false, tries: 0, err: '' });
    t.msgs.push({ who: 'ai', text: reply });
    t.ended = t.i >= t.sc.script.length;
    renderTalk();
    speakThenListen(reply);
  }
  function endTalk() {
    const t = ui.talk;
    stopAll();
    const mine = t.msgs.filter((m) => m.who === 'me' && !m.skipped);
    if (!mine.length) return home('talk');
    const earned = t.mode === 'guided' ? (t.ended ? 10 : 0) : mine.length >= 3 ? 10 : 0;
    if (earned) { C.addXp(st, earned, C.dayStr()); save(); }
    const n = t.sc.script ? t.sc.script.length : 0;
    const facts = t.mode === 'guided'
      ? [['Langsung pas', `${t.good}/${n}`], ['Giliran selesai', `${Math.min(t.i, n)}/${n}`]]
      : [['Kalimatmu', mine.length], ['Dikoreksi', t.corrections.length]];
    const corr = t.corrections.length
      ? `<h4>Koreksi selama ngobrol</h4><ul class="fixes">${t.corrections.map((f) => `<li><s lang="en">${esc(f.from)}</s><span lang="en">${esc(f.to)}</span>${f.why ? `<small>${esc(f.why)}</small>` : ''}</li>`).join('')}</ul>`
      : t.mode === 'ai' ? '<p>Nggak ada kalimat yang perlu dikoreksi.</p>' : '';
    const wantAi = t.mode === 'ai' && mine.length >= 2 && st.key;
    const transcript = t.msgs.map((m) => `${m.who === 'ai' ? 'Partner' : 'Learner'}: ${m.text}`).join('\n');
    $app.innerHTML = `<div class="screen result">
      <header class="lbar"><button class="icon-btn" data-act="home-talk" aria-label="Tutup">${I.x}</button><div class="gtitle">Hasil ngobrol<small>${esc(t.sc.title)}${earned ? ` · +${earned} XP` : ''}</small></div><span></span></header>
      <section class="gbody">
        <section class="card fb-card"><h3>Ringkasan</h3>
          <div class="facts">${facts.map(([k, v]) => `<div><b>${esc(v)}</b><small>${k}</small></div>`).join('')}</div>
          ${corr}
          ${earned ? '' : `<p class="fine">${t.mode === 'ai' ? 'XP didapat kalau kamu ngomong minimal 3 kalimat.' : 'XP didapat kalau semua giliran selesai.'}</p>`}</section>
        ${wantAi ? '<section class="card fb-card" id="ai"><h3>Feedback AI</h3><p class="fine">Lagi dinilai Gemini…</p></section>' : ''}
        <details class="script"><summary>Transkrip</summary>${t.msgs.map((m) => `<p><b>${m.who === 'ai' ? 'Lawan bicara' : 'Kamu'}:</b> <span lang="en">${esc(m.text)}</span></p>`).join('')}</details>
      </section>
      <footer class="foot"><button class="btn primary wide" data-act="talk" data-id="${t.sc.id}" data-mode="${t.mode}">Ulangi</button><button class="btn wide" data-act="home-talk">Kembali</button></footer></div>`;
    ui.talk = null;
    window.scrollTo(0, 0);
    if (wantAi) runAi('speaking', '', transcript, ['FC', 'LR', 'GRA'], null, 'Dinilai dari transkrip obrolan; pronunciation tidak dinilai.');
  }

  // ---------- pengaturan ----------
  function settings() {
    stopAll();
    run = null;
    grp = null;
    $app.innerHTML = `<div class="screen settings">
      <header class="lbar"><button class="icon-btn" data-act="home" aria-label="Kembali">${I.x}</button><div class="gtitle">Pengaturan</div><span></span></header>
      <section class="gbody">
        <section class="card"><h2>Target harian</h2>
          <div class="seg">${[10, 20, 30, 50].map((g) => `<button class="chip ${st.goal === g ? 'on' : ''}" data-act="goal" data-g="${g}" aria-pressed="${st.goal === g}">${g} XP</button>`).join('')}</div>
          <p class="fine">Satu pelajaran sekitar 10–15 XP.</p></section>
        <section class="card"><h2>Feedback AI (Gemini)</h2>
          <p>Dipakai buat menilai Writing dan Speaking per kriteria IELTS. Ambil key gratis di <b>aistudio.google.com/apikey</b>, lalu tempel di sini.</p>
          <label class="field"><span>API key</span><input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(st.key)}" placeholder="AIza…"></label>
          <div class="row"><button class="btn primary" data-act="key-save">Simpan</button>${st.key ? '<button class="btn" data-act="key-del">Hapus key</button>' : ''}</div>
          <p class="fine">Key cuma disimpan di browser ini. Esai dan transkrip kamu dikirim ke Google buat dinilai, dan di paket gratis Google boleh memakainya untuk melatih model. Jangan tulis hal pribadi.</p></section>
        <section class="card"><h2>Data</h2><p class="fine">Progres (XP, streak, pelajaran, band) tersimpan di browser ini saja. Ganti HP atau browser berarti mulai dari nol.</p></section>
      </section></div>`;
  }

  // ---------- event ----------
  const ACT = {
    tab: (el) => home(el.dataset.tab),
    settings: () => settings(),
    home: () => home(),
    'home-ielts': () => home('ielts'),
    note: (el) => { const n = el.closest('.unit').querySelector('.note'); n.hidden = !n.hidden; el.setAttribute('aria-expanded', String(!n.hidden)); },
    lesson: (el) => startLesson(+el.dataset.k),
    review: () => startReview(),
    quick: () => startQuick(),
    quit: () => { if (confirm('Keluar sekarang? Progres sesi ini nggak disimpan.')) home(grp ? 'ielts' : ui.tab); },
    say: () => say(run.cur.say),
    'say-slow': () => say(run.cur.say, 0.6),
    opt: (el) => { if (!ui.answered) { ui.sel = +el.dataset.k; renderItem(); } },
    pick: (el) => { if (!ui.answered) { ui.picked.push(+el.dataset.k); renderItem(); } },
    unpick: (el) => { if (!ui.answered) { ui.picked.splice(+el.dataset.pos, 1); renderItem(); } },
    check: () => check(),
    next: () => nextItem(),
    mic: () => lessonMic(),
    'skip-speak': () => { run.done++; nextItem(); },
    m: (el) => matchTap(el.dataset.side, +el.dataset.p),
    mock: () => startMock(),
    prac: (el) => startPractice(el.dataset.kind),
    play: (el) => { say(grp.groups[grp.gi].set.lines); el.querySelector('span').textContent = 'Putar lagi'; },
    gsubmit: (el) => gsubmit(el),
    writing: () => startWriting(false),
    'w-new': () => { if (!st.draft.trim() || confirm('Ganti soal? Draf esai sekarang bakal dihapus.')) startWriting(true); },
    'w-submit': () => submitWriting(),
    speaking: () => startSpeaking(),
    'sp-say': () => { const s = ui.sp.steps[ui.sp.i]; say(s.points ? [s.q, 'You should say:', ...s.points].join(' ') : s.q); },
    'sp-mic': () => toggleSpMic(),
    'sp-next': () => spNext(),
    'quit-sp': () => { if (confirm('Keluar dari tes speaking? Jawabanmu nggak disimpan.')) home('ielts'); },
    goal: (el) => { st.goal = +el.dataset.g; save(); settings(); },
    'key-save': () => { st.key = $app.querySelector('#key').value.trim(); save(); toast(st.key ? 'Key disimpan.' : 'Key dikosongkan.'); settings(); },
    'key-del': () => { st.key = ''; save(); toast('Key dihapus.'); settings(); },
    'ai-retry': () => ui.aiRetry && ui.aiRetry(),
    level: (el) => { st.level = el.dataset.lv; save(); home('talk'); },
    talk: (el) => startTalk(el.dataset.id, el.dataset.mode),
    'home-talk': () => home('talk'),
    'talk-mic': () => talkMic(),
    'talk-send': () => { const el = $app.querySelector('#talk-in'); if (el) talkAnswer(el.value); },
    'talk-say': (el) => say(ui.talk.msgs[+el.dataset.i].text, talkRate()),
    'talk-tr': (el) => { const m = ui.talk.msgs[+el.dataset.i]; m.showTr = !m.showTr; renderTalk(); },
    'talk-sug': (el) => { const s = ui.talk.suggestions[+el.dataset.i]; const inp = $app.querySelector('#talk-in'); if (inp) inp.value = s; say(s, talkRate()); },
    'talk-hint': () => { ui.talk.hint = true; renderTalk(); },
    'talk-hint-say': () => say(ui.talk.sc.script[ui.talk.i].say[0], talkRate()),
    'talk-skip': () => { const t = ui.talk; t.msgs.push({ who: 'me', text: t.sc.script[t.i].say[0], skipped: true }); nextGuided(); },
    'talk-retry': () => replyChat(),
    'talk-end': () => endTalk(),
    'talk-quit': () => { const t = ui.talk; if (t.ended || !t.msgs.some((m) => m.who === 'me') || confirm('Keluar? Obrolan ini nggak disimpan.')) home('talk'); },
  };
  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled && ACT[el.dataset.act]) ACT[el.dataset.act](el, e);
  });
  $app.addEventListener('input', (e) => {
    if (e.target.id !== 'essay') return;
    st.draft = e.target.value;
    save();
    $app.querySelector('#wc').textContent = C.countWords(st.draft);
  });
  $app.addEventListener('change', (e) => {
    if (e.target.id === 'auto-talk') { st.autoTalk = e.target.checked; save(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'talk-in') { e.preventDefault(); ACT['talk-send'](); return; }
    if (!run || e.target.matches('input, textarea')) return;
    if (e.key === 'Enter' && !e.target.closest('button')) {
      const b = $app.querySelector('#nextBtn') || $app.querySelector('#checkBtn:not([disabled])');
      if (b) { e.preventDefault(); b.click(); }
    } else if (/^[1-9]$/.test(e.key) && run.cur.type === 'choice' && !ui.answered && +e.key <= run.cur.options.length) {
      ui.sel = +e.key - 1;
      renderItem();
    }
  });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // jalur yang ngatur scroll, bukan browser
  home('learn');
})();
