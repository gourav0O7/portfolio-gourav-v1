/* ============================================================
   PROJECT SCREENS — Collect Payment (Omniful)
   Every frame is the working prototype (prototype-collect-payment.html)
   frozen at one state, in the shared phone mockup. The button opens
   the same build live, with a network switch.
   Sets window.PROJECT_SCREENS and STUDY_PAGE.screens.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'dual-payment') return;
  var PROTO = 'prototype-collect-payment.html';

  var FLOWS = [
    ['The happy path', 'One bill, split and prove, review, done.', [
      ['empty', 'Amount due', 'One order, one bill.'],
      ['partial', 'Auto-split', 'Cash in, card auto-fills the rest.'],
      ['filled', 'Split + proof', 'Cash + card, evidence.'],
      ['review', 'Review', 'One combined record.'],
      ['success', 'Collected', 'Done at the doorstep.']
    ]],
    ['One method only', 'No split needed, cash or card covers it all.', [
      ['cashonly', 'All cash', 'Full amount, one method.'],
      ['cardonly', 'All card', 'No cash at the door.']
    ]],
    ['Proof of payment', 'Capture evidence in-flow.', [
      ['methodneeded', 'Pick method', 'Amount covered, method missing.'],
      ['camera', 'Capture proof', 'Frame and shoot in-app.'],
      ['maxproof', 'Four max', 'Upload cap reached.']
    ]],
    ['Guardrails', 'Amounts that don’t add up are caught.', [
      ['proofreq', 'Proof required', 'Can’t continue without it.'],
      ['exceeds', 'Online over due', 'Blocked inline.'],
      ['overpaid', 'Overpaid', 'Exceeds the due amount.'],
      ['limit', 'Online limit', 'Explained in a sheet.'],
      ['info', 'What counts?', 'Other-method help.']
    ]],
    ['Connectivity', 'Doorsteps have dead zones.', [
      ['offline', 'Offline', 'Record now, submit later.'],
      ['slow', 'Slow', 'Heads-up, still works.'],
      ['queued', 'Queued', 'Saved offline, syncs itself.']
    ]]
  ];

  var css = [
    /* four pain points: two by two, no orphan */
    '@media (min-width: 561px) { .st-pains { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '.pay-flow + .pay-flow { margin-top: clamp(48px, 6vw, 72px); }',
    '.pay-flow__head { margin-bottom: 20px; }',
    '.pay-flow__head h3 { font-size: 20px; line-height: 1.4; font-weight: 600; letter-spacing: -.01em; }',
    '.pay-flow__head p { color: var(--text-dim); font-size: 15px; }',
    '.pay-flow .st-row { gap: 48px clamp(24px, 6vw, 72px); }',
    '.pay-live { margin-top: 24px; border: 1px solid var(--line); border-radius: 20px; padding: clamp(24px, 3vw, 32px); display: flex; align-items: center; justify-content: space-between; gap: 20px 40px; flex-wrap: wrap; }',
    '.pay-live h3 { font-size: 18px; font-weight: 600; margin-bottom: 4px; }',
    '.pay-live p { font-size: 15px; color: var(--text-dim); max-width: 60ch; }',
    '.pay-live > div { flex: 1 1 320px; }',
    /* phones: swipe one flow sideways instead of a very long column */
    '@media (max-width: 860px) {',
    '  .pay-flow .st-stage { padding-left: 0; padding-right: 0; }',
    '  .pay-flow .st-row { display: flex; flex-wrap: nowrap; justify-content: flex-start; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 0 24px 24px; scroll-padding: 0 24px; }',
    '  .pay-flow .st-figure { flex: 0 0 min(272px, 74vw); scroll-snap-align: start; }',
    '  .pay-live .btn { width: 100%; justify-content: center; }',
    '}',
    '.pay-modal { position: fixed; inset: 0; z-index: 100050; display: none; place-items: center; padding: 16px; background: rgba(16,18,23,.5); }',
    '.pay-modal.is-open { display: grid; }',
    '.pay-modal__panel { width: min(440px, 100%); height: min(900px, 100%); display: flex; flex-direction: column; background: #fff; border-radius: 20px; overflow: hidden; }',
    '.pay-modal__bar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--line); }',
    '.pay-modal button { font: 500 13px/1 Inter, sans-serif; color: var(--text-dim); height: 32px; padding: 0 12px; border: 0; border-radius: 6px; background: none; cursor: pointer; }',
    '.pay-modal button:hover { color: var(--text); }',
    '.pay-modal__net { display: flex; padding: 3px; border-radius: 9px; background: var(--bg-2); }',
    '.pay-modal__net button[aria-pressed="true"] { background: #fff; color: var(--text); box-shadow: 0 1px 3px rgba(16,18,23,.14); }',
    '.pay-modal iframe { flex: 1; width: 100%; min-height: 0; border: 0; display: block; background: #f4f5f7; }',
    'html.pay-modal-open { overflow: hidden; }'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // each frame boots its own React app, so frames wait (data-src) for the loader below
  function phone(S, seed, title) {
    return S.phone({ src: PROTO + '?seed=' + seed + '&static=1&bare=1', title: title, w: 390, h: 844 }).replace(' src="', ' data-src="');
  }
  window.payPhone = phone;

  function screens(P, S) {
    return FLOWS.map(function (f) {
      return '<div class="pay-flow"><div class="pay-flow__head"><h3>' + f[0] + '</h3><p>' + f[1] + '</p></div>' +
        S.stage(S.row(f[2].map(function (s) {
          return S.figure(phone(S, s[0], 'Collect Payment, ' + s[1]), s[1], s[2]);
        }))) + '</div>';
    }).join('') +
    '<div class="pay-live"><div><h3>Try the prototype</h3><p>Split an amount across two methods, capture proof, hit the guardrails, and complete the order. The network switch is in the top bar.</p></div>' +
      '<button type="button" class="btn btn--primary" data-open-proto>Open prototype</button></div>';
  }
  window.PROJECT_SCREENS = { tag: '18 screens, 5 flows' };
  (window.STUDY_PAGE = window.STUDY_PAGE || {}).screens = screens;

  /* ---- load frames one at a time, as they near the viewport ---- */
  window.addEventListener('load', function () {
    var queue = [], busy = false;
    function pump() {
      var f = !busy && queue.shift();
      if (!f) return;
      busy = true;
      var ended = false;
      function done() { if (ended) return; ended = true; busy = false; setTimeout(pump, 160); }
      f.addEventListener('load', done);
      setTimeout(done, 4500); // a stalled frame never blocks the rest
      f.src = f.getAttribute('data-src');
      f.removeAttribute('data-src');
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); pump(); } });
    }, { rootMargin: '400px' });
    document.querySelectorAll('iframe[data-src]').forEach(function (f) { io.observe(f); });
  });

  /* ---- live prototype modal ---- */
  var modal = null, opener = null;
  function build() {
    modal = document.createElement('div');
    modal.className = 'pay-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Collect payment, live prototype');
    modal.innerHTML = '<div class="pay-modal__panel"><div class="pay-modal__bar">' +
      '<div class="pay-modal__net" role="group" aria-label="Simulate network">' +
        '<button type="button" data-net="online">Online</button><button type="button" data-net="slow">Slow</button><button type="button" data-net="offline">Offline</button></div>' +
      '<div><button type="button" data-reset>Reset</button><button type="button" data-close>Close</button></div></div>' +
      '<iframe title="Collect payment prototype" src="' + PROTO + '?embed=1"></iframe></div>';
    document.body.appendChild(modal);
    setNet('online');
  }
  function setNet(net) {
    modal.querySelectorAll('[data-net]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-net') === net); });
  }
  function post(msg) { modal.querySelector('iframe').contentWindow.postMessage(msg, location.origin === 'null' ? '*' : location.origin); }
  function show(on) {
    modal.classList.toggle('is-open', on);
    document.documentElement.classList.toggle('pay-modal-open', on);
    if (on) modal.querySelector('[data-close]').focus(); else if (opener) opener.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var open = t.closest('[data-open-proto]');
    if (open) {
      e.preventDefault();
      if (window.caseGateLocked && window.caseGateLocked()) { if (window.caseGatePrompt) window.caseGatePrompt(); return; }
      opener = open;
      if (!modal) build();
      show(true);
      return;
    }
    if (!modal || !modal.contains(t)) return;
    var net = t.closest('[data-net]');
    if (net) { setNet(net.getAttribute('data-net')); post({ type: 'pay-net', net: net.getAttribute('data-net') }); }
    else if (t.closest('[data-reset]')) { setNet('online'); post({ type: 'pay-reset' }); }
    else if (t === modal || t.closest('[data-close]')) show(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) show(false);
  });
})();
