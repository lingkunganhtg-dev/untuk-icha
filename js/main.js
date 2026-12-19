/* ==========================================================
   main.js: logika tampilan. EDIT BAGIAN CONFIG DI BAWAH INI SAJA.
   ========================================================== */
const CONFIG = {
  name: 'Icha',
  sender: 'Temanmu',                 // ← ganti dengan namamu
  // Kejutan terkunci sampai waktu ini (zona WIB = +07:00). Format: 'YYYY-MM-DDTHH:MM:SS+07:00'
  // Kosongkan ('') untuk menonaktifkan penguncian. Untuk tes: tambahkan ?preview di akhir link.
  unlockAt: '2026-12-20T00:00:00+07:00',
  unlockText: '00.00 WIB, 20 Desember 2026',
  dateText: '20 Desember',            // kosong = disembunyikan
  age: 0,                            // ← contoh: 22 (0 = disembunyikan)
  heroSub: 'Ada kejutan kecil buat kamu. Scroll pelan-pelan ya 🎉',

  message: {
    greeting: 'Untuk Icha, temanku,',
    paragraphs: [
      'Selamat ulang tahun! 🎉 Hari ini harimu, jadi izinkan aku mengganggu notifikasimu dengan satu kejutan kecil ini.',
      'Terima kasih sudah jadi teman yang selalu ada, di hari yang baik maupun hari yang berantakan. Tawamu itu menular, dan hari-hari jadi lebih seru karena ada kamu.',
      'Semoga di umur yang baru ini kamu makin sehat, makin bahagia, dan makin berani mengejar semua yang kamu mau. Semoga rezekimu lancar, urusanmu dimudahkan, dan hatimu selalu tenang.',
      'Jangan lupa tiup lilinnya, makan kuenya, dan traktir aku ya. Bercanda! (tapi boleh juga 😆)'
    ],
    closing: 'Salam hangat dari temanmu,'
  },

  // Tambah foto ke assets/gallery/ lalu sesuaikan daftar ini.
  // Jika file tidak ditemukan, kartu tampil sebagai placeholder.
  gallery: [
    { src: 'assets/icha.jpg',       cap: 'Icha ✨',        rot: -3, emoji: '🌸' },
    { src: 'assets/gallery/1.jpg',  cap: 'Momen seru',     rot: 2,  emoji: '📸' },
    { src: 'assets/gallery/2.jpg',  cap: 'Ketawa bareng',  rot: -2, emoji: '😄' },
    { src: 'assets/gallery/3.jpg',  cap: 'Hari yang indah', rot: 3,  emoji: '🌷' },
    { src: 'assets/gallery/4.jpg',  cap: 'Tak terlupakan', rot: -1, emoji: '🎈' }
  ],

  wishes: [
    { icon: '🌿', front: 'Kesehatan', back: 'Tubuh yang kuat dan hati yang tenang, setiap hari.' },
    { icon: '😄', front: 'Bahagia',   back: 'Tawa yang nggak habis-habis, bahkan di hari yang berat.' },
    { icon: '💰', front: 'Rezeki',    back: 'Rezeki yang lancar, cukup, dan penuh berkah.' },
    { icon: '🚀', front: 'Impian',    back: 'Semua target tercapai satu per satu, tanpa drama.' },
    { icon: '🤝', front: 'Sahabat',   back: 'Dikelilingi orang-orang baik yang tulus.' },
    { icon: '🏡', front: 'Keluarga',  back: 'Keluarga yang selalu hangat, kompak, dan penuh tawa.' }
  ],

  finale: 'Sekali lagi, selamat ulang tahun, Icha! Semoga semua doa baik hari ini jadi nyata. 🎉'
};

/* ---------------------------------------------------------- */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#ff8fb1', '#ffc9a8', '#c8b6ff', '#f6c667', '#bdf0e0', '#ffffff'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Confetti (aman jika CDN gagal dimuat) ---------- */
  const canConfetti = () => typeof window.confetti === 'function' && !reduce;
  function burst(opts) {
    if (!canConfetti()) return;
    window.confetti(Object.assign({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: COLORS, zIndex: 9999 }, opts));
  }
  function fireworks(ms) {
    if (!canConfetti()) return;
    const end = Date.now() + (ms || 2200);
    (function frame() {
      window.confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.85 }, colors: COLORS, zIndex: 9999 });
      window.confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.85 }, colors: COLORS, zIndex: 9999 });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  /* ---------- Isi teks dari CONFIG ---------- */
  document.title = `Happy Birthday, ${CONFIG.name}! 🎂`;
  $('#tName').textContent = `${CONFIG.name}!`;
  $('#heroSub').textContent = CONFIG.heroSub;
  $('#msgGreeting').textContent = CONFIG.message.greeting;
  $('#msgBody').innerHTML = CONFIG.message.paragraphs.map(p => `<p>${esc(p)}</p>`).join('');
  $('#msgClosing').textContent = CONFIG.message.closing;
  $('#msgSign').textContent = CONFIG.sender;
  $('#finaleText').textContent = CONFIG.finale;
  $('#footerText').textContent = `Dibuat dengan 🎉 oleh ${CONFIG.sender} · ${new Date().getFullYear()}`;

  /* ---------- Hero: huruf muncul satu per satu ---------- */
  function splitLetters() {
    const el = $('#tLine');
    if (el.dataset.done) return;
    el.dataset.done = '1';
    [...'Happy Birthday,'].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      s.style.animationDelay = `${0.15 + i * 0.05}s`;
      el.appendChild(s);
    });
    $('#tName').style.animationDelay = '1s';
  }

  /* ---------- Statistik + count-up ---------- */
  const stats = $('#stats');
  const tiles = [];
  if (CONFIG.dateText) tiles.push(`<div class="stat reveal"><div class="num sm">${esc(CONFIG.dateText)}</div><div class="lbl">Hari spesial</div></div>`);
  if (CONFIG.age > 0) tiles.push(`<div class="stat reveal"><div class="num" data-count="${+CONFIG.age}">0</div><div class="lbl">Umur baru</div></div>`);
  tiles.push(`<div class="stat reveal"><div class="num" data-count="100" data-suffix="%">0</div><div class="lbl">Bahagia, wajib</div></div>`);
  stats.innerHTML = tiles.join('');

  function countUp(el) {
    if (el._done) return;
    el._done = true;
    const to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    const dur = 1600, t0 = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- Reveal saat scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  const observeReveals = () => document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Balon ---------- */
  function makeBalloons() {
    const box = $('#balloons');
    const n = window.innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span');
      b.className = 'balloon';
      b.style.cssText = `left:${Math.random() * 94}%;--s:${40 + Math.random() * 34}px;--c:${COLORS[i % 5]};` +
        `--t:${14 + Math.random() * 12}s;--dl:${-Math.random() * 20}s;--sway:${Math.random() * 80 - 40}px`;
      box.appendChild(b);
    }
  }

  /* ---------- Tombol suara ---------- */
  const soundBtn = $('#soundBtn');
  function paintSound() {
    const m = Sound.isMuted();
    soundBtn.textContent = m ? '🔇' : '🔊';
    soundBtn.setAttribute('aria-label', m ? 'Nyalakan suara' : 'Matikan suara');
  }
  soundBtn.addEventListener('click', () => { Sound.toggleMute(); paintSound(); Sound.sfx('tap'); });

  /* ---------- Gate ---------- */
  const gate = $('#gate'), app = $('#app');

  /* ---------- Penguncian waktu + hitung mundur ---------- */
  const openBtn = $('#openBtn'), cd = $('#countdown'), lockMsg = $('#lockMsg'), seal = $('.env-seal');
  const UNLOCK_AT = CONFIG.unlockAt ? new Date(CONFIG.unlockAt).getTime() : 0;
  const preview = /[?&]preview\b/.test(location.search);
  let skew = 0;                         // selisih jam server dan jam HP (agar tidak bisa dicurangi ubah jam HP)
  let isLocked = null, cdTimer = null;
  const pad = n => String(n).padStart(2, '0');

  function setLocked(locked) {
    if (isLocked === locked) return;
    const wasLocked = isLocked;
    isLocked = locked;
    gate.classList.toggle('locked', locked);
    openBtn.disabled = locked;
    openBtn.classList.toggle('ready', !locked && wasLocked === true);
    openBtn.textContent = locked ? 'Belum waktunya 🔒' : 'Buka Kejutan 🎁';
    cd.hidden = !locked;
    seal.textContent = locked ? '🔒' : '🎁';
    lockMsg.textContent = locked ? `Kejutan ini terbuka tepat pukul ${CONFIG.unlockText}. Tunggu ya ⏳` : (wasLocked ? 'Sudah waktunya! 🎉' : '');
    if (wasLocked === true) { burst({ particleCount: 140, spread: 100 }); fireworks(1500); }
  }

  function tick() {
    const diff = UNLOCK_AT - (Date.now() + skew);
    if (preview || !UNLOCK_AT || diff <= 0) { setLocked(false); clearInterval(cdTimer); return; }
    setLocked(true);
    const s = Math.floor(diff / 1000);
    $('#cdD').textContent = pad(Math.floor(s / 86400));
    $('#cdH').textContent = pad(Math.floor(s % 86400 / 3600));
    $('#cdM').textContent = pad(Math.floor(s % 3600 / 60));
    $('#cdS').textContent = pad(s % 60);
  }

  async function syncClock() {
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 3000);
      const t0 = Date.now();
      const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store', signal: ctl.signal });
      clearTimeout(to);
      const d = r.headers.get('Date');
      if (d) skew = new Date(d).getTime() - (t0 + Date.now()) / 2;
    } catch (e) { /* pakai jam perangkat */ }
  }

  tick();
  cdTimer = setInterval(tick, 250);
  syncClock().then(tick);

  openBtn.addEventListener('click', () => {
    if (isLocked) return;
    Sound.init();            // harus di dalam gesture pengguna
    Sound.sfx('pop');
    Sound.startMusic();
    gate.classList.add('open');
    app.hidden = false;
    soundBtn.hidden = false;
    paintSound();
    makeBalloons();
    setTimeout(() => {
      gate.classList.add('gone');
      document.body.classList.remove('locked');
      document.body.classList.add('opened');
      splitLetters();
      observeReveals();
      burst({ particleCount: 160, spread: 100 });
      fireworks(1800);
      Sound.sfx('sparkle');
    }, 1000);
    setTimeout(() => { gate.hidden = true; }, 1900);
  });

  /* ---------- Kue ---------- */
  const cake = $('#cakeSvg'), blowBtn = $('#blowBtn'), micBtn = $('#micBtn'), micHint = $('#micHint'), wishPop = $('#wishPop');
  let blown = false, listening = false;

  function blowOut() {
    if (blown) return;
    blown = true; listening = false;
    cake.classList.add('out');
    Sound.sfx('blow');
    setTimeout(() => Sound.sfx('pop'), 380);
    setTimeout(() => {
      burst({ particleCount: 170, spread: 110 });
      fireworks(1800);
      Sound.sfx('sparkle');
      wishPop.classList.add('show');
    }, 520);
    blowBtn.textContent = 'Nyalakan lagi 🔥';
    micHint.textContent = 'Yeay! Semoga harapanmu terkabul 💫';
  }
  function relight() {
    blown = false;
    cake.classList.remove('out');
    wishPop.classList.remove('show');
    blowBtn.textContent = 'Tiup Lilin 🌬️';
    micHint.textContent = 'Atau tap langsung kuenya.';
    Sound.sfx('tap');
  }
  blowBtn.addEventListener('click', () => (blown ? relight() : blowOut()));
  cake.addEventListener('click', () => { if (!blown) blowOut(); });

  // Opsional: tiup lewat mikrofon (ada fallback tap)
  micBtn.addEventListener('click', async () => {
    if (blown) relight();
    if (listening) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micHint.textContent = 'Mikrofon tidak tersedia, tap lilinnya saja ya 😊';
      return;
    }
    let stream, ac;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      micHint.textContent = 'Izin mikrofon ditolak. Tap lilinnya saja ya 😊';
      return;
    }
    listening = true;
    micHint.textContent = 'Tiup ke mikrofon... 🌬️';
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const src = ac.createMediaStreamSource(stream);
    const an = ac.createAnalyser(); an.fftSize = 512;
    src.connect(an);
    const data = new Uint8Array(an.fftSize);
    let loud = 0;
    const started = Date.now();
    const cleanup = () => {
      listening = false;
      stream.getTracks().forEach(t => t.stop());
      ac.close().catch(() => {});
    };
    (function tick() {
      if (!listening) { cleanup(); return; }
      if (blown) { cleanup(); return; }
      if (Date.now() - started > 15000) { micHint.textContent = 'Tidak terdengar. Tap kuenya saja ya 😊'; cleanup(); return; }
      an.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / data.length);
      loud = rms > 0.18 ? loud + 1 : Math.max(0, loud - 1);
      if (loud > 14) { cleanup(); blowOut(); return; }
      requestAnimationFrame(tick);
    })();
  });

  /* ---------- Galeri ---------- */
  const track = $('#track'), lb = $('#lightbox'), lbImg = $('#lbImg');
  CONFIG.gallery.forEach(g => {
    const fig = document.createElement('figure');
    fig.className = 'polaroid';
    fig.style.setProperty('--rot', `${g.rot || 0}deg`);
    const pic = document.createElement('div');
    pic.className = 'pic';
    const cap = document.createElement('figcaption');
    cap.textContent = g.cap;
    const img = new Image();
    img.alt = g.cap; img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = () => { img.remove(); pic.classList.add('ph'); pic.textContent = g.emoji || '📸'; };
    img.src = g.src;
    pic.appendChild(img);
    fig.append(pic, cap);
    fig.addEventListener('click', () => {
      if (pic.classList.contains('ph')) return;
      lbImg.src = g.src; lbImg.alt = g.cap;
      lb.hidden = false; $('#lbClose').focus();
      Sound.sfx('tap');
    });
    track.appendChild(fig);
  });
  const scrollTrack = dir => track.scrollBy({ left: dir * Math.max(240, track.clientWidth * 0.7), behavior: 'smooth' });
  $('#prevBtn').addEventListener('click', () => { scrollTrack(-1); Sound.sfx('tap'); });
  $('#nextBtn').addEventListener('click', () => { scrollTrack(1); Sound.sfx('tap'); });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') scrollTrack(1);
    if (e.key === 'ArrowLeft') scrollTrack(-1);
  });
  const closeLb = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- Kartu doa (flip) ---------- */
  const grid = $('#wishGrid');
  CONFIG.wishes.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'flip reveal';
    b.style.transitionDelay = `${(i % 3) * 90}ms`;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML =
      `<span class="flip-in">` +
      `<span class="face front"><span class="ico">${esc(w.icon)}</span><strong>${esc(w.front)}</strong></span>` +
      `<span class="face back"><span>${esc(w.back)}</span></span>` +
      `</span>`;
    b.addEventListener('click', () => {
      const on = b.classList.toggle('on');
      b.setAttribute('aria-pressed', String(on));
      Sound.sfx('flip');
      if (on) burst({ particleCount: 30, spread: 60, startVelocity: 22, origin: { y: 0.7 }, scalar: 0.8 });
    });
    grid.appendChild(b);
  });

  /* ---------- Penutup ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  $('#replayBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    Sound.restart();
    Sound.sfx('sparkle');
    burst({ particleCount: 160, spread: 100 });
    fireworks(1800);
  });
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: document.title, text: `Ada kejutan ulang tahun buat ${CONFIG.name} 🎂`, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(location.href);
      showToast('Link disalin ✅');
    } catch (e) {
      showToast('Salin link dari kolom alamat ya 🙂');
    }
  });

})();
