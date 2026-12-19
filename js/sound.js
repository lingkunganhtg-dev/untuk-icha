/* ==========================================================
   sound.js: musik & efek suara tanpa file audio (Web Audio API)
   - Melodi "Happy Birthday" disintesis (tanpa mp3, bebas hak cipta)
   - Jika assets/music.mp3 ada, file itu dipakai sebagai gantinya
   - AudioContext baru dibuat setelah interaksi pertama (aturan browser)
   ========================================================== */
const Sound = (() => {
  'use strict';

  const MUSIC_SRC = 'assets/music.mp3';
  const BEAT = 0.62;                       // detik per ketukan (tempo santai)
  const STORE_KEY = 'bday-muted';

  const NOTE = { G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const CHORD = { C: [130.81, 164.81, 196.0], G: [98.0, 123.47, 146.83], F: [87.31, 110.0, 130.81] };
  const LINES = [
    { notes: [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2]], chords: ['C', 'G'] },
    { notes: [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2]], chords: ['G', 'C'] },
    { notes: [['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2]], chords: ['C', 'F'] },
    { notes: [['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]], chords: ['F', 'C'] }
  ];

  let ctx = null, master, musicGain, sfxGain, noiseBuf, bus = null;
  let audioEl = null, loopTimer = null, endAt = 0;
  let playing = false, mode = null;        // mode: 'mp3' | 'synth'
  let muted = false;
  try { muted = localStorage.getItem(STORE_KEY) === '1'; } catch (e) { /* abaikan */ }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();   master.gain.value = muted ? 0 : 1;  master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.32;       musicGain.connect(master);
    sfxGain = ctx.createGain();   sfxGain.gain.value = 0.5;          sfxGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(freq, t, dur, vol, type, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(Math.max(vol * 0.5, 0.0002), t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // jadwalkan satu putaran lagu mulai dari t0, kembalikan waktu selesai
  function scheduleOnce(t0) {
    let t = t0;
    LINES.forEach(line => {
      const total = line.notes.reduce((s, n) => s + n[1], 0);
      const half = (total / 2) * BEAT;
      line.chords.forEach((c, i) => CHORD[c].forEach(f => tone(f, t + i * half, half * 1.02, 0.09, 'sine', bus)));
      line.notes.forEach(([n, b]) => {
        const d = b * BEAT;
        tone(NOTE[n], t, d * 0.95, 0.5, 'triangle', bus);
        tone(NOTE[n] * 2, t, d * 0.6, 0.07, 'sine', bus);
        t += d;
      });
      t += BEAT * 0.4;
    });
    return t;
  }

  function armLoop() {
    clearTimeout(loopTimer);
    const ms = Math.max(0, (endAt - ctx.currentTime - 0.5) * 1000);
    loopTimer = setTimeout(() => {
      if (!playing || mode !== 'synth') return;
      endAt = scheduleOnce(endAt + 1.2);
      armLoop();
    }, ms);
  }

  function startSynth() {
    if (!ctx || !playing) return;
    mode = 'synth';
    bus = ctx.createGain(); bus.connect(musicGain);
    endAt = scheduleOnce(ctx.currentTime + 0.15);
    armLoop();
  }

  function tryMp3() {
    return new Promise(resolve => {
      let done = false;
      const a = new Audio();
      a.loop = true; a.volume = 0.55; a.muted = muted; a.preload = 'auto';
      const fail = () => { if (!done) { done = true; resolve(false); } };
      a.addEventListener('error', fail, { once: true });
      a.src = MUSIC_SRC;
      const p = a.play();
      if (p && p.then) {
        p.then(() => {
          if (done) { a.pause(); return; }
          done = true; audioEl = a; mode = 'mp3'; resolve(true);
        }).catch(fail);
      }
      setTimeout(fail, 3000);
    });
  }

  function startMusic() {
    if (playing) return;
    playing = true;
    init();
    tryMp3().then(ok => { if (!ok) startSynth(); });
  }

  function stopMusic() {
    playing = false; mode = null;
    clearTimeout(loopTimer);
    if (bus) { try { bus.disconnect(); } catch (e) { /* abaikan */ } bus = null; }
    if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; audioEl = null; }
  }

  function restart() { stopMusic(); startMusic(); }

  function applyMute() {
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.04);
    if (audioEl) audioEl.muted = muted;
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem(STORE_KEY, muted ? '1' : '0'); } catch (e) { /* abaikan */ }
    applyMute();
    return muted;
  }

  function sfx(name) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'pop': {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(700, t);
        o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
        g.gain.setValueAtTime(0.8, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.16);
        break;
      }
      case 'sparkle':
        [1318.5, 1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.06, 0.28, 0.22, 'sine', sfxGain));
        break;
      case 'flip':
        tone(520, t, 0.09, 0.3, 'triangle', sfxGain);
        tone(780, t + 0.05, 0.12, 0.3, 'triangle', sfxGain);
        break;
      case 'blow': {
        const s = ctx.createBufferSource(); s.buffer = noiseBuf;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.7;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.9, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t, 0, 0.85);
        break;
      }
      case 'tap':
        tone(660, t, 0.08, 0.25, 'sine', sfxGain);
        break;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    if (document.hidden) {
      ctx.suspend(); clearTimeout(loopTimer);
      if (audioEl) audioEl.pause();
    } else {
      ctx.resume().then(() => { if (mode === 'synth') armLoop(); });
      if (audioEl) audioEl.play().catch(() => {});
    }
  });

  return { init, startMusic, stopMusic, restart, toggleMute, isMuted: () => muted, sfx };
})();
