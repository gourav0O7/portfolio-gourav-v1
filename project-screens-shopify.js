/* ============================================================
   PROJECT SCREENS, App Builder, Shopify-aligned (Omniful)
   The seven original coded screens (app-builder-live/*) shown in
   the shared browser frame. Click one to use it at full size.
   Integrations also appears in the hero (see project-app-builder-shopify.html).
   Sets window.STUDY_PAGE.screens and .tag.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'app-builder-shopify') return;

  var BASE = 'app-builder-live/';
  var SCREENS = {
    theme:  ['01-theme.html', 'Theme', 'Browse and switch storefront themes with an instant mobile preview.'],
    brand:  ['02-branding.html', 'Branding', 'Set the app icon, logo, colors, and store identity in one place.'],
    pages:  ['03-pages.html', 'Page Builder', 'Compose home, category, and product pages from drag-in content blocks.'],
    set:    ['04-settings.html', 'Settings', 'Toggle app features and configure the bottom tab bar and menus.'],
    apps:   ['05-integrations.html', 'Integrations', 'Connect marketing, analytics, and growth apps to the storefront.'],
    push:   ['06-notifications.html', 'Notifications', 'Create, schedule, and track push campaigns sent to app customers.'],
    link:   ['07-deeplink.html', 'Deep Links', 'Generate shareable links that open any product or collection in-app.']
  };

  var css =
    '.ab{display:flex;flex-direction:column;gap:clamp(32px,4.5vw,56px)}' +
    '.ab-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(32px,4vw,48px) clamp(20px,2.6vw,32px)}' +
    '.ab-card{position:relative;min-width:0}' +
    '.ab .st-figure{align-items:stretch}' +
    '.ab .st-figure figcaption{text-align:left;max-width:60ch}' +
    '.ab .st-browser{transition:border-color .2s}' +
    '.ab-card:hover .st-browser{border-color:#9aa0ad}' +
    '.ab-open{position:absolute;inset:0;border-radius:12px}' +
    '.ab-lb{width:min(1360px,94vw);height:min(900px,92vh);max-width:none;max-height:none;margin:auto;border:0;border-radius:14px;overflow:hidden;background:#fff}' +
    '.ab-lb[open]{display:flex;flex-direction:column}' +
    '.ab-lb::backdrop{background:rgba(16,18,23,.6)}' +
    '.ab-lb header{display:flex;align-items:center;gap:16px;padding:10px 12px 10px 18px;border-bottom:1px solid var(--line);font-size:14px;font-weight:600}' +
    '.ab-lb header a{margin-left:auto;font-weight:500;color:var(--text-dim)}' +
    '.ab-lb header button{width:32px;height:32px;border:0;border-radius:8px;background:var(--bg-2);color:var(--text)}' +
    '.ab-lb iframe{flex:1;width:100%;border:0}' +
    '@media(max-width:760px){.ab-two{grid-template-columns:minmax(0,1fr)}}';

  function card(S, k) {
    var s = SCREENS[k];
    return '<div class="ab-card">' + S.figure(S.browser({ src: BASE + s[0], title: s[1], url: 'admin.shopify.com' }), s[1], s[2]) +
      '<a class="ab-open" href="' + BASE + s[0] + '" target="_blank" rel="noopener" data-title="' + s[1] + '" aria-label="Open the ' + s[1] + ' screen"></a></div>';
  }

  var page = window.STUDY_PAGE = window.STUDY_PAGE || {};
  page.tag = '7 live screens. Click any screen to open it.';
  page.screens = function (P, S) {
    return '<style>' + css + '</style>' + '<div class="p-screens"><div class="p-screens__group"><div class="ab">' + card(S, 'pages') +
      '<div class="ab-two">' + ['theme', 'brand', 'set', 'apps', 'push', 'link'].map(function (k) { return card(S, k); }).join('') + '</div></div></div></div>';
  };

  // Story sections drawn from projects-data.js, plus one original screen with callouts.
  // Any frame inside the gate needs p-screens__group so case-gate.js can seal it.
  function sealed(frame) { return '<div class="p-screens__group" style="padding:0;background:none;border-radius:12px">' + frame + '</div>'; }
  page.story = ['findings', 'goals', 'tested', 'outcomes', 'measures'];
  page.visuals = {
    approach: function (P, S) {
      return S.annotate({
        title: 'One screen, read through the principles',
        frame: sealed(S.browser({ src: BASE + '04-settings.html', title: 'Settings', url: 'admin.shopify.com' })),
        notes: [
          { x: 18.75, y: 55, t: P.principles[0].h, s: 'The Shopify admin menu and top bar stay in place.' },
          { x: 60, y: 31.5, t: P.principles[3].h, s: 'Related settings sit together in one titled card.' },
          { x: 96, y: 59.8, t: P.principles[2].h, s: 'Every on/off setting uses the same row and switch.' }
        ]
      });
    }
  };
  page.blocks = [{
    after: 'approach', id: 'system', label: 'System', title: 'One set of parts.',
    html: function (P) {
      return '<p class="st-prose" style="margin:-12px 0 32px">' + P.designSystem.lead + '</p><div class="st-measures"><ul>' +
        P.designSystem.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    }
  }];

  // p-screens__group is what case-gate.js seals while the case is locked.
  // Some product photos these screens point to are not in the repo. Hide the
  // browser's broken-image mark and leave the screen's own empty box.
  function hideMissing(e) {
    var f = e.target, d;
    if (!f || f.tagName !== 'IFRAME' || f.src.indexOf(BASE) < 0) return;
    try { d = f.contentDocument; } catch (x) { return; }
    if (d) [].forEach.call(d.images, function (m) { if (m.complete && !m.naturalWidth) m.style.visibility = 'hidden'; });
  }
  document.addEventListener('load', hideMissing, true);

  // Wide windows open the screen in a dialog; small ones follow the link.
  var lb;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.ab-open');
    if (!a) return;
    if (window.caseGateLocked && window.caseGateLocked()) { e.preventDefault(); window.caseGatePrompt(); return; }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || window.innerWidth < 1260 || !window.HTMLDialogElement) return;
    e.preventDefault();
    if (!lb) {
      lb = document.createElement('dialog');
      lb.className = 'ab-lb';
      lb.innerHTML = '<header><span></span><a target="_blank" rel="noopener">Open in new tab</a><button type="button" aria-label="Close">✕</button></header><iframe title="Live screen"></iframe>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (ev) { if (ev.target === lb || ev.target.closest('button')) lb.close(); });
      lb.addEventListener('close', function () { document.body.style.overflow = ''; });
    }
    lb.querySelector('span').textContent = a.getAttribute('data-title');
    lb.querySelector('a').href = lb.querySelector('iframe').src = a.href;
    document.body.style.overflow = 'hidden';
    lb.showModal();
  });
})();
