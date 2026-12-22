/* ============================================================
   PROJECT SCREENS, Edgistify × Bisleri (route optimization)
   Every frame is a live state of the working prototypes, drawn
   with the shared mockup kit. Selecting one opens it to use.
   Sets STUDY_PAGE.hero and STUDY_PAGE.screens; needs study.js.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'route-optimization-bisleri') return;

  var SRC = { driver: 'prototype-driver-bisleri.html', admin: 'prototype-admin-bisleri.html' };
  var css = [
    '.bz { display:flex; flex-direction:column; gap:clamp(48px,6vw,80px); }',
    '.bz-group > h3 { font-size:20px; font-weight:600; letter-spacing:-.015em; line-height:1.4; }',
    '.bz-group > p { margin:6px 0 24px; color:var(--text-dim); max-width:68ch; }',
    '.bz-stack { display:grid; gap:clamp(28px,4vw,48px); }',
    '.bz-pair { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:clamp(20px,3vw,32px); }',
    '.bz-phones { display:flex; flex-wrap:wrap; justify-content:center; gap:clamp(32px,4vw,56px) clamp(24px,5vw,72px); }',
    '.bz-phones > .bz-open { width:272px; max-width:100%; } .bz-phones--4 { max-width:680px; margin:0 auto; }',
    '.bz-hero { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,248px); gap:clamp(20px,3vw,36px); align-items:center; }',
    '.bz-open { cursor:pointer; border-radius:14px; min-width:0; }',
    '.bz-open iframe { pointer-events:none; }',
    '.bz-open .st-figure { width:100%; }',
    '.bz-open .st-browser { transition:border-color .2s; } .bz-open:hover .st-browser { border-color:var(--accent); }',
    '.bz-open:hover figcaption b { color:var(--accent); }',
    '.bz-try { display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap; border:1px solid var(--line); border-radius:16px; padding:28px 32px; }',
    '.bz-try b { display:block; font-size:18px; font-weight:600; } .bz-try p { color:var(--text-dim); font-size:15px; max-width:56ch; }',
    '.bz-try__b { display:flex; gap:10px; flex-wrap:wrap; }',
    '@media (max-width:760px) { .bz-pair, .bz-hero { grid-template-columns:minmax(0,1fr); } .bz-hero > :last-child { width:min(248px,100%); margin:0 auto; } }',
    '.bz-map { height:360px; border-radius:10px; overflow:hidden; margin-bottom:12px; }',
    '@media (max-width:760px) { .bz-map { height:320px; } }',
    '.bz-modal { position:fixed; inset:0; z-index:100050; display:none; place-items:center; padding:16px; background:rgba(16,18,23,.5); }',
    '.bz-modal.is-open { display:grid; }',
    '.bz-modal__p { display:flex; flex-direction:column; background:#fff; border-radius:16px; overflow:hidden; width:min(1280px,96vw); height:min(860px,94vh); height:min(860px,94dvh); }',
    '.bz-modal--driver .bz-modal__p { width:min(460px,96vw); height:min(940px,94vh); height:min(940px,94dvh); }',
    '.bz-modal__bar { display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:10px 12px 10px 18px; border-bottom:1px solid var(--line); font-size:14px; }',
    '.bz-modal__bar span { color:var(--text-dim); font-size:13px; margin-right:auto; }',
    '.study .bz-modal__bar .btn { padding:7px 12px; font-size:13px; }',
    '.bz-modal iframe { flex:1; width:100%; border:0; background:#f5f6f8; }',
    'html.bz-lock, html.bz-lock body { overflow:hidden; }'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var S, URL = 'edgistify.com/bisleri/planner';
  function open(kind, seed, label, inner) {
    return '<div class="bz-open" role="button" tabindex="0" data-bz="' + kind + '" data-seed="' + seed + '" aria-label="Open ' + label + ' in the prototype">' + inner + '</div>';
  }
  function web(seed, title, sub) {
    return open('admin', seed, title, S.figure(S.browser({ src: SRC.admin + '?static=1&seed=' + seed, title: 'Planner: ' + title, url: URL, w: 1180, h: 760 }), title, sub));
  }
  function phone(seed, title, sub) {
    return open('driver', seed, title, S.figure(S.phone({ src: SRC.driver + '?static=1&bare=1&seed=' + seed, title: 'Driver app: ' + title, w: 390, h: 844 }), title, sub));
  }
  function group(h, p, inner) { return '<div class="bz-group"><h3>' + h + '</h3><p>' + p + '</p>' + S.stage(inner) + '</div>'; }

  var page = window.STUDY_PAGE = window.STUDY_PAGE || {};
  page.tag = '27 screens. Select any to use it';
  page.hero = function (P, Study) {
    S = Study;
    return S.stage('<div class="bz-hero">' +
      S.browser({ src: SRC.admin + '?static=1&seed=validate', title: 'Admin planner: validation', url: URL, w: 1180, h: 760 }) +
      S.phone({ src: SRC.driver + '?static=1&bare=1&seed=start', title: 'Driver app: today’s route', w: 390, h: 844, width: 248 }) + '</div>');
  };
  function phones(a) { return '<div class="bz-phones bz-phones--' + a.length + '">' + a.map(function (x) { return phone(x[0], x[1], x[2]); }).join('') + '</div>'; }
  function webs(a) { return '<div class="bz-pair">' + a.map(function (x) { return web(x[0], x[1], x[2]); }).join('') + '</div>'; }
  page.screens = function (P, Study) {
    S = Study;
    return '<div class="bz">' +
      group('Plan the day', 'Admin planner: sign in, upload, validate, assign, dispatch', webs([
        ['login', 'Sign in', 'dispatchers only'], ['upload', 'Upload', 'warehouse + daily sheet'],
        ['uploaded', 'Sheet loaded', '7 rows found'], ['validate', 'Validation', 'errors surface before anything ships'],
        ['fixed', 'All clear', 'fixed inline, dup removed'], ['vehicle', 'Assign driver', 'pick who runs the route'],
        ['route', 'Plan the route', 'choose vehicle · optimised on a live map'], ['dispatched', 'Dispatched', 'straight to the driver’s phone']])) +
      group('Planner edge cases', 'Admin planner: the mornings that go sideways', webs([
        ['overcap', 'Over capacity', '60 jars won’t fit a 3-wheeler'], ['nodrivers', 'No drivers free', 'every driver already on a route']])) +
      group('The morning run', 'Driver app: login to first doorbell', phones([
        ['login', 'Login', 'driver ID, nothing else'], ['start', 'Today’s route', 'every stop, in order'], ['map', 'Route map', 'live Google Map, all stops'],
        ['detail', 'Stop detail', 'no-lift flag front and centre'], ['call', 'Call ahead', 'confirm before you climb']])) +
      group('Proof, not promises', 'Driver app: every delivery leaves a photo behind', phones([
        ['proof', 'Proof of delivery', 'one photo at the door'], ['proofshot', 'Captured', 'timestamp + GPS locked'], ['success', 'Delivered', 'jars out, planner notified']])) +
      group('When the door doesn’t open', 'Driver app: failure is a flow, not a dead end', phones([
        ['reason', 'Can’t deliver', 'reasons the planner can act on'], ['reasonerr', '“Other” requires words', 'no silent failures'],
        ['failed', 'Failed on the list', 'undo window, then it sticks'], ['loginerr', 'Wrong password', 'recoverable, with a way out']])) +
      group('Dead zones', 'Driver app: the route doesn’t stop when the signal does', phones([
        ['offline', 'Offline banner', 'state is explicit, list still works'], ['queued', 'Saved on the phone', 'delivery recorded offline'], ['offqueue', 'Waiting to sync', 'flagged until it lands']])) +
      group('The day closes', 'Driver app: progress you can feel', phones([
        ['mid', 'Mid-route', 'delivered, failed, remaining'], ['done', 'Route complete', 'every stop accounted for']])) +
      '<div class="bz-try"><div><b>Prototypes</b><p>Run the whole day yourself. Plan a route in the console, then deliver it on the phone.</p></div><div class="bz-try__b">' +
        '<button type="button" class="btn btn--primary" data-bz="admin" data-seed="">Admin planner</button>' +
        '<button type="button" class="btn" data-bz="driver" data-seed="">Driver app</button></div></div>' +
    '</div>';
  };

  /* ---- story ---- */
  function mapSide(cls, h, map, row, steps, total, note) {
    return '<div class="sv-side ' + cls + '"><div class="sv-side__h">' + h + '</div><div class="bz-map">' + map + '</div>' +
      '<div class="sv-rows"><div class="sv-row' + (cls ? ' is-key' : '') + '"><span class="sv-row__l">' + row + '</span><span class="sv-chips">' + steps.map(function (s) { return '<i>' + s + '</i>'; }).join('') + '</span></div></div>' +
      '<div class="sv-total"><b>' + total + '</b>' + note + '</div></div>';
  }
  page.story = ['role', 'tested', 'outcomes', 'measures'];
  page.visuals = {
    challenge: function () {
      var st = window.BIS.stops(), o = { w: 360, h: 360, stops: st, depot: true, pad: [22, 26, 22, 26], pin: 8, label: 9 };
      function m(x) { var c = {}, k; for (k in o) c[k] = o[k]; for (k in x) c[k] = x[k]; return window.BIS.map(c); }
      return '<figure class="sv"><figcaption>The same 22-stop day, planned twice</figcaption><div class="sv-compare">' +
        mapSide('', 'Before', m({ parts: [10, 10, 2] }), 'By hand in Google Maps', ['Copy ten addresses', 'Plan', 'Repeat', 'Join'], '3 maps', 'The best order is lost at each join, ringed in red.') +
        mapSide('is-after', 'After', m({ route: true }), 'In the planner', ['Upload', 'Check', 'Plan'], '1 route', 'The whole day in one order, built for the vehicle.') +
        '</div></figure>';
    },
    approach: function (P, Study) {
      return Study.options({ title: P.ideation.lead, items: P.ideation.alts.map(function (a, i) {
        return { h: a.h, b: a.b.replace(/^Chosen\. /, ''), chosen: i === 2 };
      }) });
    }
  };
  /* ---- prototype window ---- */
  var modal, back;
  function show(kind, seed, from) {
    if (window.caseGateLocked && window.caseGateLocked()) { if (window.caseGatePrompt) window.caseGatePrompt(); return; }
    var drv = kind === 'driver', src = SRC[kind] + (drv ? '?embed=1' : '?') + (seed ? '&seed=' + seed : '');
    if (!modal) { modal = document.createElement('div'); document.body.appendChild(modal); }
    modal.className = 'bz-modal bz-modal--' + kind + ' is-open';
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', drv ? 'Driver app prototype' : 'Planner prototype');
    modal.innerHTML = '<div class="bz-modal__p"><div class="bz-modal__bar"><b>' + (drv ? 'Driver app' : 'Planner') + '</b><span>Login is filled in for you</span>' +
      '<button type="button" class="btn" data-bz-restart>Restart</button><button type="button" class="btn" data-bz-close>Close</button></div>' +
      '<iframe title="' + (drv ? 'Driver app' : 'Planner') + ' prototype" src="' + src + '"></iframe></div>';
    document.documentElement.classList.add('bz-lock');
    back = from; modal.querySelector('[data-bz-close]').focus();
  }
  function hide() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open'); modal.innerHTML = ''; document.documentElement.classList.remove('bz-lock');
    if (back) back.focus();
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-bz]');
    if (o) { show(o.getAttribute('data-bz'), o.getAttribute('data-seed'), o); return; }
    if (e.target === modal || e.target.closest('[data-bz-close]')) hide();
    else if (e.target.closest('[data-bz-restart]')) { var f = modal.querySelector('iframe'); f.src = f.src; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hide();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.bz-open')) { e.preventDefault(); e.target.click(); }
  });
})();
