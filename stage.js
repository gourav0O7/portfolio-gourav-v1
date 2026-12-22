// =============================================================================
//  stage.js — what happens when you walk up to something in the room
//
//  No panel: the words are set straight over the room, the way a museum letters
//  its walls. Every object is a scene made of a few beats; each beat has its own
//  lettering and its own camera aim. Scroll, swipe or the arrow keys move from
//  beat to beat, and from the last beat of one object on to the next object.
//
//  All copy is read from the page's own [data-room] sections, so there is one
//  source for the text: edit it in index.html.
//
//  A beat: { view, aim, fov, at, cls, html, name, shot }
//    view  which render to stand in (VIEWS in room.js)     aim   point to look at
//    use   what the hands do there: paint | record | dog (room.js)
//    at    where the lettering sits: left | right | low    shot  project the monitor shows
// =============================================================================
import { RECORDS } from './records.js?v=1';
import { OILS, BRUSHES } from './paint.js?v=1';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = (s, r) => { const e = $(s, r); return e ? e.innerHTML.trim() : ''; };
const text = (s, r) => { const e = $(s, r); return e ? e.textContent.trim() : ''; };

/* the projects, in the order the page lists them: featured, then the rest of the index */
export function projects() {
  const seen = new Set(), out = [];
  $$('#work .feat').forEach((a) => {
    const href = a.getAttribute('href'); seen.add(href);
    out.push({ href, name: text('.feat__t', a), who: text('.feat__meta span:last-child', a), about: text('.feat__d', a), img: $('img', a).getAttribute('src') });
  });
  const soon = $$('#work .soon__card').map((c) => ({ name: text('.soon__title', c), about: text('.wcard__desc', c) }));
  const rows = $$('#work .index__row').map((r) => ({ href: r.getAttribute('href'), name: text('.index__t', r), who: text('.index__c', r), kind: text('.index__k', r) })).filter((r) => !seen.has(r.href) || !r.href);
  rows.sort((a, b) => !a.href - !b.href).forEach((r) => { const s = soon.find((q) => q.name === r.name); out.push({ ...r, about: s ? s.about : r.kind }); });
  return out;
}

export function scenes() {
  const S = {};
  const list = projects();

  S.work = list.map((p, i) => ({
    id: i ? `work-${i + 1}` : 'work',                         // in the address, so Back from a case study returns to the same project
    view: 'work', aim: [-0.33, 2.13, 1.14], fov: 40, at: 'left', cls: 'is-work', name: p.name, shot: i, href: p.href,
    html: `<ol class="roll" style="--n:0">${list.map((q, j) => `<li data-d="${Math.max(-3, Math.min(3, j - i))}"><button type="button" data-beat="${j}"${j === i ? ' aria-current="true"' : ''}>${q.name}</button></li>`).join('')}</ol>
      <div class="roll__say"><p class="stage-s">${p.who}</p><p class="stage-p">${p.about}</p>${p.href ? `<a class="stage-go" href="${p.href}" data-dive>Open case study</a>` : '<p class="stage-soon">Coming soon</p>'}</div>`,
  }));

  const ab = $('#about');
  S.about = [
    { aim: [1.66, 2.4, 1.96], fov: 50, html: `<h2 class="stage-t">${html('.h2', ab)}</h2><p class="stage-p">${html('.lede', ab)}</p>` },
    { name: 'The basics', aim: [1.42, 2.4, 1.8], fov: 34, html: `<dl class="stage-facts">${$$('.ab-mini > div', ab).map((d) => `<div><dt>${html('dt', d)}</dt><dd>${html('dd', d)}</dd></div>`).join('')}</dl>` },
    { name: 'Where I have worked', aim: [1.84, 2.4, 2.08], fov: 38, html: `<ol class="stage-years">${$$('.ab-tl li', ab).map((l) => `<li><b>${html('b', l)}</b><span>${html('span', l)}</span></li>`).join('')}</ol><a class="stage-go" href="about.html">The full story</a>` },
  ].map((b) => ({ view: 'about', at: 'left', name: 'About', ...b }));

  const off = $('#off'), item = (k) => { const d = $(`[data-item="${k}"]`, off); return `<h2 class="stage-t">${html('h3', d)}</h2>${$$('p', d).map((p) => (p.classList.contains('off-links') ? `<p class="stage-links">${p.innerHTML}</p>` : `<p class="stage-p">${p.innerHTML}</p>`)).join('')}`; };
  S.off = [
    { view: 'off', aim: [-2.58, -0.05, 1.3], fov: 62, at: 'left', name: 'Off the clock', html: `<h2 class="stage-t">${html('.h2', off)}</h2>` },
    { id: 'cars', view: 'off', aim: [-2.58, -0.62, 1.42], fov: 34, at: 'left', name: 'Hot Wheels', html: item('cars') },
    { id: 'e30', view: 'e30', aim: [-2.56, -0.05, 2.27], fov: 32, at: 'right', name: 'BMW M3 E30', html: item('e30') },
    { id: 'social', view: 'off', aim: [-2.58, -0.75, 0.86], fov: 36, at: 'left', name: 'Cars on social', html: item('social') },
    { id: 'dog', view: 'dog', aim: [-0.86, 1.1, 0.2], fov: 44, at: 'left', name: 'Good boy', use: 'dog', html: item('dog') },
  ];
  S.paint = [{
    view: 'paint', aim: [-1.985, 1.7, 1.2], fov: 48, at: 'right', name: 'Painting', use: 'paint', cls: 'is-paint',
    html: `${item('paint')}<div class="oils" role="group" aria-label="Colour">${OILS.map((o, i) => `<button type="button" data-oil="${i}" style="--c:rgb(${o.c.join()})" aria-label="${o.name}"></button>`).join('')}</div>
      <div class="hands"><span role="group" aria-label="Brush">${BRUSHES.map((b, i) => `<button type="button" data-brush="${i}">${b.name}</button>`).join('')}</span><button type="button" data-paint="clean">Scrape it clean</button><button type="button" data-paint="save">Keep a copy</button></div>`,
  }];
  S.records = [{
    view: 'player', aim: [-1.13, 1.95, 0.86], fov: 51, at: 'right', name: 'Records', use: 'record', cls: 'is-records',
    html: `${item('records')}<ol class="discs">${RECORDS.map((r, i) => `<li><button type="button" data-disc="${i}" aria-pressed="false"><b>${r.name}</b><span>${r.note}</span></button></li>`).join('')}</ol>
      <label class="vol">Volume<input type="range" min="0" max="100" value="70" data-volume /></label>`,
  }];

  const w = $('#words');
  S.words = [
    { aim: [1.8, 2.23, 0.98], fov: 52, at: 'low', cls: 'is-title', html: `<h2 class="stage-t">${html('.h2', w).replace(/<br\s*\/?>/g, ' ')}</h2>` },
    ...$$('.quote', w).map((q) => ({ name: text('figcaption b', q), aim: [1.84, 2.21, 0.96], fov: 40, at: 'low', cls: 'is-sub', html: `<blockquote class="subs"><span>${html('blockquote', q)}</span></blockquote><p class="subs__by">${html('figcaption > span:nth-child(2)', q)}</p>` })),
  ].map((b) => ({ view: 'words', name: 'References', ...b }));

  const k = $('#capabilities');
  S.toolkit = [
    { aim: [1.02, 1.62, 0.72], fov: 50, html: `<h2 class="stage-t">${html('.h2', k)}</h2><ul class="tapes">${$$('.kit__list li', k).map((l) => `<li>${l.textContent}</li>`).join('')}</ul>` },
    { name: 'Tools and certificates', aim: [1.02, 1.62, 0.92], fov: 34, html: `<ul class="tapes tapes--big">${$$('.kit__tools .chip', k).map((l) => `<li>${l.textContent}</li>`).join('')}</ul><ul class="stage-certs">${$$('.kit__certs a', k).map((a) => `<li>${a.outerHTML}</li>`).join('')}</ul><a class="stage-go" href="resume.html">Open résumé</a>` },
  ].map((b) => ({ view: 'toolkit', at: 'left', name: 'Toolkit', ...b }));

  const n = $('#nift'), im = $('.nift-img', n);
  S.nift = [
    { aim: [-2.14, 1.56, 1.24], fov: 54, at: 'right', html: `<h2 class="stage-t">${html('.h2', n)}</h2><p class="stage-p">${html('.lede', n)}</p>` },
    { name: 'Convocation day', aim: [-1.6, 2.4, 2.06], fov: 36, at: 'right', html: `<figure class="taped"><img src="${im.getAttribute('src')}" alt="${im.alt}" /></figure><a class="stage-go" href="nift.html">The college years</a>` },
  ].map((b) => ({ view: 'nift', name: 'NIFT Kolkata', ...b }));

  const c = $('#contact'), mail = $('a[href^="mailto"]', c), li = $('a[href*="linkedin"]', c);
  S.contact = [{
    view: 'contact', aim: [0.5, 1.94, 0.86], fov: 44, at: 'left', cls: 'is-contact', name: 'Contact',
    html: `<h2 class="stage-t">${html('.outro-t', c)}</h2><p class="stage-p">${html('.lede', c)}</p><a class="stage-mail" href="${mail.href}">${mail.textContent.replace('@', '<wbr>@')}</a><p class="stage-links"><a href="${li.href}" target="_blank" rel="noopener">LinkedIn</a></p>`,
  }];
  return S;
}

/* the walk round the room, in order */
export const TOUR = ['work', 'about', 'words', 'toolkit', 'paint', 'records', 'off', 'nift', 'contact'];

/* ---------- the lettering layer ---------- */
export function createStage({ onBeat, onClose, onDive, busy = () => false }) {
  const el = $('.room-stage'), words = $('.stage-words', el), bar = $('.stage-bar', el), nextBtn = $('.stage-next', bar), backBtn = $('.stage-back', bar), ticks = $('.stage-ticks', bar);
  const S = scenes(); let key = null, i = 0, opener = null;

  const after = () => {                                         // what comes next: the next beat, or the next object
    if (i + 1 < S[key].length) return { key, i: i + 1, name: S[key][i + 1].name };
    const k = TOUR[TOUR.indexOf(key) + 1]; return k ? { key: k, i: 0, name: { work: 'Work', off: 'Off the clock', paint: 'Painting', records: 'Records' }[k] || S[k][0].name } : null;
  };
  const before = () => { if (i > 0) return { key, i: i - 1 }; const k = TOUR[TOUR.indexOf(key) - 1]; return k ? { key: k, i: S[k].length - 1 } : null; };

  function show(k, n = 0) {
    const b = S[k][n], old = key && S[key][i], same = old && old.cls === 'is-work' && b.cls === 'is-work', back = key === k && n < i;
    if (!key) opener = document.activeElement;
    key = k; i = n;
    if (same) turnReel(b, n); else {
      $$('.stage-beat', words).forEach((o) => { o.classList.remove('is-in'); o.classList.add(back ? 'is-down' : 'is-up'); o.inert = true; setTimeout(() => o.remove(), 600); });
      const d = document.createElement('div'); d.className = `stage-beat at-${b.at} ${b.cls || ''} ${back ? 'from-up' : ''}`; d.innerHTML = b.html;
      [...d.children].forEach((c, q) => c.style.setProperty('--n', q));
      words.appendChild(d); void d.offsetWidth; d.classList.add('is-in');
    }
    el.dataset.at = b.at; el.classList.add('is-open'); el.inert = false;
    const onTick = ticks.contains(document.activeElement);
    ticks.innerHTML = S[k].length > 1 ? S[k].map((_, q) => `<button type="button" data-beat="${q}" aria-label="${q + 1} of ${S[k].length}"${q === n ? ' aria-current="true"' : ''}></button>`).join('') : '';
    if (onTick) { const t = $('[aria-current]', ticks); if (t) t.focus({ preventScroll: true }); }
    const a = after(); nextBtn.hidden = !a; if (a) $('b', nextBtn).textContent = a.name;
    onBeat(k, b, n);
  }
  function turnReel(b, n) {                                      // the titles roll; only the caption is replaced
    const d = $('.stage-beat.is-in', words), t = document.createElement('div'); t.innerHTML = b.html;
    $$('.roll li', d).forEach((li, j) => { li.dataset.d = Math.max(-3, Math.min(3, j - n)); const q = li.firstChild; if (j === n) q.setAttribute('aria-current', 'true'); else q.removeAttribute('aria-current'); });
    const say = $('.roll__say', t); say.classList.add('is-new'); $('.roll__say', d).replaceWith(say);
  }
  function hide() {
    if (!key) return;
    $$('.stage-beat', words).forEach((o) => { o.classList.remove('is-in'); o.classList.add('is-up'); o.inert = true; setTimeout(() => o.remove(), 600); });
    key = null; i = 0; el.classList.remove('is-open', 'is-diving'); el.inert = true;
    const o = opener; setTimeout(() => { if (!key && o && o.focus) o.focus({ preventScroll: true }); }, 60);
  }
  const move = (d) => { const t = d > 0 ? after() : before(); if (t) show(t.key, t.i); else if (d < 0) onClose(); };

  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-beat]'), a = e.target.closest('[data-dive]');
    if (t) { const n = +t.dataset.beat; if (n !== i) show(key, n); else if (S[key][n].href) dive(S[key][n].href); }
    else if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); dive(a.getAttribute('href')); }
  });
  function dive(href) { el.classList.add('is-diving'); onDive(href); }
  nextBtn.addEventListener('click', () => move(1)); backBtn.addEventListener('click', () => onClose());

  /* one push of the wheel is one beat, however long a trackpad keeps coasting */
  let seen = 0, moved = 0, sum = 0;
  addEventListener('wheel', (e) => {
    if (document.body.classList.contains('menu-open')) return;
    const now = e.timeStamp, fresh = now - seen > 160; seen = now; if (fresh) sum = 0;
    if (now - moved < (fresh ? 420 : 950) || (!fresh && Math.abs(e.deltaY) < 30 && now - moved < 2600)) return;      // the tail of a coast never counts as a second push
    sum += e.deltaY; if (Math.abs(sum) < 24) return;
    const d = Math.sign(sum); sum = 0; moved = now;
    if (key) { if (!busy()) move(d); } else if (d > 0) show(TOUR[0]);
  }, { passive: true });
  addEventListener('keydown', (e) => {
    if (!key || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.tagName === 'INPUT') return;
    const onBtn = /^(BUTTON|A)$/.test(e.target.tagName);
    if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !onBtn)) { e.preventDefault(); move(1); }
    if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1); }
  });
  /* swipe up or down; sideways still looks around */
  let sw = null;
  addEventListener('touchstart', (e) => { sw = key && !busy() && e.target.tagName !== 'INPUT' && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  addEventListener('touchend', (e) => {
    if (!sw || !key || busy(true)) return; const dx = e.changedTouches[0].clientX - sw.x, dy = e.changedTouches[0].clientY - sw.y; sw = null;
    if (Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(dx) * 1.3) move(dy < 0 ? 1 : -1);
  }, { passive: true });

  el.inert = true;
  return { show, hide, move, el, S, focus: () => backBtn.focus({ preventScroll: true }), undive: () => el.classList.remove('is-diving'), find: (id) => { for (const k in S) { const n = S[k].findIndex((b) => b.id === id); if (n >= 0) return [k, n]; } return S[id] ? [id, 0] : null; }, get key() { return key; }, get i() { return i; }, get beat() { return key ? S[key][i] : null; } };
}
