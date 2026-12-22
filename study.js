/* ============================================================
   STUDY — renders a case study into #app from window.PROJECTS.
   One layout for every case. See CASE-STUDY-LAYOUT.md.

   Order: hero · overview · challenge · approach · screens
          · impact · reflection · next

   Per-page options (set window.STUDY_PAGE before this script):
     accent  '#5468FA'            default: by company
     hero    html | fn(P, Study)  mockup shown under the hero
     screens html | fn(P, Study)  replaces window.PROJECT_SCREENS
     tag     'string'             note beside the Screens heading
     omit    ['challenge', …]     section ids to leave out
     blocks  [{ after:'overview', node:'#id' | html, label, title }]
                                  full-width custom sections
   ============================================================ */
(function () {
  'use strict';

  /* ---------- mockup kit (also usable from screen modules) ---------- */
  function attr(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function content(o, title) {
    if (o.html != null) return '<div style="width:' + o.w + 'px;height:' + o.h + 'px">' + o.html + '</div>';
    if (o.img) return '<img src="' + attr(o.img) + '" alt="' + attr(title) + '" loading="lazy" style="width:' + o.w + 'px;height:' + o.h + 'px;object-fit:cover;object-position:top">';
    return '<iframe loading="lazy" scrolling="no" tabindex="-1" title="' + attr(title) + '" src="' + attr(o.src) + '" style="width:' + o.w + 'px;height:' + o.h + 'px"></iframe>';
  }
  // a fixed-size design (w × h) scaled to whatever width it is given
  function fit(o) {
    return '<div class="st-fit" data-w="' + o.w + '" style="aspect-ratio:' + o.w + '/' + o.h + '">' + content(o, o.title || 'Product screen') + '</div>';
  }
  function merge(d, o) { var r = {}, k; for (k in d) r[k] = d[k]; for (k in o) r[k] = o[k]; return r; }
  var Study = {
    fit: fit,
    // { src | img | html, title, w=360, h=780, width=272 }
    phone: function (o) {
      o = merge({ w: 360, h: 780 }, o);
      return '<div class="st-phone"' + (o.width ? ' style="--pw:' + o.width + 'px"' : '') + '><div class="st-phone__screen">' + fit(o) + '</div></div>';
    },
    // { src | img | html, title, url, w=1280, h=800 }
    browser: function (o) {
      o = merge({ w: 1280, h: 800 }, o);
      return '<div class="st-browser"><div class="st-browser__bar"><i></i><i></i><i></i><em>' + attr(o.url || 'app.omniful.com') + '</em></div>' + fit(o) + '</div>';
    },
    // { src | img | html, title, w=1280, h=800 }
    laptop: function (o) {
      o = merge({ w: 1280, h: 800 }, o);
      return '<div class="st-laptop"><div class="st-laptop__lid"><div class="st-laptop__screen">' + fit(o) + '</div></div><div class="st-laptop__base"></div></div>';
    },
    figure: function (frame, title, sub) {
      return '<figure class="st-figure">' + frame + (title ? '<figcaption><b>' + title + '</b>' + (sub || '') + '</figcaption>' : '') + '</figure>';
    },
    row: function (items) { return '<div class="st-row">' + items.join('') + '</div>'; },
    stage: function (inner) { return '<div class="st-stage">' + inner + '</div>'; },
    scale: scale
  };
  window.Study = Study;

  var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { size(e.target); }); }) : null;
  function size(el) {
    var w = el.clientWidth, c = el.firstElementChild;
    if (w && c) c.style.transform = 'scale(' + (w / +el.getAttribute('data-w')) + ')';
  }
  function scale(root) {
    (root || document).querySelectorAll('.st-fit').forEach(function (el) { size(el); if (ro) ro.observe(el); });
  }

  /* ---------- page ---------- */
  var key = window.PROJECT_KEY;
  var P = (window.PROJECTS || {})[key];
  var root = document.getElementById('app');
  if (!root) return;
  if (!P) { root.innerHTML = '<p style="padding:120px 24px">Project not found.</p>'; return; }
  var cfg = window.STUDY_PAGE || {};
  document.title = P.title + ' · Gourav Sharma';

  var accent = cfg.accent || (/^Edgistify/.test(P.client) ? '#0e6b5c' : '#5468fa');
  var st = document.documentElement.style;
  st.setProperty('--accent', accent);
  st.setProperty('--accent-2', accent);
  st.setProperty('--accent-soft', accent + '17');
  st.setProperty('--accent-glow', accent + '47');
  st.setProperty('--line-accent', accent + '4d');

  var ORDER = ['demand-forecasting', 'dual-payment', 'bulk-otp', 'route-optimization-bisleri', 'omniful-ds',
    'app-builder-shopify', 'vehicle-maintenance', 'edgistify-website'];
  var at = ORDER.indexOf(key);
  function hrefOf(k) { return 'project-' + (k === 'omniful-ds' ? 'design-system-omniful' : k) + '.html'; }
  function caseAt(i) { return ORDER[(i + ORDER.length) % ORDER.length]; }
  function val(v) { return typeof v === 'function' ? v(P, Study) : (v || ''); }
  var omit = cfg.omit || [];

  var n = 0;
  function num() { n += 1; return ('0' + n).slice(-2); }
  function sec(id, name, inner) {
    return '<section class="st-sec" id="' + id + '"><div class="st-wrap"><div class="st-split">' +
      '<h2 class="st-side"><small>' + num() + '</small>' + name + '</h2>' +
      '<div class="st-main">' + inner + '</div></div></div></section>';
  }
  function wide(id, name, title, aside, inner) {
    var head = (name || title) ?
      '<div class="st-wide__head"><div>' + (name ? '<small>' + num() + ' ' + name + '</small>' : '') +
      (title ? '<h2 class="st-h">' + title + '</h2>' : '') + '</div>' +
      (aside ? '<p class="st-wide__aside">' + aside + '</p>' : '') + '</div>' : '';
    return '<section class="st-sec" id="' + id + '"><div class="st-wrap">' + head + inner + '</div></section>';
  }
  function point(re) {
    var pts = (P.interviewer && P.interviewer.points) || [];
    for (var i = 0; i < pts.length; i++) if (re.test(pts[i].h)) return pts[i];
    return null;
  }

  var parts = {
    overview: function () {
      return P.overview ? sec('overview', 'Overview', '<div class="st-prose">' + P.overview.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>') : '';
    },
    challenge: function () {
      if (!P.challenge) return '';
      var h = '<p class="st-lead">' + P.challenge + '</p>';
      if (P.insights && P.insights.lead) h += '<p class="st-prose">' + P.insights.lead + '</p>';
      if (P.insights && P.insights.pains && P.insights.pains.length) {
        h += '<div class="st-pains">' + P.insights.pains.map(function (p) { return '<div class="st-pain"><h4>' + p.h + '</h4><p>' + p.b + '</p></div>'; }).join('') + '</div>';
      }
      var ev = P.evidence;
      if (ev && (ev.quote || ev.sample)) {
        h += '<figure class="st-quote">' + (ev.quote ? '<blockquote>“' + ev.quote.text + '”</blockquote><figcaption>' + ev.quote.who + '</figcaption>' : '') +
          (ev.sample ? '<p><b>Research</b> ' + ev.sample + '</p>' : '') + '</figure>';
      }
      return sec('challenge', 'The challenge', h);
    },
    approach: function () {
      if (!P.sections || !P.sections.length) return '';
      var h = '<h3 class="st-h">Designing the solution.</h3><ol class="st-steps">' + P.sections.map(function (s) {
        return '<li class="st-step"><span class="st-step__k">' + s.k + '</span><div><h3>' + s.h + '</h3><div>' + s.b + '</div></div></li>';
      }).join('') + '</ol>';
      var hard = point(/hardest|decision|the call/i), text = '', label = 'The hardest call';
      if (hard) text = hard.b;
      else if (P.ideation && P.ideation.tradeoff) { text = P.ideation.tradeoff; label = 'The tradeoff'; }
      else if (P.validation && P.validation.changes && P.validation.changes.length) {
        var c = P.validation.changes[0]; text = '<b>' + c.h + '.</b> ' + c.b; label = 'A decision that mattered';
      }
      if (text) h += '<aside class="st-call"><span class="st-call__lbl">' + label + '</span><div>' + text + '</div></aside>';
      return sec('approach', 'Approach', h);
    },
    screens: function () {
      var inner = val(cfg.screens), PS = window.PROJECT_SCREENS, tag = cfg.tag || (PS && PS.tag) || '';
      if (!inner && PS) {
        inner = '<div class="p-screens">' +
          (PS.driver ? '<div class="p-screens__group">' + PS.driver + '</div>' : '') +
          (PS.admin ? '<div class="p-screens__group">' + PS.admin + '</div>' : '') +
        '</div>' + (PS.live || '');
      }
      return inner ? wide('screens', 'Screens', 'The product.', tag, inner) : '';
    },
    impact: function () {
      var m = P.impact && P.impact.metrics;
      if (!m || !m.length) return '';
      return wide('impact', 'Impact', 'What changed.', 'Measured', '<div class="st-metrics">' + m.map(function (x) {
        return '<div class="st-metric"><div class="st-metric__nums">' +
          (x.before && x.after ? '<span class="st-metric__before">' + x.before + '</span><span>→</span><span>' + x.after + '</span>' : '<span>' + (x.after || x.value || '') + '</span>') +
          '</div><div class="st-metric__label">' + x.label + '</div>' + (x.source ? '<div class="st-metric__src">' + x.source + '</div>' : '') + '</div>';
      }).join('') + '</div>' + (P.impact.note ? '<p class="st-impact__note">' + P.impact.note + '</p>' : ''));
    },
    reflection: function () {
      if (!P.interviewer) return '';
      var take = (P.interviewer.lead || '').replace(/^What I want you to remember:\s*/i, '');
      var more = point(/more time|revisit/i), notes = '';
      if (P.learning && P.learning.b) notes += '<div class="st-note"><h4>' + (P.learning.h || 'What surprised me') + '</h4><p>' + P.learning.b + '</p></div>';
      if (more) notes += '<div class="st-note"><h4>What I’d revisit</h4><p>' + more.b + '</p></div>';
      return sec('reflection', 'Reflection', (take ? '<p class="st-lead">' + take + '</p>' : '') + (notes ? '<div class="st-notes">' + notes + '</div>' : ''));
    }
  };

  var blocks = cfg.blocks || [], moves = [];
  function blocksAfter(id) {
    return blocks.filter(function (b) { return b.after === id; }).map(function (b) {
      var slotId = 'st-block-' + moves.length, inner;
      if (b.node) { moves.push({ slot: slotId, node: b.node }); inner = '<div id="' + slotId + '"></div>'; }
      else { moves.push(null); inner = val(b.html); }
      return wide(b.id || slotId + '-sec', b.label, b.title, b.aside, inner);
    }).join('');
  }
  var body = ['overview', 'challenge', 'approach', 'screens', 'impact', 'reflection'].map(function (id) {
    return (omit.indexOf(id) > -1 ? '' : parts[id]()) + blocksAfter(id);
  }).join('');

  var nav = '<nav class="st-nav"><div class="st-wrap"><a class="st-brand" href="index.html">Gourav Sharma</a>' +
    '<div class="st-nav__links"><a href="index.html#work">Work</a><a href="about.html">About</a><a href="resume.html">Resume</a></div></div></nav>';

  var heroVisual = val(cfg.hero);
  var hero = '<header class="st-hero"><div class="st-wrap">' +
    '<a class="st-back" href="index.html#work">← All work</a>' +
    '<div class="st-kicker"><span>' + P.client + '</span><span>' + P.year + '</span></div>' +
    '<h1 class="st-title">' + P.title + '</h1>' +
    '<p class="st-one">' + P.one + '</p>' +
    '<dl class="st-facts">' + [['Role', 'role'], ['Timeline', 'timeline'], ['Platform', 'platform'], ['Team', 'team']].map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + P.meta[f[1]] + '</dd></div>';
    }).join('') + '</dl>' +
    (heroVisual ? '<div class="st-herostage">' + heroVisual + '</div>' : '') +
  '</div></header>';

  var next = '';
  if (at > -1) {
    var prevK = caseAt(at - 1), nextK = caseAt(at + 1);
    next = '<nav class="st-next" aria-label="More case studies"><div class="st-wrap"><div class="st-next__row">' +
      '<a href="' + hrefOf(prevK) + '"><span>← Previous case</span><b>' + window.PROJECTS[prevK].title + '</b></a>' +
      '<a href="' + hrefOf(nextK) + '"><span>Next case →</span><b>' + window.PROJECTS[nextK].title + '</b></a>' +
    '</div></div></nav>';
  }
  var foot = '<footer class="st-foot"><div class="st-wrap"><span>© 2026 Gourav Sharma</span><nav>' +
    '<a href="mailto:gouravsharma.ux@gmail.com">Email</a>' +
    '<a href="https://www.linkedin.com/in/gourav-sharmaux/" target="_blank" rel="noopener">LinkedIn</a>' +
    '<a href="resume.html">Resume</a></nav></div></footer>';

  // Cases marked open in projects-data skip the NDA gate (no #caseGate id).
  var gate = P.open === true ? '<div class="case-gatewrap">' : '<div class="case-gatewrap is-arming" id="caseGate">';
  root.innerHTML = nav + '<main>' + hero + gate + body + '</div>' + next + '</main>' + foot;

  moves.forEach(function (m) {
    if (!m) return;
    var node = document.querySelector(m.node), slot = document.getElementById(m.slot);
    if (node && slot) { node.hidden = false; slot.appendChild(node); }
  });
  if (typeof window.initLaptops === 'function') window.initLaptops(root);
  if (typeof window.initMockupScale === 'function') window.initMockupScale(root);
  scale(root);

  var g = document.createElement('script');
  g.src = 'case-gate.js';
  document.body.appendChild(g);
})();
