/* ============================================================
   PROJECT SCREENS, Bulk OTP Verification (Omniful)
   Every frame is the working prototype (prototype-bulk-otp.html)
   frozen at one of its seed states, so the screens and the live
   build are the same thing. "Open prototype" runs it in a modal.
   Fills window.STUDY_PAGE (hero + screens) for study.js.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'bulk-otp') return;

  var PROTO = 'prototype-bulk-otp.html';
  function src(seed) { return PROTO + '?static=1&bare=1&seed=' + seed; }

  var css =
    '.otp-group + .otp-group { margin-top: 56px; }' +
    '.otp-group__head { margin-bottom: 20px; }' +
    '.otp-group__head h3 { font-size: 20px; line-height: 1.4; font-weight: 600; letter-spacing: -.01em; }' +
    '.otp-group__head p { font-size: 15px; color: var(--text-dim); }' +
    '.otp-frames { display: grid; grid-template-columns: repeat(3, 264px); justify-content: center; gap: 48px clamp(24px, 5vw, 72px); padding: 16px 0; --pw: 264px; }' +
    '.otp-frames--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; --pw: 228px; }' +
    '.otp-try { margin-top: 24px; display: flex; align-items: center; justify-content: space-between; gap: 20px 32px; flex-wrap: wrap; border: 1px solid var(--line); border-radius: 12px; padding: 24px 28px; }' +
    '.otp-try p { flex: 1 1 320px; color: var(--text-dim); max-width: 62ch; }' +
    '@media (max-width: 1040px) {' +
      '.otp-frames, .otp-frames--4 { display: flex; justify-content: flex-start; gap: 24px; overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 20px; --pw: 240px; }' +
      '.otp-frames .st-figure { flex: 0 0 240px; scroll-snap-align: center; }' +
    '}' +
    '.otp-modal { position: fixed; inset: 0; z-index: 1000; display: none; align-items: center; justify-content: center; padding: 16px; }' +
    '.otp-modal.is-open { display: flex; }' +
    '.otp-modal__scrim { position: absolute; inset: 0; background: rgba(16,18,23,.5); }' +
    '.otp-modal__panel { position: relative; width: min(460px, 100%); height: min(900px, 100%); display: flex; flex-direction: column; background: var(--bg-2); border-radius: 16px; overflow: hidden; }' +
    '.otp-modal__bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 10px 12px 10px 16px; background: #fff; border-bottom: 1px solid var(--line); font-size: 13px; color: var(--text-dim); }' +
    '.otp-modal__bar b { color: var(--text); font-weight: 600; }' +
    '.otp-modal__net { display: flex; gap: 2px; padding: 3px; background: var(--bg-2); border-radius: 8px; }' +
    '.otp-modal__bar button { font-size: 13px; font-weight: 500; border: 0; background: none; color: var(--text-dim); padding: 6px 10px; border-radius: 6px; }' +
    '.otp-modal__bar button:hover { color: var(--text); }' +
    '.otp-modal__net button.is-on { background: #fff; color: var(--text); box-shadow: 0 1px 2px rgba(16,18,23,.14); }' +
    '.otp-modal__frame { flex: 1; width: 100%; border: 0; display: block; }' +
    'html.otp-modal-open { overflow: hidden; }';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // [seed, title, one line]
  var GROUPS = [
    { h: 'The happy path', p: 'Pick the set, one code clears it.', f: [
      ['', 'The stop', 'Every parcel, one customer'],
      ['select', 'Pick the set', 'Keep some back if you need'],
      ['otp', 'One code', 'A single OTP for the set'],
      ['typed', 'Code entered', 'Ready to verify'],
      ['success', 'Verified', 'Five parcels, one moment'],
      ['done', 'All cleared', 'Status per parcel'] ] },
    { h: 'When the code fights back', p: 'Wrong, locked and expired are all handled in place.', f: [
      ['error', 'Wrong code', 'Attempts counted down'],
      ['locked', 'Locked', 'A cool-down, not a dead end'],
      ['expired', 'Expired', 'Resend without starting over'] ] },
    { h: 'Connectivity', p: 'Doorsteps have dead zones.', f: [
      ['slow', 'Slow start', 'Skeleton, not a spinner'],
      ['sending', 'Sending', 'Code on a weak signal'],
      ['sendfail', 'Send failed', 'Retry in place'],
      ['offline', 'Offline', 'State is explicit'] ] },
    { h: 'Edge cases', p: 'Partial handovers and awkward data.', f: [
      ['verified', 'Partial set', 'Some now, the rest later'],
      ['longname', 'Long everything', 'Names and addresses stretch'],
      ['empty', 'Nothing left', 'The empty stop'] ] }
  ];
  var total = GROUPS.reduce(function (n, g) { return n + g.f.length; }, 0);

  function screens(P, S) {
    return GROUPS.map(function (g) {
      return '<div class="otp-group"><div class="otp-group__head"><h3>' + g.h + '</h3><p>' + g.p + '</p></div>' +
        '<div class="p-screens__group"><div class="otp-frames' + (g.f.length === 4 ? ' otp-frames--4' : '') + '">' +
          g.f.map(function (f) { return S.figure(S.phone({ src: src(f[0]), title: 'Bulk OTP: ' + f[1], h: 782 }), f[1], f[2]); }).join('') +
        '</div></div></div>';
    }).join('') +
    '<div class="otp-try"><p>Step through the full flow yourself: every network state, error and edge case above.</p>' +
      '<button type="button" class="btn btn--primary" data-open-otp>Open prototype</button></div>';
  }

  window.STUDY_PAGE = {
    tag: total + ' screens',
    hero: function (P, S) {
      return S.stage(S.row([
        S.phone({ src: src(''), title: 'Bulk OTP: every parcel for one customer', h: 782 }),
        S.phone({ src: src('typed'), title: 'Bulk OTP: one code for the set', h: 782 }),
        S.phone({ src: src('done'), title: 'Bulk OTP: all parcels verified', h: 782 })
      ]));
    },
    screens: screens,
    story: ['role', 'options', 'tested', 'outcomes', 'measures'],
    visuals: {
      challenge: function (P, S) {
        var each = ['Send', 'Ask', 'Type', 'Deliver'];
        return S.compare({
          title: 'One customer, five parcels, one stop',
          before: { rows: [1, 2, 3, 4, 5].map(function (n) { return { label: 'Parcel ' + n, steps: each }; }),
            total: '5 codes', note: 'The same person proves the same thing five times.' },
          after: { rows: [
            { label: 'Parcels 1 to 5', steps: ['Pick the set'] },
            { label: 'One OTP', steps: ['Send', 'Ask', 'Type'], key: true },
            { label: 'Parcels 1 to 5', steps: ['Verified', 'Deliver'] } ],
            total: '1 code', note: 'Same security, asked for once.' }
        });
      },
      approach: function (P, S) {
        return S.flow({ title: 'The new flow at the door', steps: [
          { t: 'Pick', s: 'All parcels by default, fewer if needed' },
          { t: 'One code', s: 'Covers the picked set', key: true },
          { t: 'Verified', s: 'Each parcel shows its own status' },
          { t: 'Hand over', s: 'The rest stay pending for later' } ] });
      }
    }
  };

  /* ---- live prototype modal ---- */
  var modal = null, opener = null;
  function build() {
    var m = document.createElement('div');
    m.className = 'otp-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', 'Bulk OTP Verification, live prototype');
    m.innerHTML = '<div class="otp-modal__scrim" data-close></div><div class="otp-modal__panel"><div class="otp-modal__bar">' +
      '<span>Demo OTP <b>4819</b></span>' +
      '<div class="otp-modal__net" role="group" aria-label="Simulate network">' +
        '<button type="button" data-net="online" class="is-on">Online</button><button type="button" data-net="slow">Slow</button><button type="button" data-net="offline">Offline</button></div>' +
      '<span><button type="button" data-reset>Reset</button><button type="button" data-close>Close</button></span></div>' +
      '<iframe class="otp-modal__frame" title="Bulk OTP prototype" src="' + PROTO + '?embed=1"></iframe></div>';
    document.body.appendChild(m);
    return m;
  }
  function open(btn) {
    modal = modal || build(); opener = btn;
    document.documentElement.classList.add('otp-modal-open');
    modal.classList.add('is-open');
    modal.querySelector('button[data-close]').focus();
  }
  function close() {
    modal.classList.remove('is-open');
    document.documentElement.classList.remove('otp-modal-open');
    if (opener) opener.focus();
  }
  function setNet(net) {
    modal.querySelectorAll('[data-net]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-net') === net); });
  }
  function post(msg) { modal.querySelector('iframe').contentWindow.postMessage(msg, '*'); }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-open-otp]');
    if (btn) {
      if (window.caseGateLocked && window.caseGateLocked()) { window.caseGatePrompt(); return; }
      open(btn); return;
    }
    if (!modal || !modal.contains(e.target)) return;
    var net = e.target.closest('[data-net]');
    if (net) { setNet(net.getAttribute('data-net')); post({ type: 'otp-net', net: net.getAttribute('data-net') }); }
    else if (e.target.closest('[data-reset]')) { setNet('online'); post({ type: 'otp-reset' }); }
    else if (e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) close();
  });
})();
