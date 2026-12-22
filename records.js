// =============================================================================
//  records.js — the record player's sound
//  Three loops (room-src/records.py). Nothing loads until the first play. The
//  platter takes a moment to come up to speed, and the further you stand from
//  the desk the duller and quieter it gets.
// =============================================================================
export const RECORDS = [
  { name: 'Brushes', note: 'Electric piano, slow', src: 'assets/audio/side-1.mp3', a: '#d9482b', b: '#f4e6c8' },
  { name: 'Nylon', note: 'Guitar, in three', src: 'assets/audio/side-2.mp3', a: '#1f5c4d', b: '#f2d9a0' },
  { name: 'Night drive', note: 'Synths, windows down', src: 'assets/audio/side-3.mp3', a: '#22306b', b: '#ffd21f' },
];
export function createPlayer(onState) {
  let ac, src, low, gain, el, raf = 0, near = 1;
  const P = { track: 0, playing: false, volume: 0.7, speed: 0, failed: false };
  function open() {
    if (el) return;
    el = new Audio(); el.loop = true; el.preload = 'none'; el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = false;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { ac = new AC(); src = ac.createMediaElementSource(el); low = ac.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = 0.3; gain = ac.createGain(); src.connect(low).connect(gain).connect(ac.destination); mix(0); }
    el.addEventListener('error', () => { P.failed = true; P.playing = false; onState(P); });
  }
  function mix(t = 0.4) {
    const v = P.volume * (0.4 + 0.6 * near);
    if (!ac) { if (el) el.volume = v; return; }
    low.frequency.setTargetAtTime(1500 * Math.pow(11, near), ac.currentTime, t); gain.gain.setTargetAtTime(v, ac.currentTime, t);
  }
  function spin(to, done) {                        // up to speed, or running down
    cancelAnimationFrame(raf); const from = P.speed, t0 = performance.now(), dur = to ? 900 : 700;
    const f = (now) => {
      const k = Math.min(1, (now - t0) / dur); P.speed = from + (to - from) * k * (2 - k);
      try { el.playbackRate = Math.max(0.25, P.speed); } catch (e) {}
      if (k < 1) raf = requestAnimationFrame(f); else if (done) done();
    };
    raf = requestAnimationFrame(f);
  }
  Object.assign(P, {
    play(i = P.track) {
      open(); if (ac && ac.state === 'suspended') ac.resume();
      if (i !== P.track || !el.src) { P.track = i; el.src = RECORDS[i].src; P.speed = 0; }
      P.playing = true; P.failed = false; mix(0.1); spin(1);
      const r = el.play(); if (r) r.catch((e) => { if (e.name !== 'AbortError') { P.playing = false; P.failed = true; onState(P); } });
      onState(P);
    },
    pause() { if (!P.playing) return; P.playing = false; spin(0, () => { if (!P.playing) el.pause(); }); onState(P); },
    toggle(i) { if (P.playing && (i == null || i === P.track)) P.pause(); else P.play(i == null ? P.track : i); },
    setVolume(v) { P.volume = v; if (el) mix(0.03); },
    setNear(k) { if (Math.abs(k - near) < 0.01) return; near = k; if (el) mix(); },
  });
  Object.defineProperty(P, 'progress', { get: () => (el && el.duration ? el.currentTime / el.duration : 0) });
  return P;
}
/* the paper label in the middle, drawn so it turns with the record */
export function drawLabel(cv, i) {
  const r = RECORDS[i], g = cv.getContext('2d'), n = cv.width, c = n / 2; g.clearRect(0, 0, n, n);
  g.fillStyle = r.a; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  g.fillStyle = r.b; g.beginPath(); g.arc(c, c, c * 0.93, Math.PI, 0); g.fill();
  g.fillStyle = r.a; g.textAlign = 'center'; g.font = `900 ${n * 0.13}px "Archivo", sans-serif`; g.fillText(r.name, c, n * 0.34, n * 0.72);
  g.fillStyle = r.b; g.font = `600 ${n * 0.062}px "Archivo", sans-serif`; g.fillText('33⅓', n * 0.24, n * 0.58); g.fillText(`Side ${i + 1}`, n * 0.77, n * 0.58); g.fillText('Gourav Sharma', c, n * 0.8);
  g.fillStyle = '#0a0a0b'; g.beginPath(); g.arc(c, c, n * 0.03, 0, 7); g.fill();
}
