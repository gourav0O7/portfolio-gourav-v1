/* App Builder screens. Each page sets <body data-screen> and this file draws
   the Shopify admin frame, the screen, and its interactions. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---- icons, 20px, one stroke weight ---- */
  var I = {
    home: 'M3.5 9 10 3.5 16.5 9v7a.8.8 0 0 1-.8.8H12v-4.5H8v4.5H4.300a.8.8 0 0 1-.8-.8Z',
    order: 'M4 4h12v12H4ZM4 11h3.500l1 2h3l1-2H16',
    tag: 'M4 4h6l6.500 6.500-6 6L4 10ZM7.300 7.300h.01',
    user: 'M10 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 16.500c.6-3 3-4.500 6-4.500s5.400 1.500 6 4.500',
    image: 'M3.500 4.500h13v11h-13ZM4 14l4-4 3 3 2-2 3 3M12.800 7.800h.01',
    chart: 'M4.500 16v-5M10 16V4M15.500 16V8',
    horn: 'M4 8.500v3h2.500L14 15V5L6.500 8.500ZM16.500 8.500v3M7 12l1 4',
    pct: 'M5 15 15 5M6.500 7.500a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM13.500 14.500a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    store: 'M4 9v7h12V9M3.500 8 5 4h10l1.500 4c0 2-3 2-3.250 0 0 2-3.250 2-3.250 0 0 2-3.250 2-3.250 0C6.500 10 3.500 10 3.500 8Z',
    pos: 'M5.500 3.500h9v13h-9ZM8 6.500h4M8 13.500h4',
    phone: 'M6.500 3h7v14h-7ZM9 14.700h2',
    mail: 'M3.500 5h13v10h-13ZM4 5.500l6 5 6-5',
    gear: 'M10 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.500 1.500M13.500 13.500 15 15M15 5l-1.500 1.500M6.500 13.500 5 15',
    search: 'M9 14A5 5 0 1 0 9 4a5 5 0 0 0 0 10ZM12.700 12.700 16.500 16.500',
    bag: 'M4.500 7h11l.7 9.500H3.800ZM7.300 8.500V6a2.700 2.700 0 0 1 5.400 0v2.500',
    heart: 'M10 16S3.500 12.300 3.500 7.900C3.500 4.600 8 3.600 10 6.800c2-3.200 6.500-2.200 6.500 1.100C16.500 12.300 10 16 10 16Z',
    grid: 'M4 4h5v5H4ZM11 4h5v5h-5ZM4 11h5v5H4ZM11 11h5v5h-5Z',
    doc: 'M5 3.500h7l3 3v10H5ZM7.500 9.500h5M7.500 12.500h5',
    strip: 'M3.500 7.500h13v5h-13Z',
    carousel: 'M6 5h8v10H6ZM3.500 7v6M16.500 7v6',
    clock: 'M10 16.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM10 6.500V10l2.500 1.500',
    text: 'M4.500 6V4.500h11V6M10 4.500v11M8 15.500h4',
    drag: 'M7.500 5.500h.01M12.500 5.500h.01M7.500 10h.01M12.500 10h.01M7.500 14.500h.01M12.500 14.500h.01',
    down: 'M6.500 8.500 10 12l3.500-3.500', plus: 'M10 5v10M5 10h10',
    copy: 'M7.500 7.500h8.500v8.500H7.500ZM12.500 7.500V4H4v8.500h3.500', back: 'M12 5l-5 5 5 5', trash: 'M4 6h12M8 6V4h4v2M5.500 6l.8 10.500h7.400L14.500 6'
  };
  function ic(n, s) {
    return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="' + (n === 'drag' ? 2.2 : 1.5) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + I[n] + '"/></svg>';
  }

  /* ---- drawn products for the demo store ---- */
  var A = {
    lamp: '<path d="M49 44h3v40h-3z" fill="#8a6a45"/><path d="M36 84h29v4H36z" fill="#6e5334"/><path d="M36 16h29l11 30H25z" fill="#f2c97d"/><path d="M36 16h12l-6 30H25z" fill="#f8dca6"/>',
    chair: '<path d="M30 62 24 90M70 62l6 28M38 62v24M62 62v24" stroke="#8a6a45" stroke-width="4" stroke-linecap="round"/><path d="M29 24q21-14 42 0l-3 34H32z" fill="#c9764f"/><path d="M29 24q21-14 42 0l-1 8q-20-11-40 0z" fill="#dc9270"/><rect x="22" y="53" width="56" height="13" rx="6.5" fill="#b56441"/>',
    vase: '<path d="M50 44C48 30 40 22 32 16M50 44c1-16 6-24 14-32M50 44c-1-12 0-22-1-34" stroke="#5e7d62" stroke-width="2.500" fill="none" stroke-linecap="round"/><ellipse cx="33" cy="17" rx="7" ry="4" fill="#7c9c7f" transform="rotate(40 33 17)"/><ellipse cx="64" cy="13" rx="7" ry="4" fill="#7c9c7f" transform="rotate(-55 64 13)"/><ellipse cx="49" cy="12" rx="4" ry="7" fill="#90ae92"/><path d="M42 42h16v8c12 6 14 14 12 24-1 8-6 14-12 14H42c-6 0-11-6-12-14-2-10 0-18 12-24z" fill="#ede3d3"/><path d="M58 50c12 6 14 14 12 24-1 8-6 14-12 14h-6c10-8 12-26 6-38z" fill="#d9cbb5"/>',
    sofa: '<path d="M20 78v9M80 78v9" stroke="#6e5334" stroke-width="4" stroke-linecap="round"/><rect x="17" y="32" width="66" height="36" rx="9" fill="#6f8f86"/><path d="M50 34v26" stroke="#5c7a72" stroke-width="2"/><rect x="20" y="56" width="60" height="14" rx="5" fill="#86a59c"/><rect x="8" y="46" width="16" height="33" rx="7" fill="#5c7a72"/><rect x="76" y="46" width="16" height="33" rx="7" fill="#5c7a72"/><path d="M22 70h56v9H22z" fill="#5c7a72"/>',
    plant: '<path d="M50 62C50 40 50 30 50 16M50 58C40 50 30 46 24 34M50 58c10-8 20-12 26-24" stroke="#3f6b4c" stroke-width="2.500" fill="none"/><path d="M50 10c10 10 10 24 0 36-10-12-10-26 0-36zM20 26c14 2 24 10 28 26-14 0-26-10-28-26zM80 26c-14 2-24 10-28 26 14 0 26-10 28-26z" fill="#5b8f69"/><path d="M50 10c10 10 10 24 0 36zM80 26c-14 2-24 10-28 26z" fill="#4a7b58"/><path d="M33 60h34l-5 29H38z" fill="#cf8a63"/><path d="M31 57h38v8H31z" fill="#b87450"/>',
    table: '<path d="M30 48 22 88M70 48l8 40M50 48v36" stroke="#8a6a45" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="46" rx="38" ry="9" fill="#a88257"/><ellipse cx="50" cy="43" rx="38" ry="9" fill="#cda677"/><path d="M42 28h14v13q-7 4-14 0z" fill="#ede3d3"/><path d="M56 31q7 1 0 8" stroke="#ede3d3" stroke-width="2.500" fill="none"/>',
    rug: '<g transform="translate(50 52)"><ellipse rx="42" ry="24" fill="#c9764f"/><ellipse rx="33" ry="18" fill="#f0dcc5"/><ellipse rx="24" ry="13" fill="#6f8f86"/><ellipse rx="13" ry="7" fill="#f0dcc5"/></g>',
    mirror: '<rect x="28" y="10" width="44" height="78" rx="22" fill="#a88257"/><rect x="32" y="14" width="36" height="70" rx="18" fill="#dce7ea"/><path d="M38 60 60 28M42 72l22-32" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
  };
  function art(n) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + A[n] + '</svg>'; }

  var PRODUCTS = [
    ['lamp', 'Arden Table Lamp', 'Lighting', '2,400', 'arden-table-lamp'],
    ['chair', 'Halden Lounge Chair', 'Seating', '14,900', 'halden-lounge-chair'],
    ['vase', 'Ivory Stem Vase', 'Decor', '1,150', 'ivory-stem-vase'],
    ['sofa', 'Marlow 2-Seat Sofa', 'Seating', '38,500', 'marlow-2-seat-sofa'],
    ['table', 'Osby Coffee Table', 'Tables', '9,800', 'osby-coffee-table'],
    ['plant', 'Potted Rubber Plant', 'Decor', '890', 'potted-rubber-plant'],
    ['mirror', 'Arch Wall Mirror', 'Decor', '5,600', 'arch-wall-mirror']
  ];
  var COLLECTIONS = [
    ['chair', 'Seating', '42 products', '', 'seating'], ['lamp', 'Lighting', '28 products', '', 'lighting'],
    ['table', 'Tables', '19 products', '', 'tables'], ['vase', 'Decor', '64 products', '', 'decor'], ['rug', 'Rugs', '23 products', '', 'rugs']
  ];

  /* ---- the seller's app ---- */
  var THEMES = {
    Tulsi: { p: '#1f5c46', t: '#e8f0ea', r: 12, bg: '#e6ebe5', d: 'A calm, high-performing theme for stores that lead with categories and a rich homepage.' },
    Neem: { p: '#a94d2c', t: '#f7ece5', r: 4, bg: '#f1e6de', d: 'Warm and editorial. Large banners and square product tiles.' },
    Mogra: { p: '#24345c', t: '#e9edf5', r: 18, bg: '#e3e7ef', d: 'Soft and rounded. Built for quick browsing and repeat orders.' }
  };
  function pcard(i) { var x = PRODUCTS[i]; return '<div>' + art(x[0]) + '<b>' + x[1] + '</b><span>₹' + x[3] + '</span></div>'; }
  var BLOCKS = {
    Banner: function () { return '<div class="bn"><b>The slow living edit</b><u>Shop now</u>' + art('chair') + '</div>'; },
    Categories: function () { return '<h5>Categories</h5><div class="ct">' + [['chair', 'Seating'], ['lamp', 'Lighting'], ['table', 'Tables'], ['vase', 'Decor']].map(function (c) { return '<div>' + art(c[0]) + c[1] + '</div>'; }).join('') + '</div>'; },
    Products: function () { return '<h5>Featured products <i>See all</i></h5><div class="pr">' + pcard(0) + pcard(2) + '</div>'; },
    Strip: function () { return '<div class="stp">Free delivery over ₹2,000</div>'; },
    Countdown: function () { return '<div class="cd">Sale ends in<span><i>04</i><i>21</i><i>36</i></span></div>'; },
    Grid: function () { return '<h5>New in</h5><div class="pr">' + pcard(3) + pcard(5) + '</div>'; },
    Carousel: function () { return '<h5>Recently viewed</h5><div class="pr">' + pcard(4) + pcard(6) + '</div>'; },
    Offers: function () { return '<div class="stp">10% off your first order · HELLO10</div>'; },
    Text: function () { return '<h5>Made to be lived with</h5><p>Furniture and lighting for quiet rooms.</p>'; }
  };
  var TABS = [['home', 'Home', 1], ['search', 'Search', 1], ['heart', 'Wishlist', 1], ['bag', 'Cart', 1], ['user', 'Account', 1]];
  function tabbar() { return '<div class="ph__tb">' + TABS.filter(function (t) { return t[2]; }).map(function (t, i) { return '<div class="' + (i ? '' : 'on') + '">' + ic(t[0]) + t[1] + '</div>'; }).join('') + '</div>'; }
  function blocksHtml(list, on) { return list.map(function (b, i) { return '<div class="bk' + (i === on ? ' on' : '') + '" data-n="' + b + '" data-i="' + i + '">' + BLOCKS[b]() + '</div>'; }).join(''); }
  function phone(o) {
    o = o || {}; var t = THEMES[o.theme || 'Tulsi'];
    return '<div class="ph" style="--p:' + t.p + ';--t:' + t.t + ';--r:' + t.r + 'px;zoom:' + (o.zoom || 1) + '"><div class="ph__s"><div class="ph__st"></div>' +
      (o.body || '<div class="ph__hd"><span class="mark">S</span><span data-name>Stellar</span>' + ic('bag') + '</div><div class="ph__sr">' + ic('search', 14) + 'Search products</div><div class="ph__b">' + blocksHtml(o.blocks || ['Banner', 'Categories', 'Products'], o.on) + '</div>' + tabbar()) +
      '</div></div>';
  }
  function productBody(x) {
    return '<div class="ph__hd">' + ic('back') + ic('bag') + '</div><div class="ph__b"><div style="margin:0 14px 14px;background:var(--t);border-radius:var(--r);padding:18px 34px">' + art(x[0]) + '</div>' +
      '<div class="bk"><span style="color:#7c807d">' + (x[3] ? x[2] : 'Collection') + '</span><b style="display:block;font-size:17px;line-height:23px;letter-spacing:-.3px">' + x[1] + '</b><b style="font-size:14px;line-height:24px">' + (x[3] ? '₹' + x[3] : x[2]) + '</b>' +
      '<p style="color:#5d625f;margin-top:4px">' + (x[3] ? 'In stock. Delivered in 3 to 5 days.' : 'Browse the full range.') + '</p></div></div>' +
      '<div style="padding:10px 14px 20px"><div style="background:var(--p);color:#fff;text-align:center;font-weight:650;font-size:12px;border-radius:10px;padding:11px">' + (x[3] ? 'Add to cart' : 'View all') + '</div></div>';
  }
  function sw(on, label) { return '<button class="sw" role="switch" aria-checked="' + !!on + '" aria-label="' + label + '"></button>'; }
  function head(t, d, a) { return '<div class="head"><div><h1>' + t + '</h1><p>' + d + '</p></div>' + (a || '') + '</div>'; }
  function tabs(list, on) { return '<div class="tabs" role="tablist">' + list.map(function (t, i) { return '<button role="tab" aria-selected="' + (i === (on || 0)) + '">' + t + '</button>'; }).join('') + '</div>'; }
  function onTabs(root, fn) {
    $$('.tabs button', root).forEach(function (b, i, all) { b.onclick = function () { all.forEach(function (x) { x.setAttribute('aria-selected', x === b); }); fn(i, b.textContent); }; });
  }
  function dirty() { var s = $('#save'); if (s) { s.disabled = false; s.textContent = 'Save'; } }

  /* ---- screens ---- */
  var S = {};

  S.theme = { nav: 'Themes', draw: function (m) {
    var live = 'Tulsi';
    (function draw() {
      var t = THEMES[live];
      m.innerHTML = '<div class="page">' + head('Themes', 'Customize layouts, colors, and navigation to create a seamless shopping experience.') +
        '<section class="card live"><div><span class="tag tag--ok">Live</span><h3>' + live + '</h3><p class="sub">' + t.d + '</p><div class="acts"><a class="btn btn--p" href="03-pages.html">Customize</a><a class="btn" href="02-branding.html">Edit branding</a></div></div>' +
        '<div class="pv" style="background:' + t.bg + '">' + phone({ theme: live, zoom: .72 }) + phone({ theme: live, zoom: .72, body: productBody(PRODUCTS[0]) }) + '</div></section>' +
        '<section class="card"><h2>Theme library</h2><p>Made with core features you can easily customize. No coding needed.</p><div class="lib">' +
        Object.keys(THEMES).filter(function (k) { return k !== live; }).map(function (k) {
          return '<div class="th"><div class="pv" style="background:' + THEMES[k].bg + '">' + phone({ theme: k, zoom: .46 }) + phone({ theme: k, zoom: .46, body: productBody(PRODUCTS[1]) }) + '</div><h2>' + k + '</h2><p>' + THEMES[k].d + '</p><button class="btn" data-t="' + k + '">Use theme</button></div>';
        }).join('') + '<div class="th"><div class="pv soon" style="background:#f3f3f3">' + ic('grid', 28) + '</div><h2>Coming soon</h2><p>More themes will be available soon.</p></div></div></section></div>';
      $$('[data-t]', m).forEach(function (b) { b.onclick = function () { live = b.dataset.t; draw(); scrollTo(0, 0); }; });
    })();
  } };

  S.branding = { nav: 'Branding', save: 1, draw: function (m) {
    var cols = ['#1f5c46', '#a94d2c', '#24345c', '#7a3b5e', '#2b2b2b'];
    m.innerHTML = '<div class="page">' + head('Brand settings', 'Set how your store looks on the home screen and inside the app.') + '<div class="split"><div>' +
      '<section class="card"><h2>Identity</h2><div class="up"><span class="mark" id="icon" style="--p:#1f5c46">S</span><div style="flex:1"><div class="b">App icon</div><div class="sub">PNG, 1024 × 1024 px</div></div><button class="btn">Replace</button></div>' +
      '<label class="field"><span>App display name</span><input class="in" id="name" maxlength="16" value="Stellar"></label></section>' +
      '<section class="card"><h2>Colors</h2><p>Used on buttons, banners, and the active tab.</p><div class="swt">' + cols.map(function (c, i) { return '<button aria-label="' + c + '" aria-pressed="' + !i + '" data-c="' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div>' +
      '<div class="cols"><label class="field"><span>Primary color</span><div class="in"><i class="chip" id="c1" style="background:#1f5c46"></i><b class="b" id="h1">#1F5C46</b></div></label><label class="field"><span>Secondary color</span><div class="in"><i class="chip" style="background:#e8f0ea"></i><b class="b">#E8F0EA</b></div></label></div></section>' +
      '<section class="card"><h2>App identifiers</h2><p>Must match your App Store and Play Store listings.</p><div class="cols"><label class="field"><span>iOS bundle ID</span><input class="in" value="com.stellarinteriors.app"></label><label class="field"><span>Android package name</span><input class="in" value="com.stellarinteriors.app"></label></div></section>' +
      '<section class="card"><h2>Legal and contact</h2><div class="cols"><label class="field"><span>Privacy policy URL</span><input class="in" value="stellarinteriors.example/privacy"></label><label class="field"><span>Terms of use URL</span><input class="in" value="stellarinteriors.example/terms"></label></div></section>' +
      '</div><aside class="pv">' + phone() + '</aside></div></div>';
    $('#name').oninput = function () { $('[data-name]').textContent = this.value; $('#icon').textContent = $('.ph .mark').textContent = (this.value.trim()[0] || 'S').toUpperCase(); };
    $$('[data-c]').forEach(function (b) { b.onclick = function () {
      $$('[data-c]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var c = b.dataset.c; $('.ph').style.setProperty('--p', c); $('#icon').style.setProperty('--p', c); $('#c1').style.background = c; $('#h1').textContent = c.toUpperCase(); dirty();
    }; });
  } };

  S.pages = { nav: 'Pages', save: 1, title: 'Pages', draw: function (m) {
    var PAGES = { Home: ['home', ['Banner', 'Categories', 'Products']], Category: ['grid', ['Strip', 'Grid', 'Products']], 'Product detail': ['tag', ['Carousel', 'Text', 'Offers']], Cart: ['bag', ['Offers', 'Carousel']], Account: ['user', ['Text', 'Categories']], Wishlist: ['heart', ['Grid', 'Carousel']], Search: ['search', ['Categories', 'Grid']] };
    var cur = 'Home', on = 0, h = 122, dev = 0;
    var EL = [['Layout', [['Banner', 'image'], ['Strip', 'strip'], ['Grid', 'grid'], ['Carousel', 'carousel'], ['Text', 'text']]], ['Commerce', [['Products', 'tag'], ['Categories', 'store'], ['Offers', 'pct'], ['Countdown', 'clock']]]];
    (function draw() {
      var bl = PAGES[cur][1], sel = bl[on];
      m.innerHTML = '<div class="bld"><div class="l"><h2>Pages</h2>' + Object.keys(PAGES).map(function (k) { return '<button class="pg' + (k === cur ? ' on' : '') + '" data-p="' + k + '">' + ic(PAGES[k][0], 18) + k + '</button>'; }).join('') +
        '<hr><h2>Sections</h2>' + bl.map(function (b, i) { return '<button class="pg' + (i === on ? ' on' : '') + '" data-s="' + i + '"><span class="sub">' + ic('drag', 16) + '</span>' + b + '</button>'; }).join('') + '</div>' +
        '<div class="cv">' + tabs(['Mobile', 'Tablet'], dev) + phone({ blocks: bl, on: on, zoom: 1.04 }) + '</div>' +
        '<div class="r"><h2>Add a section</h2>' + EL.map(function (g) { return '<small>' + g[0] + '</small><div class="els">' + g[1].map(function (e) { return '<button data-e="' + e[0] + '">' + ic(e[1]) + e[0] + '</button>'; }).join('') + '</div>'; }).join('') +
        (sel ? '<hr><h2>' + sel + ' settings <button class="btn" id="del" aria-label="Remove section">' + ic('trash', 16) + '</button></h2>' +
          (sel === 'Banner' ? '<label class="field" style="margin-top:4px"><span>Links to</span><div class="in">Seating collection<span style="margin:0 0 0 auto">' + ic('down', 16) + '</span></div></label><label class="field"><span>Height <b class="b" id="hv" style="float:right">' + h + ' px</b></span><input type="range" id="ht" min="90" max="190" value="' + h + '"></label>'
            : '<div class="row"><div>Show on this page</div>' + sw(1, 'Show on this page') + '</div>') : '') + '</div></div>';
      if (dev) { var ph = $('.ph', m); ph.style.width = '400px'; ph.style.borderRadius = '26px'; $('.ph__s', ph).style.borderRadius = '18px'; }
      $$('.bn', m).forEach(function (b) { b.style.height = h + 'px'; });
      onTabs($('.cv', m), function (i) { dev = i; draw(); });
      $$('[data-p]', m).forEach(function (b) { b.onclick = function () { cur = b.dataset.p; on = 0; draw(); }; });
      $$('[data-s],.cv .bk', m).forEach(function (b) { b.onclick = function () { on = +(b.dataset.s || b.dataset.i); draw(); }; });
      $$('[data-e]', m).forEach(function (b) { b.onclick = function () { bl.splice(on + 1, 0, b.dataset.e); on = Math.min(on + 1, bl.length - 1); dirty(); draw(); }; });
      if ($('#del')) $('#del').onclick = function () { bl.splice(on, 1); on = Math.max(0, on - 1); dirty(); draw(); };
      if ($('#ht')) $('#ht').oninput = function () { h = +this.value; $('#hv').textContent = h + ' px'; $$('.bn', m).forEach(function (b) { b.style.height = h + 'px'; }); dirty(); };
    })();
  } };

  S.settings = { nav: 'Settings', save: 1, draw: function (m) {
    function row(t, d, c) { return '<div class="row"><div><div class="b">' + t + '</div><div class="sub">' + d + '</div></div>' + c + '</div>'; }
    function sel(t) { return '<button class="sel">' + t + ic('down', 16) + '</button>'; }
    m.innerHTML = '<div class="page">' + head('Settings', 'Manage your app configuration, features, and navigation.') + '<div class="split"><div>' +
      '<section class="card"><h2>Bottom tab bar</h2><p>Choose the tabs customers see at the bottom of every screen.</p><div style="margin-top:8px">' +
      TABS.map(function (t, i) { return '<div class="row" style="padding:9px 0"><span class="sub">' + ic('drag', 16) + '</span>' + ic(t[0]) + '<div class="b">' + t[1] + '</div><span class="sub">' + (i ? 'Page' : 'Always on') + '</span><span data-tab="' + i + '">' + (i ? sw(1, t[1]) : '<button class="sw" role="switch" aria-checked="true" disabled style="opacity:.4" aria-label="Home"></button>') + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="card"><h2>General</h2>' + row('App status', 'Enable or disable your mobile app for customers', sw(1, 'App status')) + row('Maintenance mode', 'Show a maintenance screen to customers', sw(0, 'Maintenance mode')) + row('Guest checkout', 'Allow customers to check out without creating an account', sw(1, 'Guest checkout')) + row('Language', 'Default language for your app', sel('English')) + row('Currency', 'Display currency in your app', sel('INR (₹)')) + '</section>' +
      '<section class="card"><h2>Product display</h2>' + row('Product list layout', 'Default layout for product listings', sel('Grid, 2 columns')) + row('Show product ratings', 'Display star ratings on product cards', sw(1, 'Ratings')) + row('Show compare price', 'Display original price for discounted products', sw(1, 'Compare price')) + '</section>' +
      '<section class="card"><h2>Security</h2>' + row('Biometric authentication', 'Allow customers to log in using Face ID or fingerprint', sw(1, 'Biometric')) + row('OTP verification', 'Require SMS OTP for new account registration', sw(0, 'OTP')) + '</section>' +
      '</div><aside class="pv" id="pv">' + phone() + '</aside></div></div>';
    m.addEventListener('click', function (e) {
      var s = e.target.closest('[data-tab] .sw'); if (!s || s.disabled) return;
      TABS[+s.parentNode.dataset.tab][2] = s.getAttribute('aria-checked') === 'true'; $('#pv').innerHTML = phone();
    });
  } };

  S.integrations = { nav: 'Integrations', draw: function (m) {
    var L = [['Klaviyo', '#232426', 'K', 1, 'Email and SMS marketing automation for e-commerce growth.', 0], ['Omnisend', '#0a6b57', 'O', 1, 'Omnichannel marketing automation built for e-commerce.', 0], ['Mailchimp', '#9a7a00', 'M', 2, 'Marketing platform with email, landing pages, and more.', 0],
      ['Meta Pixel', '#0866e0', 'M', 1, 'Track conversions and optimize ads across Facebook and Instagram.', 0], ['Google Ads', '#3b6fd4', 'G', 0, 'Run ads and track performance on Google.', 0], ['Yotpo', '#2b4fa8', 'Y', 0, 'Collect and display reviews, ratings, and loyalty rewards.', 0],
      ['Firebase', '#c75b12', 'F', 1, 'App analytics, crash reporting, and performance.', 1], ['Mixpanel', '#6a48d7', 'M', 0, 'Understand how customers use your app.', 1], ['Amplitude', '#1c53c4', 'A', 2, 'Behavioral analytics for funnels and retention.', 1],
      ['Gorgias', '#33302c', 'G', 1, 'Help desk with deep Shopify integration.', 2], ['Tidio', '#0b62d6', 'T', 0, 'Live chat to convert and retain more customers.', 2], ['Zendesk', '#17494d', 'Z', 2, 'Customer service platform for larger teams.', 2]];
    var cat = 0, q = '';
    m.innerHTML = '<div class="page">' + head('Integrations', 'Connect to third-party apps and services for additional features.') + '<section class="card"><div style="display:flex;align-items:center;gap:12px">' + tabs(['All', 'Marketing', 'Analytics', 'Support']) + '<label class="in" style="width:260px;margin-left:auto">' + ic('search', 16) + '<input id="q" placeholder="Search apps" style="border:0;outline:0;background:none;width:100%"></label></div><div class="apps" id="apps"></div></section></div>';
    function draw() {
      var r = L.filter(function (a) { return (!cat || a[5] === cat - 1) && a[0].toLowerCase().indexOf(q) > -1; });
      $('#apps').innerHTML = r.length ? r.map(function (a) {
        return '<div class="app"><header><i style="background:' + a[1] + '">' + a[2] + '</i>' + a[0] + (a[3] === 1 ? '<span class="tag tag--ok">Active</span>' : a[3] === 2 ? '<span class="tag tag--warn">Premium</span>' : '') + '</header><p>' + a[4] + '</p><button class="btn" data-a="' + L.indexOf(a) + '">' + (a[3] === 1 ? 'Manage' : a[3] === 2 ? 'Upgrade' : 'Connect') + '</button></div>';
      }).join('') : '<p class="empty" style="grid-column:1/-1">No apps match your search.</p>';
    }
    draw(); onTabs(m, function (i) { cat = i; draw(); });
    $('#q').oninput = function () { q = this.value.toLowerCase(); draw(); };
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && !L[+b.dataset.a][3]) { L[+b.dataset.a][3] = 1; draw(); } });
  } };

  S.notifications = { nav: 'Notifications', draw: function (m) {
    var SENT = [['Flash sale: 40% off sitewide', 'Jun 25, 10:00 AM', 12450, 3218, 842], ['Your order has been shipped', 'Jun 24, 2:15 PM', 9881, 7102, 1340], ['You left something in your cart', 'Jun 23, 8:00 PM', 8230, 4410, 1095], ['New arrivals just dropped', 'Jun 22, 9:30 AM', 15620, 5891, 2143], ['Loyalty reward unlocked', 'Jun 20, 3:45 PM', 6710, 2980, 677]];
    var SCHED = [['Weekend lighting edit', 'Jun 28, 9:00 AM'], ['Monsoon rugs, now in', 'Jul 1, 6:30 PM']];
    var tot = SENT.reduce(function (a, r) { return [a[0] + r[2], a[1] + r[3], a[2] + r[4]]; }, [0, 0, 0]);
    function n(x) { return x.toLocaleString('en-US'); } function pc(a, b) { return (a / b * 100).toFixed(1) + '%'; }
    m.innerHTML = '<div class="page">' + head('Push notifications', 'Create and manage push notifications to engage your app customers.', '<button class="btn btn--p" id="new">Create notification</button>') +
      '<section class="card kpi"><div><span class="sub">Sent, last 7 days</span><b>' + n(tot[0]) + '</b></div><div><span class="sub">Opened</span><b>' + n(tot[1]) + '</b></div><div><span class="sub">Open rate</span><b>' + pc(tot[1], tot[0]) + '</b></div><div><span class="sub">Conversions</span><b>' + n(tot[2]) + '</b></div></section>' +
      '<section class="card tbl">' + tabs(['Sent', 'Scheduled', 'Back in stock', 'Automated']) + '<div id="t"></div></section></div>' +
      '<div class="modal" id="md" hidden role="dialog" aria-modal="true" aria-label="Create notification"><div><header>Create notification<button data-x aria-label="Close">✕</button></header><section><div><label class="field"><span>Title</span><input class="in" id="nt" maxlength="40" value="The slow living edit"></label><label class="field"><span>Message</span><input class="in" id="nb" maxlength="90" value="New lighting and seating, picked for quiet rooms."></label><label class="field"><span>Opens</span><div class="in">Seating collection<span style="margin:0 0 0 auto">' + ic('down', 16) + '</span></div></label><label class="field"><span>Send on</span><div class="in">Jun 29, 10:00 AM<span style="margin:0 0 0 auto">' + ic('clock', 16) + '</span></div></label></div><div class="lock"><time>9:41</time><div><span class="mark" style="--p:#1f5c46;width:32px;height:32px">S</span><p><b class="b" id="pt"></b><br><span id="pb"></span></p></div></div></section><footer><button class="btn" data-x>Cancel</button><button class="btn btn--p" id="go">Schedule</button></footer></div></div>';
    function show(i) {
      $('#t').innerHTML = i === 0 ? '<table><thead><tr><th>Notification</th><th class="num">Sent</th><th class="num">Opened</th><th class="num">Open rate</th><th class="num">Conversions</th></tr></thead><tbody>' + SENT.map(function (r) { return '<tr><td><div class="b">' + r[0] + '</div><div class="sub">' + r[1] + '</div></td><td class="num">' + n(r[2]) + '</td><td class="num">' + n(r[3]) + '</td><td class="num"><div class="rate"><i style="--w:' + pc(r[3], r[2]) + '"></i>' + pc(r[3], r[2]) + '</div></td><td class="num">' + n(r[4]) + '</td></tr>'; }).join('') + '</tbody></table>'
        : i === 1 ? '<table><thead><tr><th>Notification</th><th>Sends on</th><th>Status</th></tr></thead><tbody>' + SCHED.map(function (r) { return '<tr><td class="b">' + esc(r[0]) + '</td><td>' + r[1] + '</td><td><span class="tag">Scheduled</span></td></tr>'; }).join('') + '</tbody></table>'
        : '<p class="empty">' + (i === 2 ? 'Alerts for wishlisted items will appear here.' : 'Set up a rule, such as an abandoned cart reminder.') + '</p>';
    }
    function pv() { $('#pt').textContent = $('#nt').value; $('#pb').textContent = $('#nb').value; }
    show(0); pv(); onTabs(m, show); $('#nt').oninput = $('#nb').oninput = pv;
    $('#new').onclick = function () { $('#md').hidden = false; $('#nt').focus(); };
    $$('[data-x]').forEach(function (b) { b.onclick = function () { $('#md').hidden = true; }; });
    $('#go').onclick = function () { SCHED.unshift([$('#nt').value || 'Untitled', 'Jun 29, 10:00 AM']); $('#md').hidden = true; $$('.tbl .tabs button')[1].click(); };
  } };

  S.deeplink = { nav: 'Deep links', draw: function (m) {
    var kind = 0, on = 0;
    m.innerHTML = '<div class="page">' + head('Deep links', 'Generate links that open a product or collection inside your app.') + '<div class="split"><section class="card tbl">' + tabs(['Products', 'Collections']) + '<div id="t"></div></section><aside><div class="pv" id="pv"></div></aside></div></div>';
    function draw() {
      var L = kind ? COLLECTIONS : PRODUCTS;
      $('#t').innerHTML = '<table><thead><tr><th>' + (kind ? 'Collection' : 'Product') + '</th><th>Deep link</th><th></th></tr></thead><tbody>' + L.map(function (x, i) {
        return '<tr data-i="' + i + '" class="' + (i === on ? 'on' : '') + '"><td><div class="pd">' + art(x[0]) + '<div><div class="b">' + x[1] + '</div><div class="sub">' + (kind ? x[2] : '₹' + x[3]) + '</div></div></div></td><td class="lnk">stellar://' + (kind ? 'c/' : 'p/') + x[4] + '</td><td class="num"><button class="btn" data-copy>' + ic('copy', 16) + 'Copy</button></td></tr>';
      }).join('') + '</tbody></table>';
      $('#pv').innerHTML = phone({ body: productBody(L[on]) });
    }
    draw(); onTabs($('.tbl'), function (i) { kind = i; on = 0; draw(); });
    $('#t').onclick = function (e) {
      var r = e.target.closest('[data-i]'); if (!r) return; on = +r.dataset.i; var c = e.target.closest('[data-copy]'); draw();
      if (c) { var link = $$('.lnk')[on].textContent, b = $$('[data-copy]')[on]; try { navigator.clipboard.writeText(link).then(function () { b.textContent = 'Copied'; }, function () {}); } catch (x) {} }
    };
  } };

  /* ---- component sheet: the same parts, laid out without the admin frame ---- */
  function partsSheet() {
    function c(t, h, w) { return '<section class="card" style="grid-column:span ' + (w || 1) + '"><h2>' + t + '</h2>' + h + '</section>'; }
    return '<div class="kit">' +
      c('Buttons', '<div class="kit__r"><button class="btn btn--p">Save</button><button class="btn">Preview</button><button class="btn" disabled>Save</button></div>') +
      c('Status', '<div class="kit__r"><span class="tag tag--ok">Active</span><span class="tag tag--warn">Premium</span><span class="tag">Scheduled</span></div>') +
      c('Tabs', '<div class="kit__r">' + tabs(['Sent', 'Scheduled', 'Automated']) + '</div>') +
      c('Form fields', '<label class="field"><span>App display name</span><input class="in" value="Stellar"></label><label class="field"><span>Links to</span><div class="in">Seating collection<span style="margin:0 0 0 auto">' + ic('down', 16) + '</span></div></label>') +
      c('Setting row', [['App status', 1], ['Guest checkout', 1], ['Maintenance mode', 0]].map(function (r) { return '<div class="row"><div class="b">' + r[0] + '</div>' + sw(r[1], r[0]) + '</div>'; }).join('')) +
      c('Section blocks', '<div class="els" style="margin:14px 0 0">' + [['Banner', 'image'], ['Grid', 'grid'], ['Strip', 'strip'], ['Carousel', 'carousel'], ['Products', 'tag'], ['Countdown', 'clock']].map(function (e) { return '<button>' + ic(e[1]) + e[0] + '</button>'; }).join('') + '</div>') +
      c('List row', [0, 1].map(function (i) { var x = PRODUCTS[i]; return '<div class="row"><div class="pd">' + art(x[0]) + '<div><div class="b">' + x[1] + '</div><div class="sub">₹' + x[3] + '</div></div></div><button class="btn">' + ic('copy', 16) + 'Copy</button></div>'; }).join('')) +
      c('Navigation', '<div class="nav nav--kit"><span>' + ic('phone') + 'Omniful App Builder</span><a class="kid">Pages</a><a class="kid on">Branding</a><a class="kid">Themes</a></div>') +
      c('Empty state', '<div class="empty" style="padding:28px 8px 12px">' + 'Alerts for wishlisted items will appear here.</div>') + '</div>';
  }
  if (document.body.dataset.screen === 'parts') { document.body.innerHTML = partsSheet(); return; }

  /* ---- Shopify admin frame ---- */
  var s = S[document.body.dataset.screen];
  function link(i, t, b) { return '<span>' + ic(i) + t + (b ? '<em>' + b + '</em>' : '') + '</span>'; }
  var KIDS = [['Pages', '03-pages'], ['Branding', '02-branding'], ['Themes', '01-theme'], ['Integrations', '05-integrations'], ['Notifications', '06-notifications'], ['Deep links', '07-deeplink'], ['Settings', '04-settings']];
  document.body.innerHTML =
    '<header class="top"><div class="top__logo"><svg width="22" height="24" viewBox="0 0 22 24"><path d="M3 7h16l1.500 15H1.500z" fill="#95bf47"/><path d="M7 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="#5e8e3e" stroke-width="1.800"/></svg>shopify</div><div class="top__search">' + ic('search', 16) + 'Search<kbd>⌘ K</kbd></div><div class="top__me">Stellar Interiors<i>SI</i></div></header>' +
    '<nav class="nav">' + link('home', 'Home') + link('order', 'Orders', 15) + link('tag', 'Products') + link('user', 'Customers') + link('image', 'Content') + link('chart', 'Analytics') + link('horn', 'Marketing') + link('pct', 'Discounts') +
    '<h6>Sales channels</h6>' + link('store', 'Online Store') + link('pos', 'Point of Sale') + '<h6>Apps</h6>' + link('phone', 'Omniful App Builder') +
    KIDS.map(function (k) { return '<a class="kid' + (k[0] === s.nav ? ' on' : '') + '" href="' + k[1] + '.html">' + k[0] + '</a>'; }).join('') + '<span class="end">' + ic('gear') + 'Settings</span></nav>' +
    '<main class="main"><div class="bar"><i>O</i>Omniful App Builder' + (s.save ? '<div><button class="btn btn--p" id="save" disabled>Save</button></div>' : '') + '</div><div id="m"></div></main>';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.sw'); if (b && !b.disabled) { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); dirty(); }
    if (e.target.id === 'save') { e.target.disabled = true; e.target.textContent = 'Saved'; }
  }, true);
  document.addEventListener('input', function (e) { if (e.target.closest('.card') && e.target.id !== 'q') dirty(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#md')) $('#md').hidden = true; });
  s.draw($('#m'));
})();
