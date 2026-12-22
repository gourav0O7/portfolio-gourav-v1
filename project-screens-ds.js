/* ============================================================
   Omniful Design System case — mockup screens.
   Every screen is drawn with the real om-* components from
   omniful-ds/components.css; the dsx-* rules below only place them.
   Sets window.DS_SCREENS = { board, wms, oms, tms } (1280 x 800 html).
   ============================================================ */
(function () {
  'use strict';
  var G = window.DS_GLYPHS || {};
  function ic(n, s) { s = s || 16; return '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" aria-hidden="true">' + (G[n] || '') + '</svg>'; }
  var CHK = '<svg viewBox="0 0 16 16" fill="none"><path d="m3.5 8.4 3 3 6-6.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DOWN = '<svg viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LEFT = '<svg viewBox="0 0 16 16" fill="none"><path d="m10 4-4 4 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var RIGHT = '<svg viewBox="0 0 16 16" fill="none"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var INFO = '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.4"/><path d="M8 7.4v3.4M8 5.1v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  function tag(hue, t) { return '<span class="om-tag om-tag--' + hue + '"><span class="dot"></span>' + t + '</span>'; }
  function btn(t, kind, icon) { return '<button class="om-btn om-btn--compact' + (kind ? ' om-btn--' + kind : '') + '">' + (icon ? ic(icon) : '') + t + '</button>'; }
  function check(on, extra) { return '<span class="om-check om-check--sm' + (on ? ' is-checked' : '') + (extra || '') + '"><span class="box">' + CHK + '</span></span>'; }
  function av(i, s) { return '<span class="om-avatar om-avatar--' + (s || 24) + '">' + i + '</span>'; }
  function who(i, n) { return '<span class="dsx-who">' + av(i) + n + '</span>'; }
  function search(ph, w) { return '<span class="om-search" style="width:' + w + 'px">' + ic('Search') + '<span class="dsx-ph">' + ph + '</span></span>'; }
  function pick(t, w) { return '<span class="om-dd dsx-dd" style="width:' + w + 'px"><span class="om-dd__btn"><span class="lbl">' + t + '</span>' + DOWN + '</span></span>'; }

  /* app frame: module rail + top bar + page */
  function app(o) {
    return '<div class="dsx dsx-app" inert>' +
      '<div class="om-appnav__rail dsx-rail"><span class="om-appnav__brand">O</span>' + o.rail.map(function (r) {
        return '<span class="om-appnav__railitem' + (r[2] ? ' is-on' : '') + '"><span class="ic">' + ic(r[0], 20) + '</span>' + r[1] + '</span>';
      }).join('') + '</div>' +
      '<div class="dsx-page"><div class="dsx-top">' + o.top + '<span class="dsx-push"></span>' + search(o.find, 280) +
        '<span class="om-badge--anchor"><button class="om-iconbtn">' + ic('Notification') + '</button><span class="om-badge om-badge--red">' + o.alerts + '</span></span>' + av(o.me, 32) +
      '</div>' + o.body + '</div></div>';
  }
  function crumb(a) {
    return '<div class="om-crumb">' + a.map(function (t, i) { return i === a.length - 1 ? '<b>' + t + '</b>' : '<a>' + t + '</a><span class="sep">' + RIGHT + '</span>'; }).join('') + '</div>';
  }

  /* ---------- WMS: picking waves ---------- */
  var waves = [
    ['W-1042', 'Ambient A', 36, 118, 118, 'AF', 'Aisha F.', '10:30', 'green', 'Picked'],
    ['W-1043', 'Ambient B', 42, 164, 121, 'OH', 'Omar H.', '10:45', 'orange', 'Picking', 1],
    ['W-1044', 'Cold room', 18, 57, 32, 'YK', 'Yusuf K.', '10:45', 'orange', 'Picking', 1],
    ['W-1045', 'High value', 9, 14, 6, 'FN', 'Fatima N.', '11:00', 'purple', 'On hold'],
    ['W-1046', 'Ambient A', 51, 203, 88, 'SM', 'Sara M.', '11:15', 'orange', 'Picking'],
    ['W-1047', 'Bulk floor', 12, 240, 60, 'KR', 'Khalid R.', '11:30', 'orange', 'Picking'],
    ['W-1048', 'Ambient C', 27, 95, 0, '', '', '12:00', 'blue', 'New'],
    ['W-1049', 'Cold room', 22, 71, 0, '', '', '12:00', 'blue', 'New'],
    ['W-1050', 'Ambient B', 39, 146, 0, '', '', '12:30', 'blue', 'New']
  ];
  var wms = app({
    rail: [['Home', 'Home'], ['PickingWave', 'Picking', 1], ['Inventory', 'Inventory'], ['Purchase', 'Purchase'], ['Returns', 'Returns'], ['HubSetup', 'Hubs'], ['Settings', 'Settings']],
    top: pick('Riyadh Central', 190), find: 'Search wave, order or SKU', alerts: 3, me: 'GS',
    body: '<div class="dsx-body"><div class="dsx-title"><h3>Picking waves</h3><span class="dsx-push"></span>' + btn('Print pick lists', 'line', 'Print') + btn('Create wave') + '</div>' +
      '<div class="om-tabs"><button class="is-on">All <span class="n">48</span></button><button>New <span class="n">12</span></button><button>Picking <span class="n">21</span></button><button>Picked <span class="n">9</span></button><button>On hold <span class="n">6</span></button></div>' +
      '<div class="dsx-tools"><span class="dsx-bulk">' + check(0, ' is-indeterminate') + '<b>2 waves selected</b>' + btn('Assign picker', 'secondary') + btn('Put on hold', 'plain') + '</span><span class="dsx-push"></span>' + btn('Filters', 'line', 'Filter') + btn('Columns', 'line', 'ViewColumns') + '</div>' +
      '<div class="om-tablewrap"><table class="om-table"><thead><tr><th style="width:44px">' + check(0, ' is-indeterminate') + '</th><th>Wave</th><th>Zone</th><th class="num">Orders</th><th class="num">Items</th><th>Progress</th><th>Picker</th><th>Pick by</th><th>Status</th></tr></thead><tbody>' +
      waves.map(function (w) {
        return '<tr' + (w[10] ? ' class="is-sel"' : '') + '><td>' + check(w[10]) + '</td><td><b class="dsx-link">' + w[0] + '</b></td><td>' + w[1] + '</td><td class="num">' + w[2] + '</td><td class="num">' + w[3] + '</td>' +
          '<td><span class="dsx-prog"><span class="om-progress"><i style="width:' + Math.round(w[4] / w[3] * 100) + '%"></i></span><span class="mono">' + w[4] + '/' + w[3] + '</span></span></td>' +
          '<td>' + (w[5] ? who(w[5], w[6]) : '<span class="dsx-dim">Unassigned</span>') + '</td><td class="mono">' + w[7] + '</td><td>' + tag(w[8], w[9]) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="dsx-foot"><span>1 to 9 of 48 waves</span><span class="dsx-push"></span><span class="om-pager"><button disabled>' + LEFT + '</button><button class="is-on">1</button><button>2</button><button>3</button><span class="gap">…</span><button>6</button><button>' + RIGHT + '</button></span></div></div>'
  });

  /* ---------- OMS: order detail ---------- */
  function line(n, sku, hub, q, p, t, hue, st) {
    return '<tr><td><span class="dsx-two"><b>' + n + '</b><small>' + sku + '</small></span></td><td>' + hub + '</td><td class="num">' + q + '</td><td class="num mono">' + p + '</td><td class="num mono">' + t + '</td><td>' + tag(hue, st) + '</td></tr>';
  }
  function step(k, t, st) { return '<span class="om-step' + (st ? ' is-' + st : '') + '"><span class="c">' + (st === 'done' ? CHK : k) + '</span>' + t + '</span>'; }
  function bar(f) { return '<span class="om-step__bar' + (f ? ' is-fill' : '') + '"></span>'; }
  function kv(k, v, c) { return '<div class="dsx-kv' + (c ? ' ' + c : '') + '"><span>' + k + '</span><span>' + v + '</span></div>'; }
  var oms = app({
    rail: [['Home', 'Home'], ['LiveOrder', 'Orders', 1], ['Returns', 'Returns'], ['Customers', 'Customers'], ['SalesChannelListing', 'Channels'], ['Reports', 'Reports'], ['Settings', 'Settings']],
    top: crumb(['Orders', 'All orders', 'OM-48291']), find: 'Search order or customer', alerts: 1, me: 'GS',
    body: '<div class="dsx-body"><div class="dsx-title"><h3>OM-48291</h3>' + tag('orange', 'Picking') + '<span class="dsx-dim">Placed today, 09:12 on Online store</span><span class="dsx-push"></span>' + btn('Print invoice', 'line', 'Print') + btn('Edit order', 'line') + btn('Create shipment') + '</div>' +
      '<div class="dsx-panel dsx-steps"><div class="om-stepper">' + step(1, 'Placed', 'done') + bar(1) + step(2, 'Allocated', 'done') + bar(1) + step(3, 'Picking', 'on') + bar() + step(4, 'Packed') + bar() + step(5, 'Shipped') + bar() + step(6, 'Delivered') + '</div></div>' +
      '<div class="dsx-cols"><div class="dsx-stack">' +
        '<div class="om-banner om-banner--info"><span class="om-banner__ic">' + INFO + '</span><span><b>Split across 2 hubs.</b> The kettle ships from Jeddah Port, everything else from Riyadh Central.</span></div>' +
        '<div class="om-tablewrap"><table class="om-table dsx-lines"><thead><tr><th>Item</th><th>Hub</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>' +
          line('Arabica coffee beans, 1 kg', 'COF-AR-1KG', 'Riyadh Central', 2, '86.00', '172.00', 'green', 'Picked') +
          line('Ceramic pour-over dripper', 'DRP-CER-02', 'Riyadh Central', 1, '94.00', '94.00', 'green', 'Picked') +
          line('Paper filters, pack of 100', 'FLT-PPR-100', 'Riyadh Central', 3, '22.00', '66.00', 'orange', 'Picking') +
          line('Gooseneck kettle, 1 L', 'KET-GSN-1L', 'Jeddah Port', 1, '189.00', '189.00', 'blue', 'New') +
        '</tbody></table></div>' +
        '<div class="dsx-panel dsx-sum">' + kv('Subtotal', 'SAR 521.00') + kv('Shipping', 'SAR 25.00') + kv('VAT (15%)', 'SAR 81.90') + kv('Total', 'SAR 627.90', 'is-total') + '</div>' +
      '</div><div class="dsx-stack">' +
        '<div class="om-card"><div class="om-card__head"><b>Customer</b><button class="om-btn om-btn--plain om-btn--compressed">Edit</button></div><div class="om-card__body"><div class="dsx-cust">' + av('AF', 40) + '<span class="dsx-two"><b>Aisha Al-Farsi</b><small>14 orders since 2023</small></span></div></div></div>' +
        '<div class="om-card"><div class="om-card__head"><b>Delivery</b><button class="om-btn om-btn--plain om-btn--compressed">Edit</button></div><div class="om-card__body dsx-addr"><b>Olaya Street, Al Olaya</b><br>Building 7421, Riyadh 12213' + kv('Slot', 'Today, 16:00 to 18:00') + kv('Method', 'Same day') + '</div></div>' +
        '<div class="om-card"><div class="om-card__head"><b>Payment</b>' + tag('green', 'Paid') + '</div><div class="om-card__body dsx-pay">' + kv('Card', 'Ending 4417') + kv('Captured', 'SAR 627.90') + '</div></div>' +
      '</div></div></div>'
  });

  /* ---------- TMS: live trips ---------- */
  function trip(id, i, n, area, done, all, hue, st, on) {
    return '<div class="dsx-trip' + (on ? ' is-on' : '') + '"><div class="dsx-row"><b>' + id + '</b><span class="dsx-push"></span>' + tag(hue, st) + '</div><div class="dsx-row dsx-dim">' + who(i, n) + '<span class="dsx-push"></span>' + area + '</div>' +
      '<div class="dsx-prog"><span class="om-progress"><i style="width:' + Math.round(done / all * 100) + '%"></i></span><span class="mono">' + done + '/' + all + ' stops</span></div></div>';
  }
  // street map: drawn once, quiet greys so the blue route is the only thing that reads
  var map = '<svg class="dsx-map" viewBox="0 0 806 740" width="806" height="740" aria-hidden="true">' +
    '<rect width="806" height="740" fill="#eef0f4"/>' +
    '<path d="M470 60h150v110H470zM92 352h112v96H92z" fill="#e1ebe1"/>' +
    '<g stroke="#fff" fill="none" stroke-width="7"><path d="M-10 110H816M-10 260H816M-10 400H816M-10 520H816M-10 640H816M70-10V750M230-10V750M390-10V750M550-10V750M700-10V750"/></g>' +
    '<g stroke="#fff" fill="none" stroke-width="3.5"><path d="M-10 185H390M230 330H816M-10 460H550M390 185H816M150 110V400M310-10V260M310 400V750M470 170V520M625 110V400M625 520V750M760 260V750M390 580H816"/></g>' +
    '<path d="M-10 40C160 70 300 300 460 330S700 470 816 590" stroke="#fff" stroke-width="16" fill="none"/><path d="M-10 40C160 70 300 300 460 330S700 470 816 590" stroke="#d9dde6" stroke-width="1.5" fill="none"/>' +
    '<g font-family="Poppins,sans-serif" font-size="12" fill="#838a97"><text x="250" y="222">Al Olaya</text><text x="578" y="240">Al Malaz</text><text x="82" y="506">Al Wurud</text><text x="410" y="560">As Sulimaniyah</text></g>' +
    '<g fill="none" stroke="#5468FA" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M70 185H230V260H390V400"/><path d="M390 400H550V260H700V400" stroke-dasharray="1 11"/></g></svg>';
  function pin(x, y, n, s) { return '<span class="dsx-pin' + (s ? ' is-' + s : '') + '" style="left:' + x + 'px;top:' + y + 'px">' + n + '</span>'; }
  var tms = app({
    rail: [['Home', 'Home'], ['AllTrips', 'Trips', 1], ['Shipment', 'Shipments'], ['Fleet', 'Fleet'], ['Driver', 'Drivers'], ['DeliveryZoneMapping', 'Zones'], ['Settings', 'Settings']],
    top: '<h3 class="dsx-h">Live trips</h3>', find: 'Search trip, driver or order', alerts: 2, me: 'GS',
    body: '<div class="dsx-tms"><div class="dsx-trips"><div class="om-tabs"><button class="is-on">On road <span class="n">14</span></button><button>Planned <span class="n">8</span></button><button>Done <span class="n">31</span></button></div>' +
        trip('TR-2207', 'KR', 'Khalid Rahman', 'Al Olaya', 4, 7, 'cyan', 'In transit', 1) +
        trip('TR-2208', 'SM', 'Sara Mansour', 'Al Malaz', 9, 12, 'cyan', 'In transit') +
        trip('TR-2210', 'BA', 'Bilal Aziz', 'Al Wurud', 2, 10, 'red', 'Delayed') +
        trip('TR-2211', 'NH', 'Noura Hamad', 'Al Olaya', 6, 8, 'cyan', 'In transit') +
        trip('TR-2213', 'TA', 'Tariq Anwar', 'Hittin', 1, 11, 'cyan', 'In transit') +
        trip('TR-2214', 'LQ', 'Lina Qasim', 'Al Malaz', 3, 9, 'cyan', 'In transit') +
      '</div><div class="dsx-mapwrap">' + map +
        pin(70, 185, ic('HubSetup', 15), 'hub') + pin(150, 185, CHK, 'done') + pin(230, 225, CHK, 'done') + pin(310, 260, CHK, 'done') + pin(390, 310, CHK, 'done') + pin(470, 400, 5, 'next') + pin(550, 300, 6) + pin(700, 400, 7) +
        '<span class="dsx-van" style="left:390px;top:400px">' + ic('Fleet', 20) + '</span>' +
        '<div class="dsx-drv"><div class="dsx-row">' + av('KR', 40) + '<span class="dsx-two"><b>Khalid Rahman</b><small>Scooter, RUH 4471</small></span><span class="dsx-push"></span><button class="om-iconbtn">' + ic('Call') + '</button></div>' +
          kv('Next stop', '5 of 7, 1.8 km away') + kv('Arrives', '14:20, on time') + kv('Cash to collect', 'SAR 412.00') +
          '<div class="dsx-row dsx-acts">' + btn('Reorder stops', 'line') + btn('Message driver') + '</div></div>' +
      '</div></div>'
  });

  /* ---------- hero: the library on one board ---------- */
  function cell(area, name, note, inner) { return '<section class="dsx-cell" style="grid-area:' + area + '"><header><b>' + name + '</b><span>' + note + '</span></header>' + inner + '</section>'; }
  function sw(c, n, dark) { return '<span class="dsx-sw' + (dark ? ' is-line' : '') + '" style="background:' + c + '"></span><span class="dsx-swn"><b>' + n + '</b>' + c + '</span>'; }
  var glyphs = ['PickingWave', 'ReturnGateEntry', 'Manifest', 'Rack', 'Shelve', 'Aisle', 'StockTransfer', 'QCInProgress', 'Barcode', 'HubSetup', 'Shipment', 'POS', 'AllTrips', 'Fleet', 'DeliveryZoneMapping', 'LiveOrder', 'SalesChannelListing', 'Inventory', 'Vehicle', 'Route'];
  var board = '<div class="dsx dsx-board" inert>' +
    cell('col', 'Colour', 'One blue to click', '<div class="dsx-ramp"><div>' + sw('#5468FA', 'Primary') + '</div><div>' + sw('#495AD9', 'Dark') + '</div><div>' + sw('#CCD2FD', 'Light') + '</div><div>' + sw('#EEF0FE', 'Lighter') + '</div></div>') +
    cell('typ', 'Typography', 'Poppins, size × 1.5', '<div class="dsx-type"><span style="font-size:28px;line-height:42px;font-weight:600">Inventory overview</span><span style="font-size:20px;line-height:30px;font-weight:600">Riyadh Central hub</span><span style="font-size:14px;line-height:21px">36 orders ready for dispatch</span></div>') +
    cell('ico', 'Icons', '230 drawn for the warehouse', '<div class="dsx-glyphs">' + glyphs.map(function (g) { return '<span>' + ic(g, 24) + '</span>'; }).join('') + '</div>') +
    cell('btn', 'Buttons', '40 / 36 / 24', '<div class="dsx-btns"><button class="om-btn">Create wave</button><button class="om-btn om-btn--secondary">Assign</button><button class="om-btn om-btn--line">Cancel</button><button class="om-btn om-btn--compact">Create wave</button><button class="om-btn om-btn--compact om-btn--secondary">Assign</button><button class="om-btn om-btn--compact om-btn--line">Cancel</button><button class="om-btn om-btn--compressed">Create wave</button><button class="om-btn om-btn--compressed om-btn--secondary">Assign</button><button class="om-btn om-btn--compressed om-btn--line">Cancel</button></div>') +
    cell('inp', 'Inputs', 'Default, focus, error', '<div class="dsx-inputs"><span class="om-field"><label>Order ID</label><span class="om-input dsx-in">OM-48291</span></span><span class="om-field"><label>Hub</label><span class="om-input dsx-in is-focus">Riyadh Central</span></span><span class="om-field om-field--error"><label>Quantity</label><span class="om-input dsx-in">420</span><span class="om-assist">Only 380 in stock</span></span></div>') +
    cell('sel', 'Selection', 'On and off', '<div class="dsx-sel"><span class="om-check is-checked"><span class="box">' + CHK + '</span>Cold room</span><span class="om-check"><span class="box">' + CHK + '</span>Bulk floor</span><span class="om-radio is-checked"><span class="dot"></span>Same day</span><span class="om-radio"><span class="dot"></span>Standard</span><span class="om-toggle is-checked"><span class="tk"></span>Auto-assign</span><span class="om-toggle"><span class="tk"></span>Hold wave</span></div>') +
    cell('tag', 'Status tags', 'The only place other hues appear', '<div class="dsx-tags">' + tag('green', 'Delivered') + tag('orange', 'Picking') + tag('cyan', 'In transit') + tag('purple', 'On hold') + tag('red', 'Failed') + tag('brown', 'Archived') + '</div>') +
    cell('tab', 'Table', '48px rows', '<div class="om-tablewrap"><table class="om-table"><thead><tr><th style="width:44px">' + check(0, ' is-indeterminate') + '</th><th>Order</th><th>Customer</th><th>Status</th><th class="num">Amount</th></tr></thead><tbody>' +
      [['OM-48291', 'Aisha Al-Farsi', 'orange', 'Picking', '627.90', 1], ['OM-48292', 'Omar Haddad', 'cyan', 'In transit', '1,280.50'], ['OM-48293', 'Fatima Noor', 'green', 'Delivered', '96.00']].map(function (r) {
        return '<tr' + (r[5] ? ' class="is-sel"' : '') + '><td>' + check(r[5]) + '</td><td><b class="dsx-link">' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + tag(r[2], r[3]) + '</td><td class="num mono">SAR ' + r[4] + '</td></tr>';
      }).join('') + '</tbody></table></div>') +
  '</div>';

  var css = document.createElement('style');
  css.textContent = [
    '.dsx{width:1280px;height:800px;background:#fff;color:var(--om-ink);font:400 14px/21px var(--om-font);text-align:left;overflow:hidden}',
    '.dsx h3{font-size:20px;line-height:30px;font-weight:600}.dsx-push{flex:1}.dsx-dim{color:var(--om-ink-2);font-size:13px}.dsx-ph{font-size:13px;color:var(--om-ink-2)}',
    '.dsx .om-check{vertical-align:middle}.dsx tr.is-sel .om-progress,.dsx tr.is-sel .om-avatar,.dsx-trip.is-on .om-avatar{background:#fff}',
    '.dsx-link{font-weight:500;color:var(--om-primary-dark)}.dsx .om-table{min-width:0}.dsx .om-avatar{border:0}',
    '.dsx-who{display:inline-flex;align-items:center;gap:8px}.dsx-row{display:flex;align-items:center;gap:12px}',
    '.dsx-two{display:flex;flex-direction:column;line-height:19px}.dsx-two b{font-weight:500;color:var(--om-ink)}.dsx-two small{font-size:12px;color:var(--om-ink-2)}',
    '.dsx-kv{display:flex;justify-content:space-between;gap:16px;font-size:13px;color:var(--om-ink-2)}.dsx-kv span:last-child{color:var(--om-ink);font-variant-numeric:tabular-nums}',
    '.dsx-app{display:flex}.dsx-rail{height:100%}.dsx-page{flex:1;min-width:0;display:flex;flex-direction:column}',
    '.dsx-top{height:60px;flex:none;display:flex;align-items:center;gap:14px;padding:0 24px;border-bottom:1px solid var(--om-divider)}.dsx-dd .om-dd__btn{height:36px;font-weight:500}',
    '.dsx-body{flex:1;min-height:0;padding:20px 24px 0;display:flex;flex-direction:column}.dsx-title{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
    '.dsx-tools{display:flex;align-items:center;gap:10px;padding:14px 0}.dsx-bulk{display:flex;align-items:center;gap:12px;font-size:13px;padding-left:17px}.dsx-bulk b{font-weight:500;margin-right:6px}',
    '.dsx-prog{display:flex;align-items:center;gap:10px;font-size:12px}.dsx-prog .om-progress{height:6px;width:84px}.dsx-foot{display:flex;align-items:center;padding:12px 0;font-size:13px;color:var(--om-ink-2)}',
    '.dsx-panel{border:1px solid var(--om-divider);border-radius:12px;padding:18px 20px}.dsx-steps{margin:4px 0 16px}.dsx-steps .om-stepper{justify-content:space-between;flex-wrap:nowrap}.dsx-steps .om-step{font-size:13px}.dsx-steps .om-step__bar{flex:1}',
    '.dsx-cols{display:grid;grid-template-columns:minmax(0,1fr) 312px;gap:20px}.dsx-stack{display:flex;flex-direction:column;gap:16px}.dsx-stack .om-banner{max-width:none}.dsx-stack .om-card{max-width:none}',
    '.dsx-lines td{height:60px}.dsx-sum{align-self:flex-end;width:320px;display:grid;gap:8px;padding:16px 20px}.dsx-sum .is-total{border-top:1px solid var(--om-divider);padding-top:10px;font-size:15px;font-weight:600}.dsx-sum .is-total span{color:var(--om-ink)}',
    '.dsx-cust{display:flex;align-items:center;gap:12px}.dsx-addr{color:var(--om-ink-2)}.dsx-addr b{font-weight:500;color:var(--om-ink)}.dsx-addr .dsx-kv{margin-top:8px}.dsx-addr br+.dsx-kv{margin-top:14px}.dsx-pay{display:grid;gap:8px}',
    '.dsx-tms{flex:1;display:flex;min-height:0}.dsx-trips{width:388px;flex:none;border-right:1px solid var(--om-divider);padding-top:6px;overflow:hidden}.dsx-trips .om-tabs{padding:0 12px}',
    '.dsx-trip{padding:17px 20px;border-bottom:1px solid var(--om-divider);display:grid;gap:10px}.dsx-trip.is-on{background:var(--om-primary-lighter)}.dsx-trip b{font-weight:600}.dsx-trip .dsx-prog .om-progress{flex:1;max-width:none}.dsx-trip.is-on .om-progress{background:#fff}',
    '.dsx-mapwrap{position:relative;flex:1;overflow:hidden}.dsx-map{position:absolute;top:0;left:0;max-width:none!important}',
    '.dsx-pin{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:600;background:#fff;color:var(--om-ink);border:2px solid var(--om-primary)}.dsx-pin.is-done{width:22px;height:22px;margin:-11px 0 0 -11px;background:var(--om-primary);color:#fff}.dsx-pin.is-done svg{width:12px;height:12px}.dsx-pin.is-next{background:var(--om-primary);color:#fff;box-shadow:0 0 0 6px rgba(84,104,250,.2)}.dsx-pin.is-hub{background:var(--om-ink);border-color:var(--om-ink);color:#fff}',
    '.dsx-van{position:absolute;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;background:#fff;color:var(--om-primary-dark);display:grid;place-items:center;box-shadow:var(--om-shadow-pop)}',
    '.dsx-drv{position:absolute;left:24px;bottom:24px;width:348px;background:#fff;border-radius:12px;box-shadow:var(--om-shadow-pop);padding:18px;display:grid;gap:10px}.dsx-drv>.dsx-row:first-child{margin-bottom:6px}.dsx-acts{margin-top:8px}.dsx-acts .om-btn{flex:1}',
    '.dsx-board{background:var(--om-canvas);padding:24px;display:grid;gap:16px;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:208px 242px minmax(0,1fr);grid-template-areas:"typ typ typ typ col col col col ico ico ico ico" "btn btn btn btn btn inp inp inp inp sel sel sel" "tab tab tab tab tab tab tab tab tag tag tag tag"}',
    '.dsx-cell{background:#fff;border:1px solid var(--om-divider);border-radius:12px;padding:16px 20px;min-width:0;display:flex;flex-direction:column}.dsx-cell header{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:14px}.dsx-cell header b{font-weight:600}.dsx-cell header span{font-size:12px;color:var(--om-ink-2)}',
    '.dsx-ramp{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.dsx-ramp>div{display:flex;flex-direction:column}.dsx-sw{flex:1;border-radius:8px}.dsx-swn{font-size:12px;line-height:18px;color:var(--om-ink-2);margin-top:8px}.dsx-swn b{display:block;font-weight:500;color:var(--om-ink)}',
    '.dsx-type{display:flex;flex-direction:column;gap:10px}.dsx-glyphs{flex:1;display:grid;grid-template-columns:repeat(5,1fr);place-items:center;color:var(--om-ink)}',
    '.dsx-btns{flex:1;display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;align-content:space-evenly;justify-items:start;align-items:center}',
    '.dsx-inputs{display:grid;gap:10px}.dsx-inputs .om-field{width:100%;display:grid;grid-template-columns:84px 1fr;align-items:center;gap:4px 8px}.dsx-inputs .om-assist{grid-column:2;font-size:12px}.dsx-in{display:flex;align-items:center}',
    '.dsx-sel{flex:1;display:grid;align-content:space-evenly}.dsx-tags{flex:1;display:grid;grid-template-columns:repeat(2,max-content);gap:0 40px;align-content:space-evenly}.dsx-tags .om-tag{height:26px;font-size:13px;border-radius:13px;padding:0 12px}'
  ].join('\n');
  document.head.appendChild(css);

  window.DS_SCREENS = { board: board, wms: wms, oms: oms, tms: tms };
})();
