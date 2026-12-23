/* Lancar: UI. content.js dan core.js harus dimuat duluan. */
(function () {
  const C = Core;
  const { UNITS, STORIES, IELTS, TALK } = LANCAR_CONTENT;
  const esc = C.esc;
  const KEY = 'lancar.v1';
  const GEMINI_MODEL = 'gemini-3.5-flash-lite'; // 2.5-flash ditutup buat akun baru (404). Lite nggak "mikir" secara bawaan, jadi cepat; thinkingBudget ditolak (400).
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const HAS_TTS = 'speechSynthesis' in window;
  const $app = document.getElementById('app');

  const LESSONS = UNITS.flatMap((u, ui) => u.lessons.map((lesson, li) => ({ u: ui, l: li, id: `${ui}.${li}`, lesson })));
  const OFFS = [0, 46, 70, 46, 0, -46, -70, -46];

  // ---------- data tersimpan ----------
  const fresh = () => ({
    xp: 0, streak: 0, lastDay: null, daily: {}, done: {}, mistakes: [], goal: 30, ielts: [], key: '', draft: '', wPrompt: null,
    level: 'intermediate', autoTalk: true, sfx: true, engine: 'local', localModel: 'Qwen3.5-2B-q4f16_1-MLC', ollamaModel: 'qwen3.5:4b', memory: { name: '', facts: [], weak: [] },
  });
  const load = () => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode: jalan tanpa simpan */ }
    const s = Object.assign(fresh(), saved);
    if (!saved.engine) s.engine = saved.key ? 'gemini' : 'local'; // pengguna lama yang udah isi key Gemini tetap pakai Gemini
    return s;
  };
  let st = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* idem */ } };
  // Tab lain nyimpen: ambil data terbaru, biar simpanan tab ini nggak nimpa progres dari tab itu.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    st = load();
    if (!run && !grp && !ui.talk && $app.querySelector('.home')) { const y = scrollY; home(); scrollTo(0, y); }
  });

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
    book: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/></svg>',
    review: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
    target: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    keyboard: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M17 10h.01M7 14h10"/></svg>',
  };

  // ---------- suara ----------
  let voices = [];
  let idVoice = null;
  function loadVoices() {
    const rank = (v) => (/en[-_]US/i.test(v.lang) ? 2 : /en[-_]GB/i.test(v.lang) ? 1 : 0) + (/google|natural|online/i.test(v.name) ? 2 : 0);
    const all = speechSynthesis.getVoices();
    voices = all.filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
    // Balasan Nara yang berbahasa Indonesia dibaca suara Indonesia (Kokoro cuma bisa Inggris).
    const good = (v) => (/google|natural|online/i.test(v.name) ? 1 : 0);
    idVoice = all.filter((v) => /^id/i.test(v.lang)).sort((a, b) => good(b) - good(a))[0] || null;
  }
  if (HAS_TTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  // Skor: cocok jenis suaranya dulu, lalu utamakan suara Google/"Natural" (jauh lebih manusiawi daripada suara Microsoft lama).
  const voiceFor = (who) => {
    const want = who === 'M' ? /Google UK English Male|Natural.*(Guy|Davis|Andrew|Brian|Christopher|Eric)|\b(David|Mark|Daniel|George|James|Ryan)\b|\bmale/i
      : who === 'W' ? /Google US English|Google UK English Female|Natural.*(Aria|Jenny|Emma|Ava|Michelle|Sonia)|Samantha|\b(Zira|Susan|Hazel|Libby)\b|female/i : null;
    const score = (v) => (want && want.test(v.name) && !(who === 'M' && /female/i.test(v.name)) ? 10 : 0) + (/natural|online|google/i.test(v.name) ? 3 : 0) + (/en[-_]US/i.test(v.lang) ? 1 : 0);
    return voices.slice().sort((a, b) => score(b) - score(a))[0];
  };
  // Suara natural: Kokoro di laptop (voice/server.mjs). Kalau nggak nyala, pakai suara bawaan browser.
  const VOICE = 'http://localhost:8880';
  const KVOICE = { W: 'af_heart', M: 'am_michael', '': 'af_heart' };
  let kokoro = false;
  let stt = true; // Whisper di server suara buat nebak bahasa mic; mati sendiri kalau servernya versi lama
  let stopVoice = () => {};
  // Kokoro nggak punya kontrol emosi, jadi suasana kalimat dibawa lewat tempo: heboh agak cepat, prihatin agak pelan.
  const moodSpeed = (p) => (/\b(sorry|oh no|aw+|poor thing|that's (so |really )?(sad|tough|rough))\b/i.test(p) ? 0.9 : /!|^(haha|wow|no way|omg|yay|ooh)\b/i.test(p) ? 1.06 : 1);
  function hush() {
    stopVoice();
    if (HAS_TTS) speechSynthesis.cancel();
  }
  // Resolve true kalau selesai diucapkan tanpa disela ucapan lain (dipakai mode lisan otomatis).
  let sayToken = 0;
  function say(lines, rate = 1) {
    const my = ++sayToken;
    hush();
    // Dipecah per bahasa (contoh Inggris dalam kutip tetap suara Inggris), lalu per kalimat: Chrome suka motong ucapan panjang,
    // dan Kokoro bisa muter kalimat pertama selagi sisanya dibuat. Emoji dibuang.
    const parts = (typeof lines === 'string' ? [['', lines]] : lines || []).flatMap(([who, text, lang]) => C.voiceParts(text.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, ''), lang)
      .flatMap(({ text: s, lang }) => s.split(/(?<=[.!?])\s+/).filter((x) => x.trim()).map((p) => [who, p, lang])))
      // Balasan sering dibuka "Got it!" lalu kalimat panjang yang belum jadi. Dua kalimat pertama dipecah per klausa biar diamnya nggak lama.
      .flatMap(([who, p, lang], i) => (kokoro && lang === 'en' && i < 2 ? C.clauses(p) : [p]).map((c) => [who, c, lang]));
    if (!parts.length) return Promise.resolve(false);
    return speak(parts, rate, my);
  }
  async function speak(parts, rate, my) {
    const ctrl = new AbortController();
    let audio = null;
    let stopped = false;
    stopVoice = () => { stopped = true; ctrl.abort(); if (audio) audio.pause(); };
    const live = () => !stopped && my === sayToken;
    // Kalimat Inggris diminta ke Kokoro sekaligus. Server ngerjain urut, jadi kalimat pertama siap ±0,8 detik dan sisanya nyusul selagi diputar.
    const wavs = parts.map(([who, p, lang]) => (kokoro && lang === 'en' ? fetch(`${VOICE}/tts`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ text: p, voice: KVOICE[who] || KVOICE[''], speed: Math.min(1.5, Math.max(0.5, rate * moodSpeed(p))) }),
    }).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`tts ${r.status}`)))).then((b) => new Blob([C.trimWav(b, /[,;:]$/.test(p) ? 0.1 : 0.25)], { type: 'audio/wav' })) : null));
    wavs.forEach((w) => w && w.catch(() => {}));
    for (let i = 0; i < parts.length;) {
      if (wavs[i] && kokoro) {
        try {
          const blob = await wavs[i];
          if (!live()) return false;
          audio = new Audio(URL.createObjectURL(blob));
          await new Promise((ok, bad) => { audio.onended = audio.onpause = ok; audio.onerror = bad; audio.play().catch(bad); });
          URL.revokeObjectURL(audio.src);
          if (!live()) return false;
          i++;
          continue;
        } catch (e) {
          if (!live()) return false;
          // Server mati di tengah jalan → seterusnya suara browser. Diblok autoplay → cuma kalimat ini.
          if (e?.name !== 'NotAllowedError') kokoro = false;
        }
      }
      // Kalimat berikutnya yang nggak lewat Kokoro diantre sekaligus ke suara browser.
      let j = i + 1;
      while (j < parts.length && !(wavs[j] && kokoro)) j++;
      if (!(await saySynth(parts.slice(i, j), rate, my)) || !live()) return false;
      i = j;
    }
    return true;
  }
  function saySynth(parts, rate, my) {
    return new Promise((resolve) => {
      if (!HAS_TTS) return resolve(false);
      let last = null;
      let chars = 0;
      for (const [who, part, lang] of parts) {
        const u = new SpeechSynthesisUtterance(part);
        u.lang = lang === 'id' ? 'id-ID' : 'en-US';
        u.rate = rate;
        const v = lang === 'id' ? idVoice : voiceFor(who);
        if (v) u.voice = v;
        u.pitch = who === 'M' ? 0.9 : who === 'W' ? 1.1 : 1;
        speechSynthesis.speak(u);
        last = u;
        chars += part.length;
      }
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
  // Rekam mic barengan pengenal suara Chrome, buat ditanya ke Whisper (voice/server.mjs) ucapannya bahasa apa.
  function recordMic() {
    let stop = () => Promise.resolve(null);
    const ready = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then((stream) => {
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.start();
      stop = () => new Promise((ok) => {
        mr.onstop = async () => {
          stream.getTracks().forEach((x) => x.stop());
          try {
            const ctx = new AudioContext({ sampleRate: 16000 }); // decodeAudioData sekalian ngubah ke 16 kHz buat Whisper
            const buf = await ctx.decodeAudioData(await new Blob(chunks).arrayBuffer());
            ctx.close();
            ok(buf.getChannelData(0).slice(-30 * 16000));
          } catch { ok(null); }
        };
        mr.stop();
      });
    }, () => {});
    return { stop: () => ready.then(() => stop()) };
  }
  // Ucapan bahasa Indonesia → teks dari Whisper. Bahasa Inggris (atau Whisper nggak ada) → null, pakai teks Chrome.
  async function whisperId(pcm, final) {
    if (!pcm || pcm.length < 8000) return null;
    if (!final && Math.sqrt(pcm.reduce((a, x) => a + x * x, 0) / pcm.length) < 0.01) return null; // diam beneran: jangan biarin Whisper ngarang
    try {
      const r = await fetch(`${VOICE}/stt`, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: pcm, signal: AbortSignal.timeout(15000) });
      if (r.status === 404) stt = false;
      const o = r.ok ? await r.json() : {};
      return o.lang === 'id' && o.text ? o.text : null;
    } catch { return null; }
  }
  // Model Whisper dimuat pas Nara selesai nyapa, biar ucapan pertamamu nggak nunggu loading.
  const sttWarm = () => kokoro && stt && fetch(`${VOICE}/stt`, { method: 'POST', body: new Float32Array(0) }).then((r) => { if (r.status === 404) stt = false; }, () => {});
  function recognize({ continuous = false, interim = continuous, lang = 'en-US', onText, onEnd, onError }) {
    const r = new SR();
    r.lang = lang;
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
    hush();
    const r = ui.rec;
    ui.rec = null; // onEnd yang telat bakal lihat ini dan diam
    ui.afterRec = null;
    if (r) r.stop();
    ui.recording = false;
    ui.listening = false;
    closeLive(ui.talk);
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  // Efek suara benar/salah/selesai, dibangkitin langsung (tanpa file audio).
  let actx = null;
  const SFX = { ok: [660, 880], bad: [233, 196], done: [523, 659, 784, 1047] };
  function sfx(kind) {
    if (!st.sfx || !window.AudioContext) return;
    try {
      actx = actx || new AudioContext();
      SFX[kind].forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = kind === 'bad' ? 'square' : 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(kind === 'bad' ? 0.05 : 0.16, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + 0.2);
      });
    } catch { /* tanpa suara */ }
  }
  // Kemajuan misi harian (k kosong = cuma cek), kasih tahu pas misi hari ini baru beres semua.
  function quest(k, n) {
    if (C.questBump(st, C.dayStr(), k, n)) toast(`Misi hari ini beres! Penjaga streak: ${st.freeze}/${C.FREEZE_MAX}.`);
    save();
  }
  function gain(xp, k) {
    C.addXp(st, xp, C.dayStr());
    if (st.frozeUsed) { toast(`Kemarin bolong, ${st.frozeUsed} penjaga streak kepakai. Streak aman.`); delete st.frozeUsed; }
    quest(k);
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
  function questCard() {
    const day = C.dayStr();
    const rows = C.questsFor(day, st.goal).map((q) => {
      const p = C.questProg(st, day, q);
      return `<li class="${p >= q.need ? 'ok' : ''}"><div><span>${esc(q.text)}</span><small>${p}/${q.need}</small></div>
        <div class="qbar" role="progressbar" aria-label="${esc(q.text)}" aria-valuemin="0" aria-valuemax="${q.need}" aria-valuenow="${p}"><i style="width:${(p / q.need) * 100}%"></i></div></li>`;
    }).join('');
    const week = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const k = C.dayStr(d);
      return `<span class="${st.daily[k] ? 'on' : ''} ${i === 6 ? 'today' : ''}" title="${k}${st.daily[k] ? `: ${st.daily[k]} XP` : ''}">${'MSSRKJS'[d.getDay()]}</span>`;
    }).join('');
    return `<section class="card quests">
      <div class="q-head"><h2>Misi hari ini</h2><small title="Penjaga streak nutup satu hari bolong biar streak nggak putus">${I.flame} Penjaga streak ${st.freeze || 0}/${C.FREEZE_MAX}</small></div>
      <ul>${rows}</ul>
      <p class="fine">Beres semua dapat 1 penjaga streak: kalau suatu hari bolong, streak-mu tetap aman.</p>
      <div class="week" aria-label="Hari belajar seminggu terakhir">${week}</div></section>`;
  }
  function learnTab() {
    const firstOpen = LESSONS.findIndex((x) => !st.done[x.id]);
    let k = 0;
    return questCard() + UNITS.map((u, uIdx) => {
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
      const story = STORIES.find((s) => s.after === uIdx + 1);
      return `<section class="unit">
        <div class="unit-head"><div><small>Unit ${uIdx + 1} · ${doneN}/${u.lessons.length} selesai</small><h2>${esc(u.title)}</h2></div>
          <button class="chip" data-act="note" aria-expanded="false">Catatan</button></div>
        <div class="note" hidden>${u.note}</div>
        <div class="path">${nodes}${story ? storyNode(story) : ''}</div></section>`;
    }).join('');
  }
  const storyOpen = (s) => UNITS[s.after - 1].lessons.every((_, li) => st.done[`${s.after - 1}.${li}`]);
  function storyNode(s) {
    const done = !!st.done[`s${s.after}`];
    const open = done || storyOpen(s);
    return `<div class="step" style="--x:0px">
      <button class="node story ${done ? 'done' : open ? 'open' : 'locked'}" data-act="story" data-k="${STORIES.indexOf(s)}" aria-label="Cerita: ${esc(s.title)}${done ? ', selesai' : open ? '' : ', terkunci'}">${open ? I.book : I.lock}</button>
      <span class="node-title">Cerita: ${esc(s.title)}</span></div>`;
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
        <h2>Mock</h2>
        <p>Listening Part 1–4 + Reading 2 bacaan. Sekitar 37 soal, 40 menit, pembahasan di akhir.</p>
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
    run.combo = ok ? (run.combo || 0) + 1 : 0;
    sfx(ok ? 'ok' : 'bad');
    if (ok) {
      run.done++;
      quest('combo', run.combo);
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
    foot.innerHTML = `<div class="fb" role="status"><b>${ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'Belum tepat'}</b>${ok && run.combo >= 3 ? `<span class="combo">${I.flame}${run.combo} benar beruntun</span>` : ''}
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
        run.combo = 0;
        sfx('bad');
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
    hush();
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
    const day = C.dayStr();
    const before = st.daily[day] || 0;
    const perfect = !!run.lessonId && run.wrong === 0;
    const xp = perfect ? 15 : 10;
    if (run.lessonId) st.done[run.lessonId] = true;
    if (perfect && run.mode === 'lesson') quest('perfect');
    gain(xp, run.mode === 'lesson' ? 'lesson' : null);
    sfx('done');
    const acc = Math.round(((run.total - run.missed.size) / run.total) * 100);
    $app.innerHTML = `<div class="screen done">
      <div class="done-mark">${I.check}</div>
      <h1>${{ lesson: 'Pelajaran selesai!', story: 'Cerita selesai!' }[run.mode] || 'Latihan selesai!'}</h1>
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

  // ---------- cerita ----------
  // Kalimat muncul satu-satu (diketuk = lihat arti), diselingi soal yang harus dijawab benar dulu biar ceritanya lanjut.
  const STORY_NEXT = '<button class="btn primary wide" data-act="s-next" id="nextBtn">Lanjut</button>';
  function startStory(k) {
    const s = STORIES[k];
    if (!st.done[`s${s.after}`] && !storyOpen(s) && !confirm(`Cerita ini kebuka sesudah Unit ${s.after} selesai. Tetap baca sekarang?`)) return;
    stopAll();
    run = { mode: 'story', lessonId: `s${s.after}`, story: s, pos: -1, total: s.parts.filter((p) => p.q).length, wrong: 0, missed: new Set() };
    $app.innerHTML = `<div class="screen lesson story">
      <header class="lbar"><button class="icon-btn" data-act="quit" aria-label="Keluar">${I.x}</button>
        <div class="prog" role="progressbar" aria-label="Progres" aria-valuemin="0" aria-valuemax="${s.parts.length}" aria-valuenow="0"><i style="width:0%"></i></div><span></span></header>
      <section class="ex"><h1 class="head">${esc(s.title)}</h1><p class="sub">Ketuk kalimatnya buat lihat arti.</p><div class="feed" aria-live="polite"></div></section>
      <footer class="foot" id="foot">${STORY_NEXT}</footer></div>`;
    storyNext();
  }
  function storyNext() {
    const s = run.story;
    const p = s.parts[++run.pos];
    if (!p) return finishRun();
    const bar = $app.querySelector('.prog');
    bar.setAttribute('aria-valuenow', run.pos + 1);
    bar.firstElementChild.style.width = `${((run.pos + 1) / s.parts.length) * 100}%`;
    const feed = $app.querySelector('.feed');
    if (p.q) {
      feed.insertAdjacentHTML('beforeend', `<div class="s-q"><h2>${esc(p.q)}</h2>
        <div class="opts">${C.shuffle(p.o).map((o, k) => `<button class="opt" data-act="s-opt"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
        <p class="fine" role="status"></p></div>`);
      $app.querySelector('#foot').innerHTML = '';
    } else {
      const [who, en, id] = p;
      feed.insertAdjacentHTML('beforeend', `<div class="s-line ${who}">${who === 'N' ? '' : `<small>${esc(s.cast[who])}</small>`}
        <div class="bubble ${who === 'M' ? 'me' : 'ai'}"><button class="s-txt" data-act="s-tr" aria-expanded="false" lang="en">${esc(en)}</button><p class="tr" hidden>${esc(id)}</p></div>
        ${HAS_TTS ? `<button class="s-say" data-act="s-say" data-k="${run.pos}" aria-label="Putar kalimat">${I.speaker}</button>` : ''}</div>`);
      storySay(run.pos);
    }
    storyBottom();
  }
  const storySay = (k) => { const [who, en] = run.story.parts[k]; say([[who === 'N' ? '' : who, en, 'en']]); };
  const storyBottom = () => window.scrollTo({ top: document.body.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  function storyAnswer(el) {
    const p = run.story.parts[run.pos];
    const right = el.querySelector('span').textContent === p.o[0];
    const box = el.closest('.s-q');
    el.disabled = true;
    el.classList.add(right ? 'right' : 'wrong');
    sfx(right ? 'ok' : 'bad');
    box.querySelector('[role=status]').textContent = right ? p.why : 'Belum tepat, coba pilihan lain.';
    if (!right) { run.wrong++; run.missed.add(p); return; }
    box.querySelectorAll('.opt:not(.right)').forEach((x) => x.remove());
    $app.querySelector('#foot').innerHTML = STORY_NEXT;
    $app.querySelector('#nextBtn').focus({ preventScroll: true });
    storyBottom();
  }

  // ---------- IELTS listening & reading ----------
  function startGroups(mode, groups) {
    stopAll();
    grp = { mode, groups, gi: 0, results: [], checked: false };
    renderGroup();
    if (mode === 'mock') { grp.endAt = Date.now() + 40 * 60e3; timer = setInterval(tickMock, 1000); tickMock(); }
  }
  // Susunan kayak tes asli: Listening Part 1–4 berurutan, lalu Reading.
  const startMock = () => startGroups('mock', [
    ...[1, 2, 3, 4].map((p) => ({ kind: 'L', set: C.pick(IELTS.listening.filter((s) => s.part === p), 1)[0] })),
    ...C.pick(IELTS.reading, 2).map((set) => ({ kind: 'R', set })),
  ]);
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
      hush();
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
      hush();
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
    gain(grp.mode === 'mock' ? 20 : 10, 'ielts');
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
  const aiSlot = () => (aiReady()
    ? `<section class="card fb-card" id="ai"><h3>Feedback AI</h3><p class="fine">Lagi dinilai ${esc(engineName())}…</p></section>`
    : '<section class="card fb-card"><h3>Mau band per kriteria?</h3><p>Nyalakan AI lokal atau isi API key Gemini di <button class="link" data-act="settings">Pengaturan</button>. Nanti esai dan jawaban speaking dinilai per kriteria IELTS, lengkap dengan perbaikan kalimat.</p></section>');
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
  // Penilaian: jatah keluaran dibuat longgar biar feedback panjang nggak kepotong.
  const askGemini = (prompt) => callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 8192 },
  });
  const feedbackSchema = (keys) => ({
    type: 'object',
    properties: {
      bands: { type: 'object', properties: Object.fromEntries(keys.map((k) => [k, { type: 'number' }])), required: keys },
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      improve: { type: 'array', items: { type: 'string' } },
      fixes: { type: 'array', items: { type: 'object', properties: { from: { type: 'string' }, to: { type: 'string' }, why: { type: 'string' } }, required: ['from', 'to', 'why'] } },
    },
    required: ['bands', 'summary', 'strengths', 'improve', 'fixes'],
  });
  async function runAi(kind, task, text, keys, bandKey, note) {
    const box = () => $app.querySelector('#ai');
    ui.onLoad = (p) => { const b = box(); if (b) b.innerHTML = `<h3>Feedback AI</h3>${loadHtml(p)}`; };
    try {
      const prompt = C.feedbackPrompt(kind, task, text);
      const raw = st.engine === 'gemini'
        ? await askGemini(prompt)
        : await aiComplete([{ role: 'user', content: prompt }], { schema: feedbackSchema(keys), temperature: 0.2, max: 900 });
      const fb = C.parseFeedback(raw, keys);
      if (!fb) throw new Error('Format jawaban AI nggak kebaca.');
      if (bandKey) { st.ielts = [...st.ielts, { t: Date.now(), [bandKey]: fb.overall }].slice(-60); save(); }
      if (box()) box().innerHTML = aiHtml(fb, keys, note);
    } catch (e) {
      ui.aiRetry = () => { if (box()) box().innerHTML = `<h3>Feedback AI</h3><p class="fine">Lagi dinilai ${esc(engineName())}…</p>`; runAi(kind, task, text, keys, bandKey, note); };
      if (box()) box().innerHTML = `<h3>Feedback AI</h3><p class="warn">${esc(friendlyAiError(e))}</p><button class="btn" data-act="ai-retry">Coba lagi</button>`;
    }
  }

  // ---------- mesin AI lokal: model terbuka jalan di GPU lewat WebGPU (WebLLM) ----------
  const WEBLLM_URL = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.88/+esm';
  const LOCAL_MODELS = [
    { id: 'Qwen3.5-2B-q4f16_1-MLC', name: 'Ringan', size: '1,1 GB', hint: 'Laptop biasa dan HP Android yang cukup kuat.' },
    { id: 'Qwen3.5-4B-q4f16_1-MLC', name: 'Pintar', size: '2,4 GB', hint: 'Lebih akurat. Butuh GPU dengan memori ±4 GB (laptop gaming).' },
  ];
  const HAS_GPU = 'gpu' in navigator;
  // Punya WebGPU belum tentu dapat GPU: habis GPU nge-hang, Chrome bisa balikin adapter null.
  let gpuOk = HAS_GPU ? null : false;
  const gpuCheck = HAS_GPU ? navigator.gpu.requestAdapter().then((a) => { gpuOk = !!a; }, () => { gpuOk = false; }) : Promise.resolve();
  const OLLAMA = 'http://localhost:11434';
  const localModel = () => LOCAL_MODELS.find((m) => m.id === st.localModel) || LOCAL_MODELS[0];
  const aiReady = () => (st.engine === 'gemini' ? !!st.key : st.engine === 'ollama' ? true : gpuOk !== false);
  const engineName = () => (st.engine === 'gemini' ? 'Gemini' : st.engine === 'ollama' ? `Ollama ${st.ollamaModel}` : `AI lokal ${localModel().name}`);
  // Ollama: model yang sudah terpasang di laptop, jalan di GPU NVIDIA lewat CUDA.
  // Harus sama di semua panggilan, kalau beda Ollama muat ulang model (±10 detik).
  // num_gpu 99 = semua lapisan di GPU: 11,7 → 38 token/detik di GTX 1650 4 GB. num_batch kecil = cek grammar cepat berhenti kalau user bales.
  // shortcut: cuma buat qwen3.5 2B/4B yang udah diukur muat di 4 GB; model lain ikut pembagian otomatis Ollama.
  const ollamaOpts = (o) => ({ num_ctx: 4096, num_batch: 128, ...(/^qwen3\.5:[24]b/.test(st.ollamaModel) && { num_gpu: 99 }), ...o });
  async function ollamaComplete(messages, { schema, temperature = 0.7, max = 300, signal } = {}) {
    let r;
    try {
      r = await fetch(`${OLLAMA}/api/chat`, {
        method: 'POST',
        signal,
        body: JSON.stringify({ model: st.ollamaModel, stream: false, think: false, format: schema, keep_alive: '30m', options: ollamaOpts({ temperature, num_predict: max }), messages }),
      });
    } catch (e) { if (e.name === 'AbortError') throw e; throw new Error('NO_OLLAMA'); }
    if (!r.ok) throw new Error(`Ollama nolak (${r.status}): ${(await r.text()).slice(0, 160)}`);
    const d = await r.json();
    return (d.message && d.message.content) || '';
  }
  const memoryOf = (sc) => (sc.id === 'buddy' ? C.memoryText(st.memory) : '');
  // Prompt karakter buat AI lokal. Dipakai balasan dan pemanasan: awalan yang persis sama nggak dihitung ulang sama Ollama.
  const leanStart = (sc) => [{ role: 'system', content: C.chatSystem(sc, st.level, { withCorrection: false, memory: memoryOf(sc), lean: true }) }, { role: 'user', content: '(The chat starts.)' }];
  // Muat model + karakter ke GPU duluan biar balasan pertama nggak nunggu loading.
  const ollamaWarm = (sc) => fetch(`${OLLAMA}/api/chat`, { method: 'POST', body: JSON.stringify({ model: st.ollamaModel, stream: false, think: false, keep_alive: '30m', options: ollamaOpts({ num_predict: 1 }), messages: leanStart(sc) }) }).catch(() => {});
  // Situs online ke Ollama di laptop: Chrome nanya izin sekali, dan fetch menggantung sampai pop-up-nya dijawab.
  const loopbackState = async () => (['localhost', '127.0.0.1'].includes(location.hostname) ? 'granted'
    : (await navigator.permissions?.query({ name: 'loopback-network' }).catch(() => null))?.state);
  const needsAllow = async () => (await loopbackState()) === 'prompt';
  // Server suara dicek cuma kalau akses ke laptop udah diizinkan, biar pengunjung lain nggak dapat pop-up izin.
  loopbackState().then((x) => x === 'granted' && fetch(`${VOICE}/health`)).then((r) => { kokoro = !!r?.ok; }, () => {});
  const ALLOW_HINT = 'Tinggal satu langkah: Chrome lagi nanya izin akses ke aplikasi di laptop ini. Klik Izinkan di pop-up dekat address bar. Nggak kelihatan? Klik ikon di kiri alamat situs, lalu nyalakan izinnya.';
  // Chrome juga ngeblok sendiri kalau pop-up-nya beberapa kali ditutup tanpa dijawab.
  const BLOCKED_HINT = 'Chrome lagi ngeblok situs ini buat akses Ollama di laptop. Klik ikon di kiri alamat situs, nyalakan izin akses aplikasi/jaringan lokal di perangkat ini, lalu muat ulang halaman.';
  const ollamaError = async () => ((await loopbackState()) === 'denied' ? BLOCKED_HINT : friendlyAiError(new Error('NO_OLLAMA')));
  // Gemini dipakai buat tugas teks yang sama kayak AI lokal (koreksi, terjemahan, contoh jawaban) waktu ngobrol lewat Gemini Live.
  const geminiComplete = (messages, { temperature = 0.7, max = 300 } = {}) => callGemini({
    ...(messages[0].role === 'system' && { systemInstruction: { parts: [{ text: messages[0].content }] } }),
    contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    generationConfig: { responseMimeType: 'application/json', temperature, maxOutputTokens: max + 200 },
  });
  const aiComplete = (messages, opts) => (st.engine === 'gemini' ? geminiComplete(messages, opts) : st.engine === 'ollama' ? ollamaComplete(messages, opts) : localComplete(messages, opts));
  const local = { engine: null, id: null, loading: null, progress: null, queue: Promise.resolve() };
  let webllmMod = null;
  const webllm = async () => (webllmMod = webllmMod || await import(WEBLLM_URL));
  // Model belum ada di perangkat → tanya dulu sebelum download (bisa 1–2 GB, jangan sampai makan kuota HP diam-diam).
  let downloadOk = false;
  async function confirmDownload(lib, m) {
    if (downloadOk || await lib.hasModelInCache(m.id)) return;
    if (!confirm(`AI di browser perlu download model ${m.name} sekali (±${m.size}), habis itu jalan offline.\n\nDownload sekarang? Sebaiknya pakai Wi-Fi.\n\nKalau nggak mau download, batalkan lalu pilih Gemini di Pengaturan.`)) throw new Error('DOWNLOAD_DECLINED');
    downloadOk = true;
  }
  function loadLocal(ask = true) {
    const id = localModel().id;
    if (local.engine && local.id === id) return Promise.resolve(local.engine);
    if (local.loading && local.id === id) return local.loading;
    if (!HAS_GPU) return Promise.reject(new Error('NO_GPU'));
    local.id = id;
    local.loading = (async () => {
      await gpuCheck;
      if (!gpuOk) throw new Error('NO_ADAPTER');
      try { await navigator.storage?.persist?.(); } catch { /* boleh gagal: cuma minta browser nggak menghapus model */ }
      const lib = await webllm();
      if (ask) await confirmDownload(lib, localModel());
      if (local.engine) { try { await local.engine.unload(); } catch { /* sudah lepas */ } local.engine = null; }
      const eng = await lib.CreateMLCEngine(id, { initProgressCallback: (p) => { local.progress = p; if (ui.onLoad) ui.onLoad(p); } });
      local.engine = eng;
      local.progress = null;
      return eng;
    })();
    local.loading.catch(() => { local.loading = null; local.id = null; local.progress = null; });
    return local.loading;
  }
  // Satu GPU = satu permintaan sekali jalan, jadi semua panggilan diantrikan.
  function localComplete(messages, { schema, temperature = 0.7, max = 300 } = {}) {
    const job = local.queue.then(async () => {
      const eng = await loadLocal();
      try {
        const r = await eng.chat.completions.create({
          messages, temperature, max_tokens: max,
          response_format: schema ? { type: 'json_object', schema: JSON.stringify(schema) } : undefined,
          extra_body: { enable_thinking: false }, // Qwen 3.5: langsung jawab tanpa "mikir" biar cepat
        });
        return r.choices[0].message.content || '';
      } catch (e) {
        // GPU ke-reset Windows (kerja kelamaan) → mesin mati; muat ulang di permintaan berikutnya.
        if (/device|lost|deleted object|GrammarMatcher|not loaded/i.test(String(e && e.message))) { local.engine = null; local.id = null; local.loading = null; throw new Error('GPU_LOST'); }
        throw e;
      }
    });
    local.queue = job.catch(() => {});
    return job;
  }
  function friendlyAiError(e) {
    const m = String((e && e.message) || e);
    if (m === 'NO_GPU') return 'Browser ini belum mendukung WebGPU, jadi AI lokal nggak bisa jalan. Pakai Chrome terbaru di laptop atau Android, atau ganti ke Gemini di Pengaturan.';
    if (m === 'NO_ADAPTER' || /compatible GPU|WebGPU is not supported/i.test(m)) return 'Chrome lagi nggak ngasih akses GPU buat AI di browser (biasanya habis GPU bawaan sempat nge-hang). Di laptop: pakai mesin "Laptop (Ollama)". Di HP: pakai Gemini. Mau coba AI di browser lagi? Tutup lalu buka ulang Chrome.';
    if (m === 'DOWNLOAD_DECLINED') return 'Download dibatalkan. Kalau nggak mau download, pilih Gemini (online, tanpa download) atau Laptop (Ollama) di Pengaturan.';
    if (m === 'GPU_LOST') return 'GPU di browser ini nge-hang (biasanya karena Chrome pakai GPU bawaan yang lemah). Di laptop: pilih mesin "Laptop (Ollama)" di Pengaturan, atau set Chrome pakai GPU NVIDIA di Windows (Settings → Display → Graphics → Chrome → High performance).';
    if (m === 'NO_OLLAMA') return `Ollama nggak kebaca di ${OLLAMA}. Pastikan Ollama nyala. Kalau Chrome nanya izin akses ke aplikasi/perangkat di laptop ini, pilih Izinkan (ikon di kiri address bar kalau terlewat). Dari situs selain meicheln.github.io dan localhost, Ollama juga perlu diizinkan lewat OLLAMA_ORIGINS.`;
    if (/memory|OOM|device (was )?lost|allocation/i.test(m)) return 'Memori GPU nggak cukup buat model ini. Pilih model Ringan di Pengaturan, atau tutup tab lain yang berat.';
    if (/fetch|network|Failed to load/i.test(m)) return 'Download model gagal. Cek koneksi internet, lalu coba lagi (yang udah ke-download nggak hilang).';
    return m;
  }
  const loadHtml = (p) => {
    const pct = Math.round(((p && p.progress) || 0) * 100);
    const mb = ((p && p.text) || '').match(/(\d+)\s*MB/);
    return `<p class="fine">Nyiapin AI lokal ${esc(localModel().name)}… <b>${pct}%</b>${mb ? ` (${mb[1]} MB)` : ''}. Pertama kali download ±${esc(localModel().size)}, habis itu langsung jalan.</p>
      <div class="prog" role="progressbar" aria-label="Nyiapin AI lokal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>`;
  };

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
    gain(10, 'ielts');
    save();
    if (aiReady()) runAi('writing', IELTS.writing[st.wPrompt], text, ['TR', 'CC', 'LR', 'GRA'], 'W');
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
    hush();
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
    gain(10, 'ielts');
    save();
    const test = sp.answers.map((x, i) => `Q${i + 1} (Part ${x.part}): ${x.q}\nA: ${x.text || '(no answer)'}`).join('\n\n');
    $app.innerHTML = `<div class="screen result">
      <header class="lbar"><button class="icon-btn" data-act="home-ielts" aria-label="Tutup">${I.x}</button><div class="gtitle">Feedback speaking<small>+10 XP</small></div><span></span></header>
      <section class="gbody">${basicFeedback(C.analyzeSpeaking(sp.answers), 'speaking')}${aiSlot()}
        <details class="script"><summary>Transkrip jawabanmu</summary>${sp.answers.map((x) => `<p lang="en"><b>${esc(x.q)}</b><br>${esc(x.text || '—')}</p>`).join('')}</details></section>
      <footer class="foot"><button class="btn primary wide" data-act="home-ielts">Kembali</button></footer></div>`;
    window.scrollTo(0, 0);
    if (aiReady()) runAi('speaking', '', test, ['FC', 'LR', 'GRA'], 'S', 'Pronunciation tidak dinilai karena cuma dari transkrip.');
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
  // Skema JSON untuk AI lokal (WebLLM memaksa keluaran mengikuti skema ini).
  // AI lokal cuma nulis balasan (3× lebih cepat); terjemahan & saran dibuat terpisah kalau diminta.
  const REPLY_SCHEMA = { type: 'object', properties: { reply: { type: 'string' } }, required: ['reply'] };
  const TR_SCHEMA = { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] };
  const SUG_SCHEMA = { type: 'object', properties: { suggestions: { type: 'array', items: { type: 'string' } } }, required: ['suggestions'] };
  const GRAMMAR_SCHEMA = { type: 'object', properties: { ok: { type: 'boolean' }, better: { type: 'string' }, note: { type: 'string' } }, required: ['ok', 'better', 'note'] };
  const MEMORY_SCHEMA = { type: 'object', properties: { name: { type: 'string' }, facts: { type: 'array', items: { type: 'string' } } }, required: ['name', 'facts'] };
  const NUDGES = [
    ['Take your time, no rush! Just say anything.', 'Santai aja, nggak usah buru-buru. Ngomong apa aja.'],
    ['Hellooo? You still there? Even one word is fine!', 'Halooo? Masih di situ? Satu kata juga nggak apa-apa!'],
    ["It's okay to make mistakes. Just give it a try!", 'Salah juga nggak apa-apa kok. Coba aja!'],
  ];
  const talkRate = () => (st.level === 'beginner' ? 0.85 : 1);
  const voiceOf = (t) => (t.sc.id === 'buddy' ? 'W' : '');
  const partnerName = (t) => (t.sc.id === 'buddy' ? 'Nara' : 'Dia');
  const avatarHtml = (mood, cls = '') => `<div class="avatar ${cls}" data-mood="${mood}" aria-hidden="true"><div class="face"><i class="eye"></i><i class="eye"></i><b class="mouth"></b></div></div>`;
  function talkTab() {
    const lv = Object.entries(LEVEL_LABEL).map(([k, v]) => `<button class="chip ${st.level === k ? 'on' : ''}" data-act="level" data-lv="${k}" aria-pressed="${st.level === k}">${v}</button>`).join('');
    const mem = st.memory || {};
    const firstLoad = st.engine !== 'local' || local.engine ? '' : gpuOk === false ? ' AI di browser nggak bisa jalan di perangkat ini, ganti ke Laptop (Ollama) atau Gemini.' : ` Pertama kali perlu download model (±${localModel().size}). Di HP, Gemini lebih praktis karena tanpa download.`;
    return `<section class="card buddy-card">
        <div class="buddy-head">${avatarHtml('idle', 'small')}<div><h2>Nara</h2><p>Teman ngobrol bahasa Inggris. Santai, ngomong apa aja, dikoreksi pelan-pelan.${mem.name ? ` Nara ingat kamu, ${esc(mem.name)}.` : ''}</p></div></div>
        <button class="btn primary wide" data-act="talk" data-id="buddy" data-mode="ai">Mulai ngobrol</button>
        <p class="fine">Pakai ${esc(liveOn() ? 'Gemini Live' : engineName())}.${firstLoad} <button class="link" data-act="settings">Ganti</button></p>
      </section>
      <section class="card">
        <h2>Roleplay</h2>
        <p><b>Terpandu</b>: tiap giliran ada tugas dan ucapanmu dicocokkan, jalan tanpa AI. <b>Ngobrol AI</b>: bebas ngobrol pakai suara, tiap kalimat dikoreksi.</p>
        <div class="seg" role="group" aria-label="Level bahasa">${lv}</div>
        ${SR ? '' : '<p class="fine warn">Browser ini nggak punya pengenal suara. Pakai Chrome biar bisa ngomong. Di sini kamu masih bisa ngetik.</p>'}
      </section>
      ${TALK.map((sc) => `<section class="card scen">
        <h3>${esc(sc.title)}</h3><p>${esc(sc.desc)}</p>
        <div class="row">${sc.script ? `<button class="btn" data-act="talk" data-id="${sc.id}" data-mode="guided">Terpandu</button>` : ''}<button class="btn primary" data-act="talk" data-id="${sc.id}" data-mode="ai">Ngobrol AI</button></div>
      </section>`).join('')}`;
  }
  function startTalk(id, mode) {
    const sc = id === 'buddy' ? { ...C.BUDDY, opener: C.buddyOpener(st.memory) } : TALK.find((x) => x.id === id);
    if (mode === 'ai' && !aiReady()) {
      toast(st.engine === 'gemini' ? 'Isi API key Gemini dulu di Pengaturan.' : 'AI di browser nggak bisa jalan di sini. Pilih "Laptop (Ollama)" atau Gemini.');
      return settings();
    }
    stopAll();
    const t = ui.talk = {
      sc, mode, msgs: [{ who: 'ai', text: sc.opener }], i: 0, good: 0, tries: 0, hint: false, busy: false, ended: false,
      suggestions: [], corrections: [], err: '', retry: false, loading: null, started: Date.now(), turns: [], silent: 0, silences: 0, typing: !SR,
    };
    ui.mood = 'idle';
    if (mode === 'ai' && liveOn()) { t.msgs = []; rerender(); startLive(t); return; } // Nara nyapa sendiri lewat suara
    if (mode === 'ai' && st.engine === 'local' && !(local.engine && local.id === localModel().id)) {
      t.loading = local.progress || { progress: 0 };
      ui.onLoad = (p) => { if (t !== ui.talk || !t.loading) return; t.loading = p; const el = $app.querySelector('#loadbox'); if (el) el.innerHTML = loadHtml(p); };
      rerender();
      loadLocal().then(() => { if (t !== ui.talk) return; t.loading = null; rerender(); speakThenListen(sc.opener); })
        .catch((e) => { if (t !== ui.talk) return; t.loading = null; t.err = friendlyAiError(e); t.engineErr = true; rerender(); });
      return;
    }
    if (mode === 'ai' && st.engine === 'ollama') { startOllama(t); return; }
    rerender();
    speakThenListen(sc.opener);
  }
  // Pastikan Ollama kejangkau sebelum Nara nyapa, biar user nggak ngomong panjang dulu baru ketahuan error.
  async function startOllama(t) {
    if (await needsAllow()) Object.assign(t, { busy: true, err: ALLOW_HINT, engineErr: true });
    if (t !== ui.talk) return;
    rerender();
    const ok = await fetch(`${OLLAMA}/api/tags`).then((r) => r.ok, () => false);
    if (t !== ui.talk) return;
    if (t.busy || !ok) {
      Object.assign(t, { busy: false, err: ok ? '' : await ollamaError(), engineErr: !ok });
      rerender();
    }
    if (!ok) return;
    ollamaWarm(t.sc);
    speakThenListen(t.sc.opener);
  }
  const rerender = () => { if (ui.talk) (ui.talk.mode === 'ai' ? renderVoice : renderTalk)(); };
  // Boleh gambar ulang? Pas mic Chrome lagi dengerin jangan (teks berjalannya kehapus). Mic Gemini Live aman: teksnya digambar lagi.
  const calm = () => !ui.rec || !!ui.rec.live;
  const moodText = (t, m) => (t.busy && t.engineErr ? 'Nunggu izin dari Chrome…' : t.live && !t.live.started && !t.err ? 'Nyambung ke Gemini Live…' : {
    speaking: `${partnerName(t)} lagi ngomong…`,
    listening: t.micId ? 'Tanya aja pakai bahasa Indonesia…' : 'Giliran kamu, ngomong aja…',
    thinking: `${partnerName(t)} lagi mikir…`,
  }[m] || (t.ended ? 'Obrolan selesai.' : t.engineErr ? 'Nara belum bisa jawab, cek pesan di bawah.' : SR ? (st.autoTalk ? 'Siap dengerin kamu.' : 'Ketuk mic buat ngomong.') : 'Ketik balasanmu.'));
  function setMood(m) {
    ui.mood = m;
    const av = $app.querySelector('.stage .avatar');
    if (av) av.dataset.mood = m;
    const s = $app.querySelector('#mood-text');
    if (s && ui.talk) s.textContent = moodText(ui.talk, m);
  }
  // Mode lisan otomatis (bebas tangan): begitu lawan bicara selesai ngomong, mic langsung nyala.
  async function speakThenListen(text, lang) {
    const t = ui.talk;
    setMood('speaking');
    const fresh = await say([[voiceOf(t), text, lang]], talkRate());
    if (t !== ui.talk) return;
    if (t.mode === 'ai') sttWarm(); // sesudah Nara ngomong: kalau barengan, sapaan pertamanya telat karena rebutan CPU
    setMood(t.busy ? 'thinking' : 'idle');
    if (fresh && st.autoTalk && SR && !t.ended && !t.busy && !ui.rec && !t.loading) talkMic();
  }
  const lng = (s) => (C.isIndo(s) ? 'id' : 'en');
  const langOf = (m) => m.lang || lng(m.text); // balasan Nara bawa bahasanya sendiri (lihat replyChat)
  const corrHtml = (m) => (m.corr ? `<div class="corr"><b>Lebih natural:</b> <span lang="en">${esc(m.corr.better)}</span>${m.corr.note ? `<small>${esc(m.corr.note)}</small>` : ''}</div>` : '');
  const bubbleHtml = (m, i) => (m.who === 'ai'
    ? `<div class="bubble ai"><p lang="${langOf(m)}">${esc(m.text)}</p>
        <div class="bub-tools">${HAS_TTS ? `<button data-act="talk-say" data-i="${i}" aria-label="Putar lagi">${I.speaker}</button>` : ''}${m.tr && langOf(m) === 'en' ? `<button class="link" data-act="talk-tr" data-i="${i}">${m.showTr ? 'Tutup terjemahan' : 'Terjemahan'}</button>` : ''}</div>
        ${m.showTr ? `<p class="tr">${esc(m.tr)}</p>` : ''}</div>`
    : `<div class="bubble me ${m.skipped ? 'skip' : m.ok === true ? 'hit' : m.ok === false ? 'miss' : ''}"><p lang="${langOf(m)}">${esc(m.text)}</p></div>${corrHtml(m)}`);
  const errHtml = (t) => (t.err ? `<p class="talk-err" role="status">${esc(t.err)}${t.retry ? ' <button class="link" data-act="talk-retry">Coba lagi</button>' : ''}${t.engineErr ? ' <button class="link" data-act="settings">Ganti mesin AI</button>' : ''}</p>` : '');
  const inputHtml = (t) => `<div class="inputrow">
      <input id="talk-in" lang="en" autocomplete="off" spellcheck="false" placeholder="${SR ? 'Ketik kalau lagi nggak bisa ngomong…' : 'Ketik balasanmu…'}" aria-label="Balasanmu" ${t.busy ? 'disabled' : ''}>
      <button class="send" data-act="talk-send" aria-label="Kirim" ${t.busy ? 'disabled' : ''}>${I.send}</button></div>`;
  // Layar suara (ala tutor suara GoPrep): karakter di tengah, teks berjalan, mic besar.
  function renderVoice() {
    const t = ui.talk;
    const mood = t.loading ? 'thinking' : ui.rec ? 'listening' : t.busy ? 'thinking' : ui.mood || 'idle';
    const recent = t.msgs.map((m, i) => ({ m, i })).slice(-2);
    const caps = recent.map(({ m, i }) => (m.who === 'ai'
      ? `<div class="cap them"><b>${esc(partnerName(t) === 'Dia' ? t.sc.title : 'Nara')}</b><p lang="${langOf(m)}"${m.live ? ' id="live-ai"' : ''}>${esc(m.text)}</p>
          <div class="bub-tools">${HAS_TTS ? `<button data-act="talk-say" data-i="${i}" aria-label="Putar lagi">${I.speaker}</button>` : ''}${!m.live && langOf(m) === 'en' ? `<button class="link" data-act="talk-tr" data-i="${i}" ${m.trLoading ? 'disabled' : ''}>${m.trLoading ? 'Nerjemahin…' : m.showTr ? 'Tutup terjemahan' : 'Terjemahan'}</button>` : ''}</div>
          ${m.showTr && m.tr ? `<p class="tr">${esc(m.tr)}</p>` : ''}</div>`
      : `<div class="cap me"><b>Kamu</b><p lang="${langOf(m)}">${esc(m.text)}</p></div>${corrHtml(m)}`)).join('');
    const sugs = t.suggestions.length && !t.ended && !t.busy
      ? `<div class="sugs" aria-label="Contoh jawaban">${t.suggestions.map((s, i) => `<button class="chip" lang="en" data-act="talk-sug" data-i="${i}">${esc(s)}</button>`).join('')}</div>`
      : !t.ended && !t.busy && !t.loading && (st.engine !== 'gemini' || t.live) && t.msgs.length
        ? `<div class="sugs"><button class="chip" data-act="talk-suggest" ${t.sugLoading ? 'disabled' : ''}>${t.sugLoading ? 'Nyari contoh jawaban…' : 'Bingung jawab apa? Kasih contoh'}</button></div>` : '';
    const bar = t.ended
      ? '<button class="btn primary wide" data-act="talk-end">Lihat hasil</button>'
      : `${sugs}${errHtml(t)}${t.typing ? inputHtml(t) : ''}
        <div class="ctrl">
          <div class="ctrl-l"><button class="icon-btn kb ${t.typing ? 'on' : ''}" data-act="talk-type" aria-label="${t.typing ? 'Tutup papan ketik' : 'Ketik'}" aria-pressed="${t.typing}">${I.keyboard}</button>
            ${SR && !t.live ? `<button class="chip lang ${t.micId ? 'on' : ''}" data-act="talk-lang" aria-pressed="${!!t.micId}" aria-label="${t.micId ? 'Mic dengerin bahasa Indonesia buat sekali ngomong. Ketuk buat batal.' : 'Mic dengerin bahasa Inggris. Ketuk buat nanya pakai bahasa Indonesia.'}">${t.micId ? 'ID' : 'EN'}</button>` : ''}</div>
          ${SR || t.live ? `<button class="mic-big ${ui.rec ? 'rec' : ''}" data-act="talk-mic" aria-label="${ui.rec ? 'Stop' : 'Bicara'}" ${t.busy || t.loading || (t.live && !t.live.ready) ? 'disabled' : ''}>${I.mic}</button>` : '<span></span>'}
          ${t.live || (SR && HAS_TTS) ? `<button class="chip ${st.autoTalk ? 'on' : ''}" data-act="talk-hands" aria-pressed="${st.autoTalk}">${st.autoTalk ? 'Bebas tangan' : 'Tekan bicara'}</button>` : '<span></span>'}
        </div>`;
    const heard = t.live && !t.live.me ? t.live.inText.trim() : ''; // ucapanmu yang lagi ditranskrip Gemini
    const logOpen = !!$app.querySelector('.voice details.log[open]'); // gambar ulang jangan nutup "Semua obrolan"
    $app.innerHTML = `<div class="screen voice">
      <header class="lbar"><button class="icon-btn" data-act="talk-quit" aria-label="Keluar">${I.x}</button>
        <div class="gtitle">${esc(t.sc.title)}<small>${esc(t.live ? 'Gemini Live' : engineName())} · ${LEVEL_LABEL[st.level]}</small></div>
        ${t.ended || t.loading ? '<span></span>' : '<button class="chip" data-act="talk-end">Selesai</button>'}</header>
      <section class="stage">
        ${avatarHtml(mood)}
        <p class="mood" id="mood-text" role="status">${t.loading ? 'Nyiapin AI lokal…' : moodText(t, mood)}</p>
        ${t.loading ? `<div class="loadbox" id="loadbox">${loadHtml(t.loading)}</div>` : `<div class="caps">${caps}<div class="cap me live" ${heard ? '' : 'hidden'}><b>Kamu</b><p lang="en" id="live">${esc(heard)}</p></div></div>`}
        ${t.msgs.length > 2 ? `<details class="script log" ${logOpen ? 'open' : ''}><summary>Semua obrolan (${t.msgs.length})</summary><div class="msgs">${t.msgs.map(bubbleHtml).join('')}</div></details>` : ''}
      </section>
      <footer class="voicebar">${bar}</footer></div>`;
    if (t.typing && !ui.rec) { const el = $app.querySelector('#talk-in'); if (el && !SR) el.focus(); }
  }
  // Layar chat untuk mode terpandu (tugas per giliran).
  function renderTalk() {
    const t = ui.talk;
    const turn = !t.ended ? t.sc.script[t.i] : null;
    const task = turn ? `<div class="task-card"><p><b>Tugasmu:</b> ${esc(turn.task)}</p>
        ${t.hint ? `<p class="hint">Contoh: <span lang="en">${esc(turn.say[0])}</span>${HAS_TTS ? ' <button class="link" data-act="talk-hint-say">Dengar</button>' : ''}</p>` : ''}
        <div class="row">${t.hint ? '' : '<button class="link" data-act="talk-hint">Lihat contoh</button>'}${t.tries ? '<button class="link" data-act="talk-skip">Lewati</button>' : ''}</div></div>` : '';
    const bar = t.ended
      ? '<button class="btn primary wide" data-act="talk-end">Lihat hasil</button>'
      : `${task}${errHtml(t)}
        <div class="inputrow">
          ${SR ? `<button class="mic-sm ${ui.rec ? 'rec' : ''}" data-act="talk-mic" aria-label="${ui.rec ? 'Stop' : 'Bicara'}">${I.mic}</button>` : ''}
          <input id="talk-in" lang="en" autocomplete="off" spellcheck="false" placeholder="${ui.rec ? 'Mendengarkan…' : SR ? 'Ngomong atau ketik…' : 'Ketik jawabanmu…'}" aria-label="Jawabanmu">
          <button class="send" data-act="talk-send" aria-label="Kirim">${I.send}</button>
        </div>
        ${SR && HAS_TTS ? `<label class="auto"><input type="checkbox" id="auto-talk" ${st.autoTalk ? 'checked' : ''}> Mode lisan otomatis: mic nyala sendiri habis lawan bicara ngomong</label>` : ''}`;
    $app.innerHTML = `<div class="screen chat">
      <header class="lbar"><button class="icon-btn" data-act="talk-quit" aria-label="Keluar">${I.x}</button>
        <div class="gtitle">${esc(t.sc.title)}<small>Terpandu · ${Math.min(t.i + 1, t.sc.script.length)}/${t.sc.script.length}</small></div><span></span></header>
      <section class="msgs">${t.msgs.map(bubbleHtml).join('')}</section>
      <footer class="talkbar">${bar}</footer></div>`;
    window.scrollTo(0, document.body.scrollHeight);
  }
  // ---------- Gemini Live: Nara dengerin, mikir, dan ngomong langsung (dua bahasa, satu suara, kayak telepon) ----------
  const LIVE_MODEL = 'gemini-4-live';
  const LIVE_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';
  const HAS_LIVE = !!(window.WebSocket && window.AudioWorkletNode && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  let liveBroken = false; // Live belum pernah bisa nyambung sejak halaman dibuka → pakai Gemini biasa
  const liveOn = () => st.engine === 'gemini' && !!st.key && HAS_LIVE && !liveBroken;
  // inputs[0] = saluran-saluran mic; yang dikirim saluran pertama (mono).
  const MIC_WORKLET = "registerProcessor('mic', class extends AudioWorkletProcessor { process([chans]) { if (chans && chans[0]) this.port.postMessage(chans[0].slice(0)); return true; } });";
  const LIVE_NUDGE = '(Your friend has been quiet for a while. Encourage them gently in one short sentence.)';
  const liveSend = (L, msg) => { if (L.ready && L.ws.readyState === 1) L.ws.send(JSON.stringify(msg)); };
  const liveText = (L, text) => liveSend(L, { clientContent: { turns: [{ role: 'user', parts: [{ text }] }], turnComplete: true } });
  const liveError = (e) => {
    const r = (e && e.reason) || '';
    return /api.?key|permission/i.test(r) ? 'API key Gemini ditolak. Cek lagi di Pengaturan.'
      : /quota|exhaust/i.test(r) ? 'Jatah gratis Gemini lagi habis. Coba lagi nanti, atau ganti ke Ollama.'
        : `Gemini Live nggak nyambung${r ? ` (${r})` : e && e.code ? ` (kode ${e.code})` : ''}.`;
  };
  async function startLive(t) {
    const L = t.live = { ready: false, open: false, skip: false, srcs: [], until: 0, inText: '', inLang: '', me: null, ai: null, fails: 0, handle: '' };
    t.liveLost = false;
    try {
      L.ctx = new AudioContext({ sampleRate: 24000 }); // suara Gemini 24 kHz; mic dikirim di rate yang sama, server yang nyesuain
      L.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (L.closed) return closeLive(t);
      await L.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([MIC_WORKLET], { type: 'text/javascript' })));
      if (L.closed) return closeLive(t);
      const node = new AudioWorkletNode(L.ctx, 'mic');
      L.ctx.createMediaStreamSource(L.stream).connect(node);
      node.connect(L.ctx.destination); // keluarannya hening; disambung biar Chrome tetap ngejalanin node-nya
      let parts = [];
      let n = 0;
      node.port.onmessage = ({ data }) => {
        if (!L.open) { parts = []; n = 0; return; }
        if (data.reduce((a, x) => a + x * x, 0) / data.length > 1e-4) { L.heardAt = Date.now(); L.talkFrom = L.talkFrom || L.heardAt; } // ada suara: buat tempo & nentuin kamu diam
        parts.push(data);
        n += data.length;
        if (n < 2400) return; // dikirim tiap ±100 ms
        const all = new Float32Array(n);
        let o = 0;
        for (const p of parts) { all.set(p, o); o += p.length; }
        parts = [];
        n = 0;
        liveSend(L, { realtimeInput: { audio: { data: C.pcmToB64(all), mimeType: `audio/pcm;rate=${L.ctx.sampleRate}` } } });
      };
    } catch (e) {
      closeLive(t);
      if (t !== ui.talk) return;
      t.live = null;
      t.err = e && e.name === 'NotAllowedError' ? MIC_ERR['not-allowed'] : MIC_ERR['audio-capture'];
      return rerender();
    }
    L.tick = setInterval(() => liveTick(t), 1000);
    liveConnect(t);
  }
  function closeLive(t) {
    const L = t && t.live;
    if (!L) return;
    L.closed = true;
    clearInterval(L.tick);
    liveStopAudio(L);
    if (L.ws) { L.ws.onclose = null; try { L.ws.close(); } catch { /* udah ketutup */ } }
    if (L.stream) L.stream.getTracks().forEach((x) => x.stop());
    if (L.ctx && L.ctx.state !== 'closed') L.ctx.close();
  }
  const liveSetup = (t) => {
    const L = t.live;
    return {
      model: `models/${LIVE_MODEL}`,
      generationConfig: { responseModalities: ['AUDIO'], ...(!L.lite && t.sc.id === 'buddy' && { speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Leda' } } } }) },
      systemInstruction: { parts: [{ text: C.liveSystem(t.sc, st.level, memoryOf(t.sc)) }] },
      // VERBATIM: ucapanmu ditulis apa adanya (grammar yang salah nggak dirapiin), biar bisa dikoreksi.
      inputAudioTranscription: L.lite ? {} : { mode: 'VERBATIM' },
      outputAudioTranscription: {},
      ...(!L.lite && {
        // Pelajar sering jeda mikir di tengah kalimat, jadi jangan buru-buru dianggap selesai ngomong.
        realtimeInputConfig: { automaticActivityDetection: { endOfSpeechSensitivity: 'END_SENSITIVITY_LOW', silenceDurationMs: 1200 } },
        contextWindowCompression: { slidingWindow: {} }, // tanpa ini sesi suara mentok 15 menit
      }),
      sessionResumption: L.handle ? { handle: L.handle } : {},
    };
  };
  function liveConnect(t) {
    const L = t.live;
    const ws = L.ws = new WebSocket(`${LIVE_URL}?key=${encodeURIComponent(st.key)}`);
    ws.binaryType = 'arraybuffer'; // diurai sinkron biar potongan suara nggak ketuker urutannya
    L.ready = false;
    ws.onopen = () => ws.send(JSON.stringify({ setup: liveSetup(t) }));
    ws.onmessage = (e) => { if (L.ws === ws && !L.closed) liveMsg(t, JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))); };
    ws.onclose = (e) => { if (L.ws === ws && !L.closed) liveLost(t, e); };
  }
  // Server nutup koneksi tiap ±10 menit. Kalau udah pernah nyambung, sambung lagi pakai handle biar obrolannya lanjut.
  function liveLost(t, e) {
    const L = t.live;
    L.ready = false;
    if (L.started && L.handle && L.fails < 3) { L.fails++; setTimeout(() => L.closed || liveConnect(t), 500 * L.fails); return; }
    if (!L.started && !L.lite && !/api.?key|quota/i.test(e.reason || '')) { L.lite = true; liveConnect(t); return; } // setelan lengkap ditolak: coba setelan dasar
    const why = liveError(e);
    closeLive(t);
    if (ui.rec && ui.rec.live) ui.rec = null;
    if (L.started || /key|Jatah/.test(why)) {
      Object.assign(t, { err: why, retry: L.started, liveLost: L.started, engineErr: !L.started });
      setMood('idle');
      return rerender();
    }
    // Belum pernah nyambung (misalnya model Live belum ada di akun ini): lanjut pakai Gemini biasa.
    liveBroken = true;
    t.live = null;
    t.err = `${why} Sementara pakai Gemini biasa.`;
    t.msgs = [{ who: 'ai', text: t.sc.opener }];
    rerender();
    speakThenListen(t.sc.opener);
  }
  function liveMsg(t, m) {
    const L = t.live;
    if (m.setupComplete) {
      L.ready = true;
      L.fails = 0;
      if (!L.started) {
        L.started = true;
        const said = t.msgs.map((x) => `${x.who === 'ai' ? 'You' : 'Friend'}: ${x.text}`).join('\n');
        liveText(L, said ? `(The call dropped and you're back. Continue naturally. The chat so far:\n${said})` : `(The voice call starts. Greet your friend first, for example: "${t.sc.opener}")`);
        ui.mood = 'thinking';
      }
      return rerender();
    }
    const u = m.sessionResumptionUpdate;
    if (u && u.resumable && u.newHandle) L.handle = u.newHandle;
    const c = m.serverContent;
    if (!c) return;
    if (c.inputTranscription && c.inputTranscription.text) liveHeard(t, c.inputTranscription);
    if (c.outputTranscription && c.outputTranscription.text && !L.skip) {
      liveTurn(t);
      L.ai.text += c.outputTranscription.text;
      const el = $app.querySelector('#live-ai');
      if (el) el.textContent = L.ai.text.trim();
    }
    for (const p of (c.modelTurn && c.modelTurn.parts) || []) {
      if (!p.inlineData || !p.inlineData.data || L.skip) continue;
      liveTurn(t);
      const pcm = C.b64ToPcm(p.inlineData.data);
      L.ai.audio.push(pcm);
      liveQueue(t, pcm);
    }
    if (c.interrupted) liveStopAudio(L);
    if (c.turnComplete || c.interrupted) { L.skip = false; liveDone(t); }
  }
  // Transkrip ucapanmu datang sepotong-sepotong, kadang baru nyampe setelah Nara mulai jawab.
  function liveHeard(t, tr) {
    const L = t.live;
    L.inText += tr.text;
    if (tr.languageCode) L.inLang = tr.languageCode;
    if (L.me) { L.me.text = L.inText.trim(); return; }
    const el = $app.querySelector('#live');
    if (el) { el.textContent = L.inText.trim(); el.closest('.cap').hidden = false; }
  }
  // Nara mulai jawab: ucapanmu jadi gelembung sendiri, dan mic berhenti dikirim selagi Nara ngomong
  // (biar suaranya nggak kedengeran balik ke mic). Ketuk mic buat motong.
  function liveTurn(t) {
    const L = t.live;
    if (L.ai) return;
    liveListen(t, false);
    const heard = L.inText.trim();
    if (heard) {
      L.me = { who: 'me', text: heard };
      t.msgs.push(L.me);
      // Lama ngomong diukur dari suara di mic, bukan dari transkrip (transkrip sering datang sekaligus belakangan).
      const from = L.talkFrom || L.heardAt || Date.now();
      t.turns.push(L.turn = { text: heard, ms: Math.max(800, (L.heardAt || from) - from + 300), wait: L.openAt ? Math.max(0, from - L.openAt) : 0 });
      t.silent = 0;
    }
    L.ai = { who: 'ai', text: '', live: true, audio: [] };
    t.msgs.push(L.ai);
    Object.assign(t, { suggestions: [], err: '' });
    rerender();
  }
  // Giliran Nara selesai (atau dipotong). Aman dipanggil dua kali.
  function liveDone(t) {
    const L = t.live;
    const { me, ai } = L;
    if (!me && !ai) return;
    if (me) {
      me.lang = /^id/i.test(L.inLang) ? 'id' : lng(me.text);
      me.checked = me.lang === 'id'; // nanya pakai bahasa Indonesia bukan kesalahan grammar
      Object.assign(L.turn, { text: me.text, lang: me.lang });
    }
    if (ai) {
      const asked = [...t.msgs].reverse().find((x) => x.who === 'me');
      Object.assign(ai, { live: false, text: ai.text.trim(), lang: C.replyLang(ai.text, !!asked && langOf(asked) === 'id') });
      if (!ai.text) t.msgs.splice(t.msgs.indexOf(ai), 1);
    }
    Object.assign(L, { me: null, ai: null, turn: null });
    if (me) Object.assign(L, { inText: '', inLang: '' }); // ucapan yang belum jadi gelembung jangan dibuang
    rerender();
    checkPending(t); // koreksi grammar kalimat Inggrismu lewat Gemini teks, sambil Nara ngomong
    liveQuiet(t);
  }
  function liveQueue(t, pcm) {
    const L = t.live;
    const buf = L.ctx.createBuffer(1, pcm.length, 24000);
    buf.copyToChannel(pcm, 0);
    const src = L.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(L.ctx.destination);
    if (L.until < L.ctx.currentTime) L.until = L.ctx.currentTime + 0.2; // cadangan 0,2 dtk biar nggak putus kalau internet goyang
    src.start(L.until);
    L.until += buf.duration;
    L.srcs.push(src);
    src.onended = () => { L.srcs = L.srcs.filter((s) => s !== src); liveQuiet(t); };
    if (ui.mood !== 'speaking') setMood('speaking');
  }
  function liveStopAudio(L) {
    for (const s of L.srcs) { s.onended = null; try { s.stop(); } catch { /* belum mulai */ } }
    L.srcs = [];
    L.until = 0;
  }
  // Nara selesai ngomong → bebas tangan: mic langsung dengerin lagi.
  function liveQuiet(t) {
    const L = t.live;
    if (!L || L.closed || L.ai || L.srcs.length || t !== ui.talk) return;
    setMood('idle');
    if (st.autoTalk && !t.ended) { liveListen(t, true); rerender(); }
  }
  function liveListen(t, on) {
    const L = t.live;
    if (!L || L.open === on) return;
    L.open = on;
    if (on) {
      Object.assign(L, { openAt: Date.now(), talkFrom: 0 });
      ui.rec = { live: true, stop: () => liveListen(t, false) };
      setMood('listening');
    } else {
      if (ui.rec && ui.rec.live) ui.rec = null;
      liveSend(L, { realtimeInput: { audioStreamEnd: true } });
    }
  }
  // Diam kelamaan: sekali disenggol Nara, kalau masih diam mic berhenti.
  function liveTick(t) {
    const L = t.live;
    if (!L.open || !L.ready || L.inText || Date.now() - Math.max(L.openAt, L.heardAt || 0, L.nudgedAt || 0) < 15000) return;
    L.nudgedAt = Date.now(); // hitung ulang 15 detik dari sini
    t.silences++;
    if (++t.silent > 1) {
      liveListen(t, false);
      t.err = 'Nggak kedengeran apa-apa. Ketuk mic kalau udah siap.';
      setMood('idle');
      return rerender();
    }
    liveText(L, LIVE_NUDGE);
  }
  function talkMic() {
    const t = ui.talk;
    if (t && t.live && !t.ended) {
      const L = t.live;
      if (!L.ready) return;
      t.err = '';
      if (L.open) { liveListen(t, false); setMood('idle'); return rerender(); }
      liveStopAudio(L);
      if (L.ai) { liveDone(t); L.skip = true; } // motong Nara: sisa jawabannya dibuang
      liveListen(t, true);
      return rerender();
    }
    if (!SR || !t || t.busy || t.ended || t.loading) return;
    if (ui.rec) { ui.rec.stop(); return; }
    sayToken++;
    hush();
    Object.assign(t, { err: '', lastErr: '' });
    const turn = { start: Date.now(), first: 0, last: 0 };
    // Nggak perlu ketuk ID: Whisper yang nebak kamu barusan ngomong Inggris atau Indonesia.
    const rec = t.mode === 'ai' && !t.micId && kokoro && stt && window.MediaRecorder ? recordMic() : null;
    const h = recognize({
      interim: true,
      lang: t.micId ? 'id-ID' : 'en-US',
      onText: (final, interim) => {
        if (ui.rec !== h) return;
        const now = Date.now();
        if (!turn.first) turn.first = now;
        turn.last = now;
        const txt = `${final} ${interim}`.trim();
        if (t.mode === 'ai') {
          const el = $app.querySelector('#live');
          if (el) { el.textContent = txt; el.closest('.cap').hidden = false; }
        } else {
          const el = $app.querySelector('#talk-in');
          if (el) el.value = txt;
        }
      },
      onError: (err) => { t.lastErr = err; if (err !== 'no-speech') t.err = MIC_ERR[err] || `Mic error: ${err}`; },
      onEnd: async (final) => {
        const pcm = rec && rec.stop();
        let lang; // diisi 'id' kalau Whisper yakin; selain itu ditebak dari kata-katanya
        if (ui.rec !== h) return;
        ui.rec = null;
        if (pcm) {
          t.busy = true;
          setMood('thinking');
          rerender();
          const id = await whisperId(await pcm, final);
          t.busy = false;
          if (t !== ui.talk || ui.rec || t.ended) return;
          if (id) { final = id; lang = 'id'; } // Whisper udah yakin ini bahasa Indonesia, nggak usah ditebak ulang dari kata-katanya
        }
        if (final) {
          t.silent = 0;
          t.micId = false; // ID cuma buat sekali nanya, habis itu mic balik dengerin bahasa Inggris
          t.turns.push({ text: final, lang, ms: turn.first ? Math.max(800, turn.last - turn.first + 600) : 0, wait: turn.first ? turn.first - turn.start : 0 });
          talkAnswer(final, true, lang);
          return;
        }
        if (!t.err) return onSilence();
        setMood('idle');
        rerender();
      },
    });
    ui.rec = h;
    setMood('listening');
    rerender();
  }
  // Diam kelamaan: sekali disenggol dengan santai, kalau masih diam mic berhenti.
  function onSilence() {
    const t = ui.talk;
    t.silent++;
    t.silences++;
    if (t.mode === 'ai' && st.autoTalk && t.silent === 1) {
      const [en, id] = NUDGES[Math.floor(Math.random() * NUDGES.length)];
      t.msgs.push({ who: 'ai', text: en, tr: id, nudge: true });
      rerender();
      speakThenListen(en);
      return;
    }
    t.err = 'Nggak kedengeran apa-apa. Ketuk mic kalau udah siap.';
    setMood('idle');
    rerender();
  }
  function talkAnswer(text, spoken = false, lang = undefined) {
    const t = ui.talk;
    text = String(text || '').trim();
    if (!t || !text || t.busy || t.ended || (t.live && !t.live.ready)) return;
    if (ui.rec) { const r = ui.rec; ui.rec = null; r.stop(); }
    if (t.mode === 'guided') return guidedAnswer(text);
    if (t.live) { liveStopAudio(t.live); if (t.live.ai) { liveDone(t); t.live.skip = true; } } // ngetik pas Nara ngomong = motong
    if (!spoken) t.turns.push({ text, ms: 0, wait: 0 });
    lang = lang || lng(text);
    t.msgs.push({ who: 'me', text, lang, checked: lang === 'id' }); // nanya/ngobrol pakai bahasa Indonesia bukan kesalahan grammar
    t.suggestions = [];
    if (t.live) { liveText(t.live, text); setMood('thinking'); return rerender(); }
    replyChat();
  }
  function addCorrection(t, me, c) {
    me.corr = c;
    t.corrections.push({ from: me.text, to: c.better, why: c.note || '' });
  }
  async function replyChat() {
    const t = ui.talk;
    if (t.grammarCtl) t.grammarCtl.abort(); // Ollama ngerjain satu permintaan sekali jalan: balasan Nara didahulukan
    Object.assign(t, { busy: true, err: '', retry: false, engineErr: false });
    ui.mood = 'thinking';
    rerender();
    const me = [...t.msgs].reverse().find((m) => m.who === 'me');
    const hist = t.msgs.filter((m) => !m.nudge);
    const indo = !!me && langOf(me) === 'id';
    const langHint = me ? C.langHint(me.text, indo) : ''; // bahasa balasan ngikutin pesan terakhirmu
    try {
      let r;
      if (st.engine === 'gemini') {
        const contents = [{ role: 'user', parts: [{ text: '(The conversation starts. Greet the learner.)' }] }];
        for (const m of hist) {
          const role = m.who === 'ai' ? 'model' : 'user';
          const last = contents[contents.length - 1];
          if (last.role === role) last.parts[0].text += '\n' + m.text; else contents.push({ role, parts: [{ text: m.text }] });
        }
        if (contents[contents.length - 1].role === 'user') contents[contents.length - 1].parts[0].text += langHint;
        const raw = await callGemini({
          systemInstruction: { parts: [{ text: C.chatSystem(t.sc, st.level, { memory: memoryOf(t.sc) }) }] },
          contents,
          generationConfig: { responseMimeType: 'application/json', responseSchema: CHAT_SCHEMA, temperature: 0.7, maxOutputTokens: 1024 },
        });
        r = C.parseChat(raw, me ? me.text : '');
      } else {
        const msgs = leanStart(t.sc);
        for (const m of hist.slice(-14)) {
          const role = m.who === 'ai' ? 'assistant' : 'user';
          const last = msgs[msgs.length - 1];
          if (last.role === role) last.content += '\n' + m.text; else msgs.push({ role, content: m.text });
        }
        if (msgs[msgs.length - 1].role === 'user') msgs[msgs.length - 1].content += langHint;
        r = C.parseChat(await aiComplete(msgs, { schema: REPLY_SCHEMA, temperature: 0.7, max: 120 }), me ? me.text : '');
      }
      if (t !== ui.talk) return;
      if (!r) throw new Error('Balasan AI nggak kebaca. Coba lagi.');
      if (r.correction && me && !indo) addCorrection(t, me, r.correction);
      const lang = C.replyLang(r.reply, indo);
      const reply = C.tidyReply(r.reply, lang);
      t.msgs.push({ who: 'ai', text: reply, tr: r.translation, lang });
      Object.assign(t, { suggestions: r.suggestions.slice(0, 2), ended: r.end, busy: false });
      rerender();
      speakThenListen(reply, lang);
      // AI lokal: koreksi grammar jalan terpisah sambil Nara ngomong (lebih akurat buat model kecil).
      if (st.engine !== 'gemini') checkPending(t);
    } catch (e) {
      if (t !== ui.talk) return;
      Object.assign(t, { busy: false, err: friendlyAiError(e), retry: true, engineErr: true });
      setMood('idle');
      rerender();
    }
  }
  // Cek grammar kalimat yang belum dicek (yang terbaru dulu), satu per satu sambil Nara ngomong.
  async function checkPending(t) {
    if (t.grammarCtl) return;
    const todo = t.msgs.filter((m) => m.who === 'me' && !m.checked && !m.checking).slice(-8).reverse();
    for (const me of todo) {
      if (t !== ui.talk || t.busy) return;
      await localGrammar(t, me);
    }
  }
  // me.checked = hasilnya sudah ada; me.checking = lagi jalan. Yang dibatalkan tetap belum dicek dan diulang nanti.
  async function localGrammar(t, me) {
    me.checking = true;
    const ctl = new AbortController();
    t.grammarCtl = ctl;
    try {
      const g = C.parseGrammar(await aiComplete(C.grammarMessages(me.text), { schema: GRAMMAR_SCHEMA, temperature: 0, max: 160, signal: ctl.signal }), me.text);
      me.checked = true;
      if (!g || g.ok || t !== ui.talk) return;
      addCorrection(t, me, { better: g.better, note: g.note });
      if (calm()) rerender(); // jangan ganggu teks yang lagi kamu ucapkan; muncul di giliran berikutnya
    } catch (e) {
      if (!(e && e.name === 'AbortError')) me.checked = true; // gagal beneran: jangan diulang terus
    } finally {
      me.checking = false;
      if (t.grammarCtl === ctl) t.grammarCtl = null;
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
  async function updateMemory(transcript) {
    const box = () => $app.querySelector('#mem');
    try {
      const msgs = [{ role: 'system', content: C.MEMORY_SYSTEM }, { role: 'user', content: transcript }];
      const raw = st.engine === 'gemini'
        ? await callGemini({ systemInstruction: { parts: [{ text: C.MEMORY_SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: transcript }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 512 } })
        : await aiComplete(msgs, { schema: MEMORY_SCHEMA, temperature: 0.2, max: 200 });
      const add = C.parseMemory(raw);
      if (!add || (!add.name && !add.facts.length)) { if (box()) box().innerHTML = '<p class="fine">Belum ada hal baru yang Nara catat dari obrolan ini.</p>'; return; }
      st.memory = C.mergeMemory(st.memory, add);
      save();
      if (box()) box().innerHTML = `<p>Nara sekarang ingat:</p><ul>${add.name ? `<li>Nama kamu ${esc(add.name)}</li>` : ''}${add.facts.map((f) => `<li lang="en">${esc(f)}</li>`).join('')}</ul><p class="fine">Bisa dihapus kapan aja di Pengaturan.</p>`;
    } catch { if (box()) box().innerHTML = '<p class="fine">Nara gagal nyatet obrolan ini. Nggak apa-apa, coba lagi di obrolan berikutnya.</p>'; }
  }
  function endTalk() {
    const t = ui.talk;
    const L = t.live;
    if (L && L.ai) L.ai.live = false;
    if (L && !L.me && L.inText.trim()) t.msgs.push({ who: 'me', text: L.inText.trim() }); // keburu "Selesai" sebelum Nara jawab
    stopAll();
    if (t.grammarCtl) t.grammarCtl.abort();
    const mine = t.msgs.filter((m) => m.who === 'me' && !m.skipped);
    if (!mine.length) return home('talk');
    const eng = mine.filter((m) => langOf(m) === 'en'); // tempo, band dan XP cuma dari kalimat bahasa Inggris
    const earned = t.mode === 'guided' ? (t.ended ? 10 : 0) : eng.length >= 3 ? 10 : 0;
    if (earned) gain(earned);
    const n = t.sc.script ? t.sc.script.length : 0;
    const stats = C.speechStats(t.turns.filter((x) => langOf(x) === 'en'));
    const mins = Math.max(1, Math.round((Date.now() - t.started) / 60000));
    const facts = t.mode === 'guided'
      ? [['Langsung pas', `${t.good}/${n}`], ['Giliran selesai', `${Math.min(t.i, n)}/${n}`]]
      : [['Durasi', `${mins} mnt`], ['Giliran', stats.turns], ['Tempo', stats.wpm ? `${stats.wpm}/mnt` : '–'], ['Kata/giliran', stats.avgWords], ['Kata pengisi', stats.fillers], ['Diam lama', stats.slowStarts + t.silences]];
    const tips = t.mode === 'ai' ? C.speechTips(stats, t.silences) : [];
    const pending = t.mode === 'ai' && (st.engine !== 'gemini' || t.live) ? t.msgs.filter((m) => m.who === 'me' && !m.checked) : [];
    const corrList = (left) => (t.corrections.length
      ? `<h4>Koreksi selama ngobrol</h4><ul class="fixes">${t.corrections.map((f) => `<li><s lang="en">${esc(f.from)}</s><span lang="en">${esc(f.to)}</span>${f.why ? `<small>${esc(f.why)}</small>` : ''}</li>`).join('')}</ul>`
      : t.mode === 'ai' && !left ? '<p>Nggak ada kalimat yang perlu dikoreksi.</p>' : '') + (left ? `<p class="fine">Lagi ngecek ${left} kalimat lagi…</p>` : '');
    const corr = `<div id="corr-list">${corrList(pending.length)}</div>`;
    const wantAi = t.mode === 'ai' && eng.length >= 2 && aiReady();
    const buddy = t.sc.id === 'buddy';
    const wantMem = buddy && t.mode === 'ai' && mine.length >= 2 && aiReady();
    const lineOf = (m) => `${m.who === 'ai' ? (buddy ? 'Nara' : 'Partner') : 'Learner'}: ${m.text}`;
    const transcript = t.msgs.filter((m) => !m.nudge).map(lineOf).join('\n');
    const scored = t.msgs.filter((m) => !m.nudge && langOf(m) === 'en').map(lineOf).join('\n');
    save();
    $app.innerHTML = `<div class="screen result">
      <header class="lbar"><button class="icon-btn" data-act="home-talk" aria-label="Tutup">${I.x}</button><div class="gtitle">Review ngobrol<small>${esc(t.sc.title)}${earned ? ` · +${earned} XP` : ''}</small></div><span></span></header>
      <section class="gbody">
        <section class="card fb-card"><h3>Ringkasan</h3>
          <div class="facts">${facts.map(([k, v]) => `<div><b>${esc(v)}</b><small>${k}</small></div>`).join('')}</div>
          ${tips.length ? `<h4>Cara ngomongmu</h4><ul>${tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${corr}
          ${t.mode === 'ai' ? '<p class="fine">Tempo dan jeda dihitung dari mic. Pengenal suara sering membuang "um/eh", jadi kata pengisi bisa kehitung lebih sedikit dari aslinya.</p>' : ''}
          ${earned ? '' : `<p class="fine">${t.mode === 'ai' ? 'XP didapat kalau kamu ngomong bahasa Inggris minimal 3 kali.' : 'XP didapat kalau semua giliran selesai.'}</p>`}</section>
        ${wantAi ? `<section class="card fb-card" id="ai"><h3>Feedback AI</h3><p class="fine">Lagi dinilai ${esc(engineName())}…</p></section>` : ''}
        ${wantMem ? '<section class="card fb-card" id="mem"><h3>Memori Nara</h3><p class="fine">Nara lagi nyatet obrolan ini…</p></section>' : ''}
        <details class="script"><summary>Transkrip</summary>${t.msgs.map((m) => `<p><b>${m.who === 'ai' ? esc(buddy ? 'Nara' : 'Lawan bicara') : 'Kamu'}:</b> <span lang="en">${esc(m.text)}</span></p>`).join('')}</details>
      </section>
      <footer class="foot"><button class="btn primary wide" data-act="talk" data-id="${t.sc.id}" data-mode="${t.mode}">Ngobrol lagi</button><button class="btn wide" data-act="home-talk">Kembali</button></footer></div>`;
    ui.talk = null;
    window.scrollTo(0, 0);
    finishReview(t, pending, corrList, { wantAi, wantMem, buddy, transcript, scored });
  }
  // Habis sesi: tuntasin cek grammar yang ketunda dulu, baru nilai band dan catat memori.
  async function finishReview(t, pending, corrList, { wantAi, wantMem, buddy, transcript, scored }) {
    for (let i = 0; i < pending.length; i++) {
      const me = pending[i];
      try {
        const g = C.parseGrammar(await aiComplete(C.grammarMessages(me.text), { schema: GRAMMAR_SCHEMA, temperature: 0, max: 160 }), me.text);
        me.checked = true;
        if (g && !g.ok) addCorrection(t, me, { better: g.better, note: g.note });
      } catch { /* lewati kalimat ini */ }
      const box = $app.querySelector('#corr-list');
      if (box) box.innerHTML = corrList(pending.length - i - 1);
    }
    if (buddy) { st.memory = C.mergeMemory(st.memory, {}, t.corrections.map((c) => ({ from: c.from, to: c.to, note: c.why }))); save(); }
    if (wantAi) runAi('speaking', '', scored, ['FC', 'LR', 'GRA'], null, 'Dinilai dari kalimat bahasa Inggris di obrolan; pronunciation tidak dinilai.');
    if (wantMem) updateMemory(transcript);
  }

  // ---------- pengaturan ----------
  async function refreshLocalStatus() {
    const el = $app.querySelector('#local-status');
    if (!el) return;
    const id = localModel().id;
    if (local.engine && local.id === id) { el.textContent = 'Siap dipakai (sudah dimuat).'; return; }
    try {
      const cached = await (await webllm()).hasModelInCache(id);
      if ($app.querySelector('#local-status') === el) el.textContent = cached ? 'Sudah ke-download di perangkat ini. Tinggal dimuat waktu dipakai.' : `Belum ke-download (±${localModel().size}).`;
    } catch { el.textContent = 'Status model nggak bisa dicek (offline?).'; }
  }
  function settings() {
    stopAll();
    run = null;
    grp = null;
    const mem = st.memory || {};
    const engineChips = [['ollama', 'Laptop (Ollama)'], ['local', 'Di browser'], ['gemini', 'Gemini']].map(([k, v]) => `<button class="chip ${st.engine === k ? 'on' : ''}" data-act="engine" data-e="${k}" aria-pressed="${st.engine === k}">${v}</button>`).join('');
    const ollamaCard = `<p>Pakai model yang udah terpasang di Ollama laptop ini. Jalan di GPU NVIDIA, gratis, offline, nggak perlu download lagi. Paling akurat buat koreksi grammar.</p>
        <div class="models" id="ollama-models"><p class="fine">Nyari Ollama di laptop…</p></div>
        <p class="fine">Cuma jalan di laptop yang ada Ollama-nya. Pertama kali, Chrome bakal nanya izin akses ke aplikasi di perangkat ini: pilih Izinkan.</p>`;
    const localCard = `${gpuOk !== false ? '' : `<p class="warn">${esc(friendlyAiError(new Error('NO_ADAPTER')))}</p>`}
        <div class="models">${LOCAL_MODELS.map((m) => `<button class="model ${st.localModel === m.id ? 'on' : ''}" data-act="model" data-id="${m.id}" aria-pressed="${st.localModel === m.id}"><b>${m.name} <small>${m.size}</small></b><span>${m.hint}</span></button>`).join('')}</div>
        <p class="fine" id="local-status">Ngecek model…</p>
        <div class="loadbox" id="loadbox"></div>
        <div class="row"><button class="btn primary" data-act="local-load" ${HAS_GPU ? '' : 'disabled'}>Siapkan sekarang</button><button class="btn" data-act="local-del">Hapus dari perangkat</button></div>
        <p class="fine">Gratis, tanpa key. Download sekali, habis itu jalan offline dan obrolanmu nggak keluar dari perangkat. Butuh GPU: di HP kelas bawah bisa lambat.</p>`;
    const geminiCard = `<p>Paling pintar, tapi butuh internet. Ngobrolnya lewat <b>Gemini Live</b>: Nara dengerin dan jawab langsung pakai suara kayak telepon, bisa bahasa Inggris dan Indonesia dicampur. Ambil key gratis di <b>aistudio.google.com/apikey</b>, lalu tempel di sini.</p>
        <label class="field"><span>API key</span><input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(st.key)}" placeholder="AIza…"></label>
        <div class="row"><button class="btn primary" data-act="key-save">Simpan</button>${st.key ? '<button class="btn" data-act="key-del">Hapus key</button>' : ''}</div>
        <p class="fine">Key cuma disimpan di browser ini. Obrolan (termasuk rekaman suaramu waktu ngobrol), esai, dan transkrip dikirim ke Google buat diproses, dan di paket gratis Google boleh memakainya untuk melatih model. Jangan ceritain hal pribadi.</p>`;
    const memList = mem.name || (mem.facts || []).length || (mem.weak || []).length
      ? `<ul>${mem.name ? `<li>Nama: ${esc(mem.name)}</li>` : ''}${(mem.facts || []).map((f) => `<li lang="en">${esc(f)}</li>`).join('')}</ul>
        ${(mem.weak || []).length ? `<p class="fine">Pola yang lagi dilatih: <span lang="en">${mem.weak.map((w) => esc(w.to)).join(' · ')}</span></p>` : ''}
        <button class="btn" data-act="mem-clear">Lupakan semua</button>`
      : '<p class="fine">Belum ada. Habis ngobrol sama Nara, dia bakal ingat hal tentang kamu (nama, hobi, rencana) dan kesalahan yang sering muncul, terus dipakai di obrolan berikutnya.</p>';
    $app.innerHTML = `<div class="screen settings">
      <header class="lbar"><button class="icon-btn" data-act="home" aria-label="Kembali">${I.x}</button><div class="gtitle">Pengaturan</div><span></span></header>
      <section class="gbody">
        <section class="card"><h2>Target harian</h2>
          <div class="seg">${[10, 20, 30, 50].map((g) => `<button class="chip ${st.goal === g ? 'on' : ''}" data-act="goal" data-g="${g}" aria-pressed="${st.goal === g}">${g} XP</button>`).join('')}</div>
          <p class="fine">Satu pelajaran sekitar 10–15 XP.</p></section>
        <section class="card"><h2>Mesin AI</h2>
          <p>Dipakai buat ngobrol sama Nara, roleplay AI, dan feedback Writing/Speaking.</p>
          <div class="seg">${engineChips}</div>
          ${{ local: localCard, ollama: ollamaCard, gemini: geminiCard }[st.engine]}</section>
        <section class="card"><h2>Suara</h2><label class="auto"><input type="checkbox" id="sfx" ${st.sfx ? 'checked' : ''}> Efek suara pas jawaban benar, salah, dan pelajaran selesai</label><p class="fine">${kokoro ? `Suara natural aktif: Kokoro jalan di laptop ini, temponya ikut suasana kalimat.${stt ? ' Pas ngobrol, mic juga nebak sendiri kamu ngomong bahasa Inggris atau Indonesia.' : ''}` :'Lagi pakai suara bawaan browser. Buat suara yang lebih hidup di laptop, jalankan <b>voice/suara-nara.cmd</b> dari folder Lancar.'}</p></section>
        <section class="card"><h2>Yang diingat Nara</h2>${memList}<p class="fine">Tersimpan di browser ini saja.</p></section>
        ${matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '' : `<section class="card"><h2>Pasang di HP</h2>
          <p class="fine">Lancar bisa dipasang kayak aplikasi: ada ikon di layar utama dan tampil layar penuh. Pelajaran, Ulang, dan latihan Reading tetap bisa dibuka tanpa internet; Nara dan feedback AI tetap butuh internet (atau Ollama di laptop).</p>
          ${installEvt ? '<button class="btn primary" data-act="install">Pasang Lancar</button>' : '<p class="fine">Di Chrome: menu ⋮ → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>. Di iPhone (Safari): tombol Bagikan → <b>Tambah ke Layar Utama</b>.</p>'}</section>`}
        <section class="card"><h2>Pindah perangkat</h2>
          <p>Progres tersimpan di perangkat ini saja. Buat lanjut di HP atau laptop lain: salin link-nya, kirim ke diri sendiri (misalnya lewat WhatsApp), lalu buka di sana.</p>
          <div class="row"><button class="btn primary" data-act="move-copy">Salin link progres</button></div>
          <p class="fine">Isinya progres dan yang diingat Nara, jadi jangan dibagiin ke orang lain. API key Gemini nggak ikut.</p>
          <label class="field"><span>Punya link dari perangkat lain?</span><input id="move-in" autocomplete="off" spellcheck="false" placeholder="Tempel link-nya di sini"></label>
          <button class="btn" data-act="move-in">Gabungkan</button></section>
      </section></div>`;
    if (st.engine === 'local' && HAS_GPU) refreshLocalStatus();
    if (st.engine === 'ollama') refreshOllama();
  }
  async function copyMove() {
    if (!window.CompressionStream) return toast('Browser ini terlalu lama. Perbarui dulu, lalu coba lagi.');
    const link = `${location.href.split('#')[0]}#pindah=${await C.packProgress(st)}`;
    try {
      await navigator.clipboard.writeText(link);
      toast('Link disalin. Kirim ke perangkat satunya, lalu buka.');
    } catch { prompt('Salin link ini, lalu buka di perangkat satunya:', link); }
  }
  async function importMove(link) {
    let inc;
    try { inc = await C.unpackProgress(link); } catch { return toast('Link-nya nggak lengkap, atau browser ini terlalu lama.'); }
    const sum = (s) => `${s.xp} XP, ${LESSONS.filter((x) => s.done[x.id]).length} pelajaran, streak ${C.streakNow(s, C.dayStr())}`;
    if (!confirm(`Gabungkan progres dari perangkat lain?\n\nDari link: ${sum(inc)}\nDi sini: ${sum(st)}\n\nProgres di sini nggak dihapus.`)) return;
    Object.assign(st, C.mergeProgress(st, inc));
    save();
    if (!run && !grp && !ui.talk) { ui.scroll = true; home('learn'); }
    toast('Progres digabung.');
  }
  function moveFromLink() {
    const link = location.hash;
    if (!link.startsWith('#pindah=')) return;
    history.replaceState(null, '', location.pathname + location.search); // biar nggak ditanya lagi pas dimuat ulang
    importMove(link);
  }
  async function refreshOllama() {
    const box = () => $app.querySelector('#ollama-models');
    if (await needsAllow() && box()) box().innerHTML = `<p class="warn">${esc(ALLOW_HINT)}</p>`;
    try {
      const d = await fetch(`${OLLAMA}/api/tags`).then((r) => r.json());
      const names = (d.models || []).map((m) => m.name).filter((n) => !/embed/i.test(n));
      if (!names.length) throw new Error('kosong');
      if (!names.includes(st.ollamaModel)) { st.ollamaModel = names.find((n) => /qwen3\.5:4b/.test(n)) || names[0]; save(); }
      if (box()) box().innerHTML = names.map((n) => `<button class="model ${st.ollamaModel === n ? 'on' : ''}" data-act="ollama-model" data-id="${esc(n)}" aria-pressed="${st.ollamaModel === n}"><b>${esc(n)}</b>${/4b/i.test(n) ? '<span>Disarankan: 100% di ujian koreksi grammar.</span>' : /2b/i.test(n) ? '<span>Lebih cepat, koreksi ±85% akurat.</span>' : ''}</button>`).join('');
    } catch {
      const msg = await ollamaError();
      if (box()) box().innerHTML = `<p class="warn">${esc(msg)}</p>`;
    }
  }
  function prepareLocal() {
    const box = () => $app.querySelector('#loadbox');
    ui.onLoad = (p) => { if (box()) box().innerHTML = loadHtml(p); };
    if (box()) box().innerHTML = loadHtml(local.progress || { progress: 0 });
    loadLocal(false) // tombol "Siapkan sekarang" = sudah jelas mau download
      .then(() => { toast('AI lokal siap.'); if (box()) box().innerHTML = ''; refreshLocalStatus(); })
      .catch((e) => { if (box()) box().innerHTML = `<p class="warn">${esc(friendlyAiError(e))}</p>`; });
  }
  async function deleteLocal() {
    const m = localModel();
    if (!confirm(`Hapus model ${m.name} dari perangkat ini? Kalau mau dipakai lagi harus download ulang (±${m.size}).`)) return;
    try {
      if (local.engine && local.id === m.id) { await local.engine.unload(); local.engine = null; local.id = null; }
      await (await webllm()).deleteModelAllInfoInCache(m.id);
      toast('Model dihapus dari perangkat.');
    } catch (e) { toast(`Gagal menghapus: ${friendlyAiError(e)}`); }
    refreshLocalStatus();
  }

  // ---------- event ----------
  const ACT = {
    tab: (el) => {
      home(el.dataset.tab);
      // Model dingin butuh ±15 detik, jadi mulai dimuat sejak tab Ngobrol dibuka (kecuali itu bakal memunculkan pop-up izin).
      if (el.dataset.tab === 'talk' && st.engine === 'ollama') needsAllow().then((ask) => ask || ollamaWarm(C.BUDDY));
    },
    settings: () => settings(),
    home: () => home(),
    'home-ielts': () => home('ielts'),
    note: (el) => { const n = el.closest('.unit').querySelector('.note'); n.hidden = !n.hidden; el.setAttribute('aria-expanded', String(!n.hidden)); },
    lesson: (el) => startLesson(+el.dataset.k),
    story: (el) => startStory(+el.dataset.k),
    's-next': () => storyNext(),
    's-opt': (el) => storyAnswer(el),
    's-say': (el) => storySay(+el.dataset.k),
    's-tr': (el) => { const t = el.nextElementSibling; t.hidden = !t.hidden; el.setAttribute('aria-expanded', String(!t.hidden)); },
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
    install: async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; settings(); },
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
    'move-copy': () => copyMove(),
    'move-in': () => importMove($app.querySelector('#move-in').value),
    'key-del': () => { st.key = ''; save(); toast('Key dihapus.'); settings(); },
    'ai-retry': () => ui.aiRetry && ui.aiRetry(),
    level: (el) => { st.level = el.dataset.lv; save(); home('talk'); },
    talk: (el) => startTalk(el.dataset.id, el.dataset.mode),
    'home-talk': () => home('talk'),
    'talk-mic': () => talkMic(),
    'talk-send': () => { const el = $app.querySelector('#talk-in'); if (el) talkAnswer(el.value); },
    'talk-say': (el) => {
      const t = ui.talk;
      const m = t.msgs[+el.dataset.i];
      if (!(t.live && m.audio && m.audio.length && !t.live.closed)) return say([[voiceOf(t), m.text, m.lang]], talkRate());
      liveListen(t, false); // putar ulang suara Nara yang asli
      liveStopAudio(t.live);
      m.audio.forEach((p) => liveQueue(t, p));
      rerender();
    },
    'talk-tr': (el) => {
      const t = ui.talk;
      const m = t.msgs[+el.dataset.i];
      m.showTr = !m.showTr;
      if (m.showTr && !m.tr && !m.trLoading) {
        m.trLoading = true;
        aiComplete(C.translateMessages(m.text), { schema: TR_SCHEMA, temperature: 0.2, max: 120 })
          .then((raw) => { m.tr = C.parseField(raw, 'id') || '(Terjemahan gagal dibuat, coba lagi.)'; })
          .catch((e) => { m.tr = friendlyAiError(e); })
          .finally(() => { m.trLoading = false; if (t === ui.talk && calm()) rerender(); });
      }
      rerender();
    },
    'talk-suggest': () => {
      const t = ui.talk;
      const last = [...t.msgs].reverse().find((m) => m.who === 'ai');
      if (!last || t.sugLoading) return;
      t.sugLoading = true;
      rerender();
      aiComplete(C.suggestMessages(last.text, st.level), { schema: SUG_SCHEMA, temperature: 0.7, max: 80 })
        .then((raw) => { t.suggestions = C.parseField(raw, 'suggestions') || []; })
        .catch((e) => { t.err = friendlyAiError(e); })
        .finally(() => { t.sugLoading = false; if (t === ui.talk && calm()) rerender(); });
    },
    'talk-sug': (el) => {
      const t = ui.talk;
      const s = t.suggestions[+el.dataset.i];
      if (t.mode === 'ai' && !t.typing) { t.typing = true; rerender(); }
      const inp = $app.querySelector('#talk-in');
      if (inp) inp.value = s;
      say(s, talkRate()); // dengar dulu cara ngomongnya, terus tiru pakai mic atau langsung kirim
    },
    'talk-lang': () => {
      const t = ui.talk;
      t.micId = !t.micId;
      toast(t.micId ? 'Tanya pakai bahasa Indonesia. Habis Nara jawab, mic balik ke bahasa Inggris.' : 'Mic dengerin bahasa Inggris lagi.');
      // Mic yang lagi nyala diulang pakai bahasa baru (Chrome cuma bisa satu bahasa per sesi dengar).
      if (ui.rec) { const r = ui.rec; ui.rec = null; r.stop(); setMood('idle'); rerender(); setTimeout(() => { if (!ui.rec) talkMic(); }, 300); } else rerender();
    },
    'talk-type': () => { const t = ui.talk; t.typing = !t.typing || !SR; rerender(); const el = $app.querySelector('#talk-in'); if (el) el.focus(); },
    'talk-hands': () => {
      st.autoTalk = !st.autoTalk;
      save();
      rerender();
      if (st.autoTalk && ui.mood === 'idle') talkMic();
    },
    engine: (el) => { st.engine = el.dataset.e; save(); settings(); },
    model: (el) => { st.localModel = el.dataset.id; save(); settings(); },
    'ollama-model': (el) => { st.ollamaModel = el.dataset.id; save(); refreshOllama(); },
    'local-load': () => prepareLocal(),
    'local-del': () => deleteLocal(),
    'mem-clear': () => { if (confirm('Hapus semua yang diingat Nara tentang kamu?')) { st.memory = { name: '', facts: [], weak: [] }; save(); settings(); } },
    'talk-hint': () => { ui.talk.hint = true; renderTalk(); },
    'talk-hint-say': () => say(ui.talk.sc.script[ui.talk.i].say[0], talkRate()),
    'talk-skip': () => { const t = ui.talk; t.msgs.push({ who: 'me', text: t.sc.script[t.i].say[0], skipped: true }); nextGuided(); },
    'talk-retry': () => { const t = ui.talk; if (!t.liveLost) return replyChat(); Object.assign(t, { err: '', retry: false }); rerender(); startLive(t); },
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
    if (e.target.id === 'sfx') { st.sfx = e.target.checked; save(); sfx('ok'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'talk-in') { e.preventDefault(); ACT['talk-send'](); return; }
    if (!run || e.target.matches('input, textarea')) return;
    if (e.key === 'Enter' && !e.target.closest('button')) {
      const b = $app.querySelector('#nextBtn') || $app.querySelector('#checkBtn:not([disabled])');
      if (b) { e.preventDefault(); b.click(); }
    } else if (/^[1-9]$/.test(e.key)) $app.querySelectorAll('.opt:not(.right)')[e.key - 1]?.click();
  });

  // Tab yang kebuka berhari-hari tetap jalanin kode lama. Jadi tiap balik ke tab (paling sering 10 menit sekali) file app dicek ke server.
  const FILES = ['content.js', 'core.js', 'app.js', 'style.css'];
  const stamp = (cache) => Promise.all(FILES.map((f) => fetch(f, { cache }).then((r) => r.headers.get('etag') || r.headers.get('last-modified') || '')))
    .then((x) => x.join(), () => null);
  const loadedStamp = stamp('force-cache'); // salinan di cache = yang kepakai pas halaman dibuka
  let checkedAt = Date.now();
  async function checkUpdate() {
    if (document.hidden || Date.now() - checkedAt < 10 * 60e3 || document.getElementById('update')) return;
    checkedAt = Date.now();
    const [was, now] = await Promise.all([loadedStamp, stamp('no-cache')]);
    if (!was || !now || was === now) return;
    const bar = document.createElement('div');
    bar.id = 'update';
    bar.setAttribute('role', 'status');
    bar.innerHTML = 'Ada versi baru Lancar. <button class="link">Muat ulang</button>';
    bar.querySelector('button').onclick = () => {
      const busy = run || (ui.talk && !ui.talk.ended && ui.talk.msgs.some((m) => m.who === 'me'));
      if (!busy || confirm('Yang lagi kamu kerjain bakal hilang. Muat ulang sekarang?')) location.reload();
    };
    document.body.prepend(bar);
  }
  document.addEventListener('visibilitychange', checkUpdate);
  setInterval(checkUpdate, 10 * 60e3);

  // Bisa dipasang kayak aplikasi dan dibuka offline (sw.js). Tombol pasang di Pengaturan muncul kalau browser ngizinin.
  let installEvt = null;
  addEventListener('beforeinstallprompt', (e) => { installEvt = e; });
  addEventListener('appinstalled', () => { installEvt = null; toast('Lancar terpasang. Buka dari layar utama.'); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* file:// atau mode privat: jalan tanpa offline */ });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // jalur yang ngatur scroll, bukan browser
  home('learn');
  moveFromLink();
  addEventListener('hashchange', moveFromLink); // link dibuka pas Lancar udah kebuka
})();
