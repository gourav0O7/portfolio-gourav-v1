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
    '.bz-phones { display:grid; grid-template-columns:repeat(3,minmax(0,272px)); justify-content:space-evenly; gap:clamp(32px,4vw,56px) 24px; }',
    '.bz-hero { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,248px); gap:clamp(20px,3vw,36px); align-items:center; }',
    '.bz-open { cursor:pointer; border-radius:14px; min-width:0; }',
    '.bz-open iframe { pointer-events:none; }',
    '.bz-open .st-figure { width:100%; }',
    '.bz-open .st-browser { transition:border-color .2s; } .bz-open:hover .st-browser { border-color:var(--accent); }',
    '.bz-open:hover figcaption b { color:var(--accent); }',
    '.bz-try { display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap; border:1px solid var(--line); border-radius:16px; padding:28px 32px; }',
    '.bz-try b { display:block; font-size:18px; font-weight:600; } .bz-try p { color:var(--text-dim); font-size:15px; max-width:56ch; }',
    '.bz-try__b { display:flex; gap:10px; flex-wrap:wrap; }',
    '@media (max-width:900px) { .bz-phones { grid-template-columns:repeat(2,minmax(0,272px)); } }',
    '@media (max-width:760px) { .bz-pair, .bz-hero { grid-template-columns:minmax(0,1fr); } .bz-hero > :last-child { width:min(248px,100%); margin:0 auto; } }',
    '@media (max-width:560px) { .bz-phones { grid-template-columns:minmax(0,272px); justify-content:center; } }',
    '.bz-map { height:360px; border-radius:10px; overflow:hidden; margin-bottom:12px; }',
    '.bz-pilot { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:clamp(24px,3vw,40px); }',
    '.bz-pilot h3 { font-size:18px; font-weight:600; line-height:1.45; } .bz-pilot h3 + p { margin-top:6px; color:var(--text-dim); font-size:15px; }',
    '.bz-ba { background:var(--bg-2); border-radius:16px; padding:24px; display:grid; gap:20px; margin-bottom:20px; }',
    '.bz-ba small { display:block; font-size:13px; font-weight:600; color:var(--text-faint); margin-bottom:8px; } .bz-ba div:last-child > small { color:var(--accent); }',
    '.bz-ui { background:#fff; border:1px solid var(--line-2); border-radius:10px; padding:14px 16px; min-height:112px; font-family:Poppins,sans-serif; font-size:14px; line-height:1.5; color:#16211f; }',
    '.bz-ui:not(.bz-ui--row) { display:grid; align-content:center; justify-items:start; }',
    '.bz-ui b { display:block; font-weight:600; font-size:15px; } .bz-ui p { color:#5f6e6b; }',
    '.bz-ui em { font-style:normal; color:#c93a32; } .bz-ui .t { display:inline-block; background:#fbedec; color:#c93a32; font-weight:600; font-size:12.5px; border-radius:6px; padding:2px 9px; margin-bottom:6px; }',
    '.bz-ui--row { display:grid; align-content:center; grid-template-columns:52px minmax(0,1fr); align-items:center; } .bz-ui--row > strong { font-size:20px; font-weight:600; color:#c93a32; line-height:1.2; } .bz-ui--row > strong span { display:block; font-size:12.5px; font-weight:500; color:#5f6e6b; }',
    '@media (max-width:760px) { .bz-pilot { grid-template-columns:minmax(0,1fr); } .bz-map { height:320px; } }',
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

  var S;
  function open(kind, seed, label, inner) {
    return '<div class="bz-open" role="button" tabindex="0" data-bz="' + kind + '" data-seed="' + seed + '" aria-label="Open ' + label + ' in the prototype">' + inner + '</div>';
  }
  function web(seed, title, sub) {
    return open('admin', seed, title, S.figure(S.browser({ src: SRC.admin + '?static=1&seed=' + seed, title: 'Planner: ' + title, url: 'planner.edgistify.com/bisleri' }), title, sub));
  }
  function phone(seed, title, sub) {
    return open('driver', seed, title, S.figure(S.phone({ src: SRC.driver + '?static=1&bare=1&seed=' + seed, title: 'Driver app: ' + title, w: 390, h: 844 }), title, sub));
  }
  function group(h, p, inner) { return '<div class="bz-group"><h3>' + h + '</h3><p>' + p + '</p>' + S.stage(inner) + '</div>'; }

  var page = window.STUDY_PAGE = window.STUDY_PAGE || {};
  page.tag = 'Select any screen to use it';
  page.hero = function (P, Study) {
    S = Study;
    return S.stage('<div class="bz-hero">' +
      S.browser({ src: SRC.admin + '?static=1&seed=route', title: 'Planner: the whole day on one route', url: 'planner.edgistify.com/bisleri' }) +
      S.phone({ src: SRC.driver + '?static=1&bare=1&seed=start', title: 'Driver app: today’s stops', w: 390, h: 844, width: 248 }) + '</div>');
  };
  page.screens = function (P, Study) {
    S = Study;
    return '<div class="bz">' +
      group('Check the list on upload', 'Planner, on the web', '<div class="bz-stack">' +
        web('validate', 'Problems first, with the row number', 'Missing, wrong and repeated rows sit on top.') +
        '<div class="bz-pair">' + web('uploaded', 'Upload', 'The day’s Excel, mapped at once.') + web('fixed', 'All clear', 'Nothing is planned until every row is ready.') + '</div></div>') +
      group('Plan the whole day', 'Planner, on the web', '<div class="bz-stack">' +
        web('route', 'One route, 22 stops', 'Pick the vehicle, then drag to adjust.') +
        '<div class="bz-pair">' + web('vehicle', 'The planner picks the driver', 'The one step we kept human.') + web('dispatched', 'Dispatched', 'The route lands on the driver’s phone.') + '</div></div>') +
      group('Run the route', 'Driver, on the phone', '<div class="bz-phones">' +
        phone('map', 'The full route', 'Every stop, in order.') + phone('detail', 'No lift, said first', 'The tag reads before the address.') + phone('call', 'Call ahead', 'Someone meets you at the gate.') +
        phone('proofshot', 'Proof at the door', 'One photo, with location.') + phone('success', 'Delivered', 'Straight on to the next stop.') + phone('done', 'Day complete', 'Every stop accounted for.') + '</div>') +
      group('When a drop goes wrong', 'Driver, on the phone', '<div class="bz-phones">' +
        phone('reasonerr', 'A reason, every time', '“Other” has to be explained.') + phone('failed', 'Marked failed', 'Five seconds to undo.') + phone('queued', 'No signal', 'Saved on the phone, synced later.') + '</div>') +
      '<div class="bz-try"><div><b>Run the day yourself</b><p>Plan a route as the planner, then deliver it as the driver.</p></div><div class="bz-try__b">' +
        '<button type="button" class="btn btn--primary" data-bz="admin" data-seed="">Open the planner</button>' +
        '<button type="button" class="btn" data-bz="driver" data-seed="">Open the driver app</button></div></div>' +
    '</div>';
  };

  /* ---- story ---- */
  function mapSide(cls, h, map, row, steps, total, note) {
    return '<div class="sv-side ' + cls + '"><div class="sv-side__h">' + h + '</div><div class="bz-map">' + map + '</div>' +
      '<div class="sv-rows"><div class="sv-row' + (cls ? ' is-key' : '') + '"><span class="sv-row__l">' + row + '</span><span class="sv-chips">' + steps.map(function (s) { return '<i>' + s + '</i>'; }).join('') + '</span></div></div>' +
      '<div class="sv-total"><b>' + total + '</b>' + note + '</div></div>';
  }
  function pilot(change, before, after) {
    return '<div><div class="bz-ba"><div><small>Before</small>' + before + '</div><div><small>After</small>' + after + '</div></div><h3>' + change.h + '</h3><p>' + change.b + '</p></div>';
  }
  page.story = ['role', 'outcomes', 'measures'];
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
  page.blocks = [{ after: 'approach', label: 'Pilot', title: 'Two changes from the depot.', html: function (P) {
    var c = P.validation.changes;
    return '<p class="st-prose" style="margin:-16px 0 28px">' + P.validation.lead + '</p><div class="bz-pilot">' +
      pilot(c[0], '<div class="bz-ui"><b>Wrong pincode</b><p>Unit 4B, Kamala Mills, Lower Parel, Mumbai <em>400103</em></p></div>',
        '<div class="bz-ui bz-ui--row"><strong><span>Row</span>17</strong><div><b>Wrong pincode</b><p>Unit 4B, Kamala Mills, Lower Parel, Mumbai <em>400103</em></p></div></div>') +
      pilot(c[1], '<div class="bz-ui"><b>Sea Breeze CHS</b><p>302, Sea Breeze CHS, no lift, Carter Rd, Bandra West, Mumbai 400050</p></div>',
        '<div class="bz-ui"><span class="t">No lift</span><b>Sea Breeze CHS</b><p>302, Sea Breeze CHS, Carter Rd, Bandra West, Mumbai 400050</p></div>') + '</div>';
  } }];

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
