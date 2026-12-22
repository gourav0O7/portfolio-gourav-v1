/* ============================================================
   PROJECT SCREENS, Edgistify Website (marketing-site redesign)
   Every frame is the real page, edgistify-site/home.html, opened at
   one section (?one&s=…). Frames come from the shared Study kit.
   Heights in SIZE are the section's height at that design width, so
   re-measure them if home.html changes.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'edgistify-website') return;

  var PAGE = 'edgistify-site/home.html';
  var LEAD = "The old site was flat, text-heavy and all-green, with no real identity, and it no longer matched the company Edgistify had become. I rebuilt the homepage section by section: a near-black canvas with the brand teal used deliberately, a serif display moment, and a clear hierarchy that finally lets the work breathe.";
  var HERO = "The first screen leads with the promise that actually sells, same-day delivery, Pan-India, set in Outfit on a near-black canvas, with an isometric of the network beside it. The teal ‘Schedule a call’ and ‘Contact Us’ ride the nav, so the page's one job is always in reach.";
  var POINTS = ["Brand teal on a confident dark canvas", "One outcome-led headline, not a paragraph", "Schedule-a-call pinned from the top"];
  var NOTES = {
    stats: ['Proof numbers', "1 Lac+ daily orders, 75+ marketplaces, 50+ cities, 100+ warehouses, the credibility a logistics partner lives on, lifted into a clean card row right under the hero."],
    design: ['“Design your supply chain”', "A full-bleed teal break with a Noto Serif display line, the one editorial moment that gives the brand a voice the old site never had, and resets the eye between dark sections."],
    services: ['Solutions', "Tabbed solutions, warehousing, same-day, technology, transportation, each anchored by a hard number like ‘20% cut per order’, so the range reads as outcomes, not a feature list."],
    industries: ['Industries', "Twelve industries as a clean icon grid, so a prospect finds themselves in a glance instead of reading down a paragraph."],
    why: ['Why Edgistify', "Network, platform and expertise as three pillars on dark, the reasons to trust them, stated plainly under one confident line."],
    network: ['Pan-India network', "The reach made concrete, 18000+ pin codes, 50+ cities, 4.5 Lac sq ft, paired with the map, because coverage is the buying decision in logistics."],
    cta: ['Talk to an expert', "The page resolves to one action. Whatever you read, it ends on a teal ‘talk to our supply chain experts’ with the form right there."]
  };
  // design width -> section height
  var SIZE = {
    1280: { full: 4243, stats: 369, design: 255, services: 555, industries: 717, why: 522, network: 423, cta: 444 },
    920: { full: 4302, stats: 437, design: 229, services: 543, industries: 723, why: 545, network: 423, cta: 444 },
    400: { full: 5851, stats: 827, design: 209, services: 931, industries: 1244, why: 714, network: 559, cta: 378 }
  };

  var CSS =
    '.ew{display:flex;flex-direction:column;gap:24px}' +
    '.ew-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}' +
    '.ew .st-stage{padding:clamp(16px,3vw,40px)}' +
    '.ew-cap{margin-top:22px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:6px 32px;font-size:15px;line-height:1.6;color:var(--text-dim)}' +
    '.ew-cap b{font-weight:600;color:var(--text)}' +
    '.ew-pair .ew-cap{grid-template-columns:minmax(0,1fr)}' +
    '.ew-full{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:start}' +
    '.ew-full__txt{position:sticky;top:calc(var(--nav-h) + 32px)}' +
    '.ew-full__txt h3{font-size:22px;font-weight:600;letter-spacing:-.015em;line-height:1.3;margin-bottom:12px}' +
    '.ew-full__txt p{color:var(--text-dim)}' +
    '.ew-full__txt p+p{margin-top:14px}' +
    '.ew-full__txt ul{list-style:none;margin-top:22px;border-top:1px solid var(--line-2)}' +
    '.ew-full__txt li{padding:12px 0;border-bottom:1px solid var(--line-2);font-size:15px;font-weight:500}' +
    '@media(max-width:760px){.ew-pair,.ew-full,.ew-cap{grid-template-columns:minmax(0,1fr)}.ew-full__txt{position:static;order:-1}}';

  // principles + the site's real colours and typefaces
  window.EDGISTIFY_SYSTEM = function (P) {
    var css =
      '.es-prin{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:28px}' +
      '.es-kit{margin-top:40px;background:var(--bg-2);border-radius:16px;padding:24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}' +
      '.es-cell{background:#fff;border:1px solid var(--line-2);border-radius:10px;padding:18px;font-size:14px;color:var(--text-dim)}' +
      '.es-cell b{display:block;font-size:15px;color:var(--text)}' +
      '.es-sw{display:flex;height:72px;border-radius:8px;overflow:hidden;margin-bottom:16px;border:1px solid var(--line)}' +
      '.es-sw i:nth-child(1){flex:5;background:#0C0C0C}.es-sw i:nth-child(2){flex:3;background:#00A699}.es-sw i:nth-child(3){flex:2;background:#F7F7F7}' +
      '.es-type{height:72px;margin-bottom:16px;display:flex;align-items:center;color:#0C0C0C;font-size:38px;line-height:1;letter-spacing:-.02em;white-space:nowrap}' +
      '.es-list{list-style:none;margin-top:28px;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:0 28px}' +
      '.es-list li{border-top:1px solid var(--line);padding:12px 0;font-size:15px;color:var(--text-dim)}' +
      '@media(max-width:760px){.es-kit,.es-list{grid-template-columns:minmax(0,1fr)}}';
    return '<style>' + css + '</style>' +
      '<div class="es-prin">' + P.principles.map(function (p) { return '<div class="st-note"><h4>' + p.h + '</h4><p>' + p.b + '</p></div>'; }).join('') + '</div>' +
      '<div class="es-kit">' +
        '<div class="es-cell"><div class="es-sw"><i></i><i></i><i></i></div><b>Near-black, teal, paper</b>#0C0C0C · #00A699 · #F7F7F7</div>' +
        '<div class="es-cell"><div class="es-type" style="font-family:Outfit,sans-serif;font-weight:600">Same Day</div><b>Outfit</b>For UI</div>' +
        '<div class="es-cell"><div class="es-type" style="font-family:\'Noto Serif\',serif;font-weight:500">Design</div><b>Noto Serif</b>The one editorial display moment</div>' +
      '</div>' +
      '<p style="margin-top:32px;font-weight:500">' + P.designSystem.lead + '</p>' +
      '<ul class="es-list" style="margin-top:16px">' + P.designSystem.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
  };

  window.EDGISTIFY_SCREENS = function (P, S) {
    var narrow = window.innerWidth <= 760;
    function frame(id, w) {
      if (narrow) w = id === 'cta' ? 920 : 400; // the site's contact form has no phone layout
      return S.browser({ src: PAGE + '?one&s=' + id, url: 'edgistify.com', title: NOTES[id][0], w: w, h: SIZE[w][id] });
    }
    function card(id, w) {
      return '<div class="st-stage">' + frame(id, w) +
        '<div class="ew-cap"><b>' + NOTES[id][0] + '</b><span>' + NOTES[id][1] + '</span></div></div>';
    }
    function pair(a, b) { return '<div class="ew-pair">' + card(a, 920) + card(b, 920) + '</div>'; }
    return '<style>' + CSS + '</style><div class="ew">' +
      S.flow({ title: 'How the page reads', steps: [
        { t: 'Promise', s: 'Same-day delivery, Pan-India' },
        { t: 'Proof', s: 'Orders, warehouses, cities' },
        { t: 'Range', s: 'Services and industries' },
        { t: 'Trust', s: 'Why Edgistify, and the network' },
        { t: 'Action', s: 'Schedule a call', key: true }
      ] }) +
      '<div class="st-stage"><div class="ew-full">' +
        S.browser({ src: PAGE, url: 'edgistify.com', title: 'The full homepage', w: 1280, h: SIZE[1280].full }) +
        '<div class="ew-full__txt"><h3>The redesigned homepage</h3><p>' + LEAD + '</p><p>' + HERO + '</p>' +
          '<ul>' + POINTS.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' +
      '</div></div>' +
      card('stats', 1280) +
      card('design', 1280) +
      card('services', 1280) +
      pair('industries', 'why') +
      card('network', 1280) +
      card('cta', 1280) +
    '</div>';
  };
})();
