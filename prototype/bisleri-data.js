/* ============================================================
   BISLERI — shared day data + route map
   One delivery day (22 stops) used by both prototypes, and a
   drawn Mumbai map so every screen shows the same real route
   with no third-party embed. window.BIS = { stops, map, DEPOT }
   ============================================================ */
(function () {
  'use strict';
  var DEPOT = '19.1180,72.8630';

  // seq order = planned route. row = where the order sits in the Excel sheet.
  var RAW = [
    ['Crystal Plaza', 'Meera Desai', 'A-702, Crystal Plaza, New Link Rd, Andheri West', '400053', '19.1364,72.8335', 8, '7th floor', 'floor'],
    ['Gulmohar CHS', 'Kabir Sethi', '401, Gulmohar CHS, JVPD Scheme, Juhu', '400049', '19.1135,72.8305', 4, '4th floor', 'nolift call', 'No lift in this wing. Four jars up four floors, so call before you unload.'],
    ['Sagar Kutir', 'Anita Rao', 'Bungalow 6, Sagar Kutir, Juhu Tara Rd, Juhu', '400049', '19.1000,72.8285', 3, 'Ground', ''],
    ['Union Park Dental', 'Dr Neha Joshi', 'Shop 2, Union Park, Khar West', '400052', '19.0735,72.8290', 4, 'Ground', 'call', 'Clinic opens at 10:30 AM. Call if you are early.'],
    ['Sea Breeze CHS', 'Rohan Mehta', '302, Sea Breeze CHS, Carter Rd, Bandra West', '400050', '19.0585,72.8215', 6, '3rd floor', 'nolift call', 'Older building. Six jars up three floors: call before arriving so someone meets you at the gate.'],
    ['Hill View Stores', 'Imran Khan', '11, Hill View, Hill Rd, Bandra West', '400050', '19.0600,72.8290', 5, 'Ground', ''],
    ['Causeway Offices', 'Front desk', '2nd Floor, Causeway House, Mahim West', '400016', '19.0410,72.8405', 6, '2nd floor', 'floor'],
    ['Aarti Kulkarni', 'Aarti Kulkarni', 'Bungalow 14, Kataria Rd, Shivaji Park, Dadar West', '400028', '19.0281,72.8395', 4, 'Ground', 'call', 'Customer is home only until noon. Call ahead to confirm.'],
    ['Siddhi Heights', 'Pooja Naik', '1101, Siddhi Heights, Prabhadevi', '400025', '19.0165,72.8335', 5, '11th floor', 'floor'],
    ['Galaxy Apartments', 'Farhan Qureshi', '501, Galaxy Apartments, Worli Sea Face', '400030', '19.0030,72.8185', 5, '5th floor', ''],
    ['Bayview Clinic', 'Sister Mary', '1st Floor, Bayview, Annie Besant Rd, Worli', '400018', '18.9905,72.8165', 3, '1st floor', 'nolift', 'No lift. One flight of stairs from the side gate.'],
    ['Trident Offices', 'Reception', 'Unit 4B, Kamala Mills, Lower Parel', '400013', '18.9965,72.8290', 12, 'Dock B', 'dock'],
    ['Ashok Towers', 'Vikram Shah', '1404, Tower B, Ashok Towers, Parel', '400012', '19.0010,72.8410', 6, '14th floor', 'floor'],
    ['Hindmata Clinic', 'Dr Sameer Pai', '3, Ambedkar Rd, Dadar East', '400014', '19.0170,72.8465', 3, 'Ground', ''],
    ['Shree Niwas CHS', 'Lata Iyengar', '203, Shree Niwas CHS, Matunga East', '400019', '19.0300,72.8492', 4, '2nd floor', 'nolift', 'No lift. Leave the jars at the watchman’s cabin if nobody answers.'],
    ['Sion Circle Cafe', 'Joseph Pinto', '8, Sion Circle, Sion East', '400022', '19.0420,72.8620', 5, 'Ground', ''],
    ['Phoenix Workspace', 'Admin desk', '6th Floor, Phoenix Workspace, LBS Rd, Kurla West', '400070', '19.0605,72.8745', 10, 'Dock A', 'dock'],
    ['Nav Jeevan CHS', 'Sunita Jadhav', '304, Nav Jeevan CHS, Kurla West', '400070', '19.0740,72.8840', 4, '3rd floor', 'nolift call', 'No lift. Call first, the gate stays locked in the afternoon.'],
    ['Ghatkopar Studio', 'Ritika Bose', '12, LBS Rd, Ghatkopar West', '400086', '19.0890,72.8955', 3, 'Ground', ''],
    ['Park Site School', 'School office', 'Park Site Rd, Vikhroli West', '400079', '19.1030,72.9072', 8, 'Ground', ''],
    ['Lakeview CHS', 'Nisha Iyer', 'B-204, Lakeview CHS, Hiranandani Gardens, Powai', '400076', '19.1150,72.9070', 4, '2nd floor', 'nolift', 'No lift in B wing. Two trips likely, so keep the trolley on the kerb side.'],
    ['Seepz Canteen', 'Mahesh Gupta', 'Gate 3, SEEPZ, Andheri East', '400096', '19.1295,72.8760', 6, 'Gate 3', 'dock']
  ];
  function eta(i) {
    var m = 9 * 60 + 45 + i * 17, h = Math.floor(m / 60), mm = ('0' + m % 60).slice(-2);
    return (h > 12 ? h - 12 : h) + ':' + mm + (h >= 12 ? ' PM' : ' AM');
  }
  function stops() {
    return RAW.map(function (r, i) {
      var n = i + 1, row = (n * 9) % 23 + 1;
      return { id: 's' + n, seq: n, row: row, order: 'BSL-' + (4469 + row), name: r[0], who: r[1],
        phone: '+91 98' + (204 + n * 7) + ' ' + (11857 + n * 3719), area: r[2] + ', Mumbai', pin: r[3],
        addr: r[2] + ', Mumbai ' + r[3], ll: r[4], jars: r[5], floor: r[6],
        tags: r[7] ? r[7].split(' ') : [], note: r[8], acc: 5 + n % 5, eta: eta(i), status: 'pending' };
    });
  }

  /* ---------- geography, [lng, lat] ---------- */
  var LAND = [[72.803,19.19],[72.805,19.155],[72.813,19.135],[72.821,19.118],[72.8245,19.10],[72.827,19.088],[72.829,19.078],[72.8205,19.068],[72.8175,19.057],[72.818,19.045],[72.825,19.041],[72.833,19.0445],[72.838,19.0455],[72.8385,19.038],[72.8355,19.028],[72.829,19.019],[72.820,19.013],[72.8155,19.020],[72.8125,19.012],[72.8145,18.998],[72.812,18.985],[72.807,18.975],[72.799,18.955],[72.80,18.93],[72.848,18.93],[72.853,18.965],[72.860,18.985],[72.868,19.005],[72.884,19.014],[72.900,19.004],[72.932,18.998],[72.955,19.04],[72.985,19.10],[72.99,19.19]];
  var LAKE = [[72.896,19.1285],[72.901,19.1345],[72.908,19.133],[72.913,19.127],[72.909,19.1235],[72.900,19.1245]];
  var PARK = [[72.872,19.19],[72.869,19.160],[72.874,19.142],[72.889,19.139],[72.905,19.142],[72.918,19.150],[72.925,19.19]];
  var CREEK = [[72.835,19.046],[72.846,19.049],[72.857,19.0535],[72.868,19.062],[72.873,19.072]];
  var ROADS = [
    [2,[72.857,19.19],[72.856,19.14],[72.855,19.115],[72.853,19.10],[72.848,19.085],[72.843,19.065],[72.841,19.05],[72.8405,19.040]],
    [1,[72.847,19.19],[72.846,19.135],[72.845,19.118],[72.840,19.10],[72.838,19.08],[72.837,19.062],[72.839,19.052],[72.841,19.05]],
    [1,[72.835,19.19],[72.834,19.14],[72.8305,19.125],[72.8305,19.1135],[72.832,19.105],[72.836,19.095],[72.8355,19.078],[72.830,19.063]],
    [1,[72.8305,19.1135],[72.8285,19.105],[72.8285,19.10],[72.830,19.09],[72.8325,19.080],[72.829,19.0735],[72.8235,19.067],[72.8215,19.0585],[72.8215,19.050],[72.829,19.049],[72.839,19.052]],
    [1,[72.8215,19.0585],[72.829,19.060],[72.837,19.062],[72.843,19.062]],
    [2,[72.8405,19.040],[72.8395,19.0281],[72.8335,19.0165],[72.825,19.0085],[72.8185,19.003],[72.8175,18.997],[72.8165,18.9905],[72.8145,18.980],[72.81,18.96]],
    [1,[72.8405,19.040],[72.843,19.025],[72.836,19.010],[72.829,18.9965],[72.825,18.98],[72.823,18.94]],
    [2,[72.853,19.043],[72.8492,19.030],[72.8465,19.017],[72.841,19.001],[72.836,18.99],[72.833,18.94]],
    [1,[72.8165,18.9905],[72.822,18.994],[72.829,18.9965],[72.841,19.001],[72.862,19.004]],
    [1,[72.8395,19.0281],[72.843,19.025],[72.8465,19.017],[72.866,19.019]],
    [2,[72.8405,19.040],[72.853,19.043],[72.862,19.042],[72.870,19.052],[72.8745,19.0605],[72.884,19.074],[72.8955,19.089],[72.9072,19.103],[72.918,19.122],[72.935,19.16],[72.94,19.19]],
    [2,[72.862,19.004],[72.866,19.019],[72.862,19.042],[72.885,19.052],[72.905,19.07],[72.92,19.09],[72.935,19.12],[72.952,19.19]],
    [2,[72.856,19.137],[72.876,19.1295],[72.890,19.1225],[72.905,19.1205],[72.918,19.122],[72.935,19.12]],
    [1,[72.845,19.118],[72.855,19.115],[72.863,19.118],[72.867,19.110],[72.878,19.098],[72.882,19.083],[72.884,19.074]],
    [1,[72.843,19.062],[72.858,19.066],[72.8745,19.0605],[72.892,19.0580]],
    [1,[72.905,19.1205],[72.907,19.115],[72.9072,19.103]],
    [1,[72.863,19.118],[72.868,19.124],[72.876,19.1295]],
    [1,[72.8305,19.1135],[72.838,19.116],[72.845,19.118]],
    [1,[72.834,19.140],[72.846,19.135],[72.856,19.137]]
  ];
  var LABELS = [['ANDHERI',72.8505,19.1265],['JUHU',72.8375,19.1055],['BANDRA',72.8300,19.0515],['DADAR',72.8570,19.0235],['WORLI',72.8265,19.0035],['PAREL',72.8480,18.9950],['KURLA',72.8925,19.0680],['POWAI',72.9185,19.1125],['SION',72.8690,19.0385],['GHATKOPAR',72.9125,19.0875]];

  var K = 0.945 * 1000;                       // lng → units; lat → 1000
  function P(p) { return [(p[0] - 72.8) * K, (19.2 - p[1]) * 1000]; }
  function LL(s) { var a = s.split(','); return P([+a[1], +a[0]]); }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  /* road graph: densified roads, joined where they meet */
  var G = null;
  function graph() {
    if (G) return G;
    var pts = [], adj = [];
    function link(a, b) { var d = dist(pts[a], pts[b]); adj[a].push([b, d]); adj[b].push([a, d]); }
    ROADS.forEach(function (r) {
      var prev = -1;
      for (var i = 1; i < r.length; i++) {
        var a = P(r[i]), b = r[i + 1] && P(r[i + 1]), n = b ? Math.max(1, Math.round(dist(a, b) / 1.2)) : 1;
        for (var k = 0; k < n; k++) {
          pts.push(b ? [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n] : a); adj.push([]);
          var id = pts.length - 1; if (prev > -1) link(prev, id); prev = id;
        }
      }
    });
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) if (dist(pts[i], pts[j]) < 0.75) link(i, j);
    return (G = { pts: pts, adj: adj });
  }
  function near(p) { var g = graph(), b = 0, bd = 1e9; g.pts.forEach(function (q, i) { var d = dist(p, q); if (d < bd) { bd = d; b = i; } }); return b; }
  var legs = {};
  function leg(a, b) {                        // shortest path along the roads
    var key = a + '|' + b; if (legs[key]) return legs[key];
    var g = graph(), s = near(LL(a)), t = near(LL(b)), D = {}, from = {}, open = [s], done = {}; D[s] = 0;
    while (open.length) {
      var bi = 0; for (var i = 1; i < open.length; i++) if (D[open[i]] < D[open[bi]]) bi = i;
      var u = open.splice(bi, 1)[0]; if (done[u]) continue; done[u] = 1; if (u === t) break;
      g.adj[u].forEach(function (e) { var nd = D[u] + e[1]; if (D[e[0]] == null || nd < D[e[0]]) { D[e[0]] = nd; from[e[0]] = u; open.push(e[0]); } });
    }
    var path = [], c = t; while (c != null) { path.unshift(g.pts[c]); c = from[c]; }
    return (legs[key] = { path: path, len: D[t] || 0 });
  }
  function km(list) {
    var pts = [DEPOT].concat(list.map(function (s) { return s.ll; }), [DEPOT]), d = 0;
    for (var i = 1; i < pts.length; i++) d += leg(pts[i - 1], pts[i]).len;
    return Math.round(d * 0.111);
  }

  function smooth(pts) {                      // rounded road bends
    if (pts.length < 3) return line(pts);
    var d = 'M' + f(pts[0]);
    for (var i = 1; i < pts.length - 1; i++) d += 'Q' + f(pts[i]) + ' ' + f([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]);
    return d + 'L' + f(pts[pts.length - 1]);
  }
  function f(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
  function line(p) { return 'M' + p.map(f).join('L'); }
  function rnd(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }

  var uid = 0;
  /* map({ w, h, stops, fit, pad:[t,r,b,l], route, depot, next, focus:'lat,lng', span }) → svg */
  function map(o) {
    var w = o.w, h = o.h, pad = o.pad || [28, 28, 28, 28], id = 'bm' + (++uid), all = o.stops || [], s, ox, oy;
    if (o.focus) {
      var c = LL(o.focus); s = w / (o.span || 9);
      ox = (pad[3] + w - pad[1]) / 2 - c[0] * s; oy = (pad[0] + h - pad[2]) / 2 - c[1] * s;
    } else {
      var ps = (o.fit || all).map(function (x) { return LL(x.ll); }); if (o.depot) ps.push(LL(DEPOT));
      var x0 = Math.min.apply(0, ps.map(function (p) { return p[0]; })), x1 = Math.max.apply(0, ps.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(0, ps.map(function (p) { return p[1]; })), y1 = Math.max.apply(0, ps.map(function (p) { return p[1]; }));
      s = Math.min((w - pad[1] - pad[3]) / Math.max(4, x1 - x0), (h - pad[0] - pad[2]) / Math.max(4, y1 - y0));
      ox = pad[3] + (w - pad[1] - pad[3] - (x1 - x0) * s) / 2 - x0 * s; oy = pad[0] + (h - pad[0] - pad[2] - (y1 - y0) * s) / 2 - y0 * s;
    }
    function T(p) { return [p[0] * s + ox, p[1] * s + oy]; }
    function TP(p) { return T(P(p)); }
    function poly(a) { return line(a.map(TP)) + 'Z'; }
    var close = s > 18, out = '';

    /* local streets: a slightly rotated grid, buildings when close */
    var step = close ? 1.05 * s : Math.max(17, 4.2 * s), ang = -11, R = Math.hypot(w, h), grid = '', b = '';
    var gx = ((ox % step) + step) % step, gy = ((oy % step) + step) % step;
    for (var i = -Math.ceil(R / step); i <= R / step; i++) {
      var a = i * step; grid += 'M' + (a + gx).toFixed(1) + ',' + -R + 'V' + R + 'M' + -R + ',' + (a * 0.72 + gy).toFixed(1) + 'H' + R;
    }
    if (close) for (var u = -Math.ceil(R / step); u <= R / step; u++) for (var v = -Math.ceil(R / step); v <= R / step; v++) {
      var bx = u * step + gx + 7, by = v * step * 0.72 + gy + 7, bw = step - 14, bh = step * 0.72 - 14;
      if (rnd(u, v) < 0.12) { b += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="#d9ebdb"/>'; continue; }
      var cut = 0.35 + rnd(v, u) * 0.3;
      b += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + (bw * cut - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2"/>' +
        '<rect x="' + (bx + bw * cut + 2).toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + (bw * (1 - cut) - 2).toFixed(1) + '" height="' + (bh * (0.55 + rnd(u + 3, v) * 0.45)).toFixed(1) + '" rx="2"/>';
    }
    var k = close ? 2.6 : Math.max(0.85, Math.min(1.5, s / 4));
    out += '<g clip-path="url(#' + id + 'l)"><path d="' + poly(LAND) + '" fill="#f1f3f2"/>' +
      '<g transform="rotate(' + ang + ')">' + (b ? '<g fill="#e4e8e7">' + b + '</g>' : '') + '<path d="' + grid + '" stroke="#fff" stroke-width="' + (close ? 6 : 1.4) + '" fill="none"/></g>' +
      '<path d="' + poly(PARK) + '" fill="#d6e9d8"/></g>' +
      '<path d="' + poly(LAKE) + '" fill="#c4dfec"/><path d="' + smooth(CREEK.map(TP)) + '" stroke="#c4dfec" stroke-width="' + 3.5 * k + '" fill="none" stroke-linecap="round"/>';
    var casing = '', fill = '';
    ROADS.forEach(function (r) {
      var d = smooth(r.slice(1).map(TP)), big = r[0] === 2;
      casing += '<path d="' + d + '" stroke-width="' + ((big ? 5.6 : 4.2) * k).toFixed(1) + '"/>';
      fill += '<path d="' + d + '" stroke="' + (big ? '#fbe6b4' : '#fff') + '" stroke-width="' + ((big ? 4 : 2.8) * k).toFixed(1) + '"/>';
    });
    out += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#d9dedd">' + casing + '</g>' + fill + '</g>';
    if (!close) out += '<g font-family="Poppins,sans-serif" font-size="' + (o.label || 9.5) + '" font-weight="600" letter-spacing=".08em" fill="#7d8988" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">' +
      LABELS.map(function (l) { var p = TP([l[1], l[2]]); return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '">' + l[0] + '</text>'; }).join('') + '</g>';

    // o.parts: [10, 10, 2] draws the day as separate maps, broken at each join
    var tone = {}, INK = ['#16211f', '#7b8987', '#b0bab8'];
    if (o.parts) {
      var at = 0, joins = '';
      o.parts.forEach(function (n, g) {
        var part = all.slice(at, at + n), d = '';
        part.forEach(function (x, i) { tone[x.id] = INK[g % 3]; if (i) d += smooth(leg(part[i - 1].ll, x.ll).path.map(T)); });
        out += '<g fill="none" stroke-linecap="round"><path d="' + d + '" stroke="#fff" stroke-width="7"/><path d="' + d + '" stroke="' + INK[g % 3] + '" stroke-width="4"/></g>';
        at += n;
        if (all[at]) {                        // ring the two stops a planner had to join by hand
          var ja = T(LL(all[at - 1].ll)), jb = T(LL(all[at].ll));
          joins += '<circle cx="' + ((ja[0] + jb[0]) / 2).toFixed(1) + '" cy="' + ((ja[1] + jb[1]) / 2).toFixed(1) + '" r="' + (dist(ja, jb) / 2 + 15).toFixed(1) + '" fill="#c93a32" fill-opacity=".12" stroke="#c93a32" stroke-width="2"/>';
        }
      });
      out += joins;
    }
    if (o.route) {
      var past = '', ahead = '', prev = DEPOT;
      all.concat([{ ll: DEPOT, status: 'pending' }]).forEach(function (x) {
        var d = smooth(leg(prev, x.ll).path.map(T)); prev = x.ll;
        if (x.status && x.status !== 'pending') past += d; else ahead += d;
      });
      var rw = o.line || 4;
      out += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + past + ahead + '" stroke="#fff" stroke-width="' + (rw + 3) + '"/>' +
        '<path d="' + past + '" stroke="#9fb0ad" stroke-width="' + rw + '"/><path d="' + ahead + '" stroke="#0e6b5c" stroke-width="' + rw + '"/></g>';
    }
    if (o.depot) {
      var q = T(LL(DEPOT));
      out += '<g transform="translate(' + f(q) + ')"><rect x="-11" y="-11" width="22" height="22" rx="6" fill="#1c2a2e" stroke="#fff" stroke-width="2"/><path d="M-5 4.5V-1L0-4.5 5-1v5.500M-2 4.500V1h4v3.500" stroke="#fff" stroke-width="1.500" fill="none" stroke-linejoin="round"/></g>';
    }
    var r = o.pin || 9;
    all.slice().reverse().forEach(function (x) {
      var p = T(x.ll ? LL(x.ll) : [0, 0]), st = x.status, nx = o.next != null && o.next === x.id;
      var col = tone[x.id] || (st === 'fail' ? '#c93a32' : (st === 'done' || st === 'queued') ? '#8a9a97' : '#0e6b5c');
      if (nx || o.focus) {
        out += '<g transform="translate(' + f(p) + ')"><ellipse rx="7" ry="3" fill="#0b2f29" opacity=".22"/><path d="M0 0C-5-8-14-14-14-23a14 14 0 0 1 28 0C14-14 5-8 0 0Z" fill="' + col + '" stroke="#fff" stroke-width="2"/>' +
          '<text y="-18.500" text-anchor="middle" font-family="Poppins,sans-serif" font-size="12" font-weight="700" fill="#fff">' + x.seq + '</text></g>';
      } else {
        out += '<g transform="translate(' + f(p) + ')"><circle r="' + r + '" fill="#fff" stroke="' + col + '" stroke-width="2"/>' +
          '<text y="' + (r * 0.4).toFixed(1) + '" text-anchor="middle" font-family="Poppins,sans-serif" font-size="' + (r * 1.08).toFixed(1) + '" font-weight="700" fill="' + col + '">' + x.seq + '</text></g>';
      }
    });
    return '<svg class="bismap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-label="Route map of Mumbai" style="display:block;max-width:none">' +
      '<defs><clipPath id="' + id + 'l"><path d="' + poly(LAND) + '"/></clipPath></defs><rect width="' + w + '" height="' + h + '" fill="#cfe5ef"/>' + out + '</svg>';
  }

  window.BIS = { stops: stops, map: map, km: km, DEPOT: DEPOT };
})();
