/* Demand Forecast screens, drawn with the Omniful design system.
   One page, one screen per ?s= key. Buttons with data-go move between them. */
import ICONS from '../../omniful-ds/icons/icon-data.js';

const I = (n) => { const d = ICONS[n]; return `<svg class="i" viewBox="${d.viewBox}" fill="currentColor" aria-hidden="true">${d.body}</svg>`; };
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const TICK = '<svg viewBox="0 0 16 16" fill="none"><path d="m3 8.5 3.2 3L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);

/* ---------- data: every total on screen is worked out from here ---------- */
const SHOE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8.5v7.2c0 .7.6 1.3 1.3 1.3h15.4c.7 0 1.3-.6 1.3-1.3 0-1.7-1-2.7-2.6-3.1l-3.2-.8-3.7-4.3-2 1.2c-1.900 1-4.300.900-6.500-.2Z"/><path d="M3 14.300h17.800M11 9.800l1.300-.9M12.800 11.600l1.300-.9"/></svg>';
const SKUS = [
  { n: 'Air Zoom Pegasus', c: 'SKU-118803', sold: 1204, f: 1410, stock: 380, r: .08, p: 280 },
  { n: 'Revolution 6', c: 'SKU-902114', sold: 2150, f: 2530, stock: 640, r: .07, p: 165 },
  { n: 'Downshifter 12', c: 'SKU-640158', sold: 1460, f: 1610, stock: 450, r: .09, p: 150 },
  { n: 'Metcon 9', c: 'SKU-556210', sold: 860, f: 792, stock: 910, r: .14, p: 320 },
  { n: 'Court Vision Low', c: 'SKU-771345', sold: 980, f: 1120, stock: 1300, r: .12, p: 190 },
  { n: 'Air Max SC', c: 'SKU-330971', sold: 1120, f: 1165, stock: 1240, r: .13, p: 240 },
  { n: 'Pegasus Trail 4', c: 'SKU-448026', sold: 540, f: 690, stock: 720, r: .24, p: 310 },
  { n: 'Full Force Low', c: 'SKU-205587', sold: 760, f: 745, stock: 800, r: .10, p: 200 }
];
const SOLD = sum(SKUS, (s) => s.sold), FCST = sum(SKUS, (s) => s.f);
const ORDER = SKUS.filter((s) => s.stock < s.f).map((s) => ({ ...s, q: s.f - s.stock }));
const UNITS = sum(ORDER, (s) => s.q), COST = sum(ORDER, (s) => s.q * s.p);

const scaleTo = (a, t) => { const k = t / sum(a, (x) => x); return a.map((x) => x * k); };
const HIST = [
  ...scaleTo([58, 61, 57, 63, 66, 60, 64, 69, 72, 66, 63, 67, 70], SOLD * .93),
  ...scaleTo([66, 70, 68, 73, 71, 77, 84, 88, 79, 74, 76, 72, 78], SOLD)
];
const FC = scaleTo([76, 78, 77, 80, 82, 81, 84, 88, 93, 96, 94, 90, 88], FCST);
const BAND = FC.map((v, i) => v * (.045 + i * .0095));
const LO = FCST - sum(BAND, (x) => x), HI = FCST + sum(BAND, (x) => x);

const tag = (c, t) => `<span class="om-tag om-tag--${c}">${t}</span>`;
const STATUS = { ok: tag('green', 'Generated'), run: tag('blue', 'Processing'), bad: tag('red', 'Failed') };
const RUNS = [
  ['Q1 Replenishment, Footwear', 'Nike', 'ok', SKUS.length, 'Jan to Mar 2025', 'Moving average', '30 Dec 2024'],
  ['Ramadan Apparel Uplift', 'Adidas', 'ok', 120, 'Mar 2025', 'Seasonal', '29 Dec 2024'],
  ['Everyday Basics Restock', 'Uniqlo', 'run', 88, 'Jan to Mar 2025', 'Moving average', '29 Dec 2024'],
  ['Q4 Apparel, Outerwear', 'Nike', 'bad', 88, 'Jan to Mar 2025', 'Seasonal', '28 Dec 2024'],
  ['Smartphone Accessories', 'Samsung', 'ok', 150, 'Jan to Feb 2025', 'Weighted average', '27 Dec 2024'],
  ['Kids Footwear', 'Bata', 'ok', 72, 'Jan to Mar 2025', 'Moving average', '24 Dec 2024'],
  ['Coffee and Pods', 'Nespresso', 'ok', 95, 'Jan to Mar 2025', 'Weighted average', '22 Dec 2024'],
  ['Fitness Equipment', 'Decathlon', 'ok', 48, 'Jan to Feb 2025', 'Seasonal', '20 Dec 2024']
];

/* ---------- small parts ---------- */
const btn = (t, o = {}) => `<button class="om-btn ${o.k ? 'om-btn--' + o.k : ''} ${o.sm ? 'om-btn--compact' : ''}" ${o.go ? `data-go="${o.go}"` : ''}>${o.i ? I(o.i) : ''}${t}</button>`;
const dd = (t, ph) => `<div class="om-dd"><button class="om-dd__btn"><span class="${ph ? 'ph' : 'lbl'}">${t}</span>${I('DropdownClose')}</button></div>`;
const search = (t) => `<label class="om-search">${I('Search')}<input placeholder="${t}" aria-label="${t}"></label>`;
const banner = (k, t) => `<div class="om-banner om-banner--${k}"><span class="om-banner__ic">${I(k === 'info' ? 'InfoIcon' : 'WarningLine')}</span><div>${t}</div></div>`;
const back = (go) => `<button class="om-iconbtn" aria-label="Back" data-go="${go}">${I('Previous')}</button>`;
const sku = (s) => `<div class="sku"><span class="thumb">${SHOE}</span><div class="name"><b>${s.n}</b><small>${s.c}</small></div></div>`;
const radio = (t, d, on, extra = '', cls = '') => `<button class="om-radiocard ${on ? 'is-selected' : ''} ${cls}" data-pick><span class="om-radiocard__tx"><b>${t}${extra}</b><span>${d}</span></span><span class="om-radiocard__tick">${TICK}</span></button>`;

// direction and size in one mark: the arrow points the way, the dot grows with the change
function signal(p) {
  const r = 7 + Math.min(Math.abs(p), 25) / 25 * 6, up = p >= 0;
  return `<span class="sig"><i><svg width="${2 * r}" height="${2 * r}" viewBox="-13 -13 26 26"><circle r="13" fill="${up ? 'var(--om-primary)' : 'var(--om-ink-2)'}"/><path d="${up ? 'M0 6V-6M-5 -1 0 -6 5 -1' : 'M0 -6V6M-5 1 0 6 5 1'}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>${up ? '+' : '−'}${Math.abs(p)}%</span>`;
}
const change = (s) => Math.round((s.f / s.sold - 1) * 100);

/* ---------- the forecast chart ---------- */
const CW = 700, CH = 270, X0 = 44, X1 = 690, Y0 = 14, Y1 = 236, MAX = 1000;
const N = HIST.length + FC.length;
const px = (i) => X0 + (X1 - X0) * i / (N - 1), py = (v) => Y1 - (Y1 - Y0) * v / MAX;
const line = (a, off) => a.map((v, i) => `${i ? 'L' : 'M'}${px(i + off).toFixed(1)} ${py(v).toFixed(1)}`).join('');
function chart() {
  const h = HIST.length, last = HIST[h - 1];
  const top = [last, ...FC.map((v, i) => v + BAND[i])], low = [last, ...FC.map((v, i) => v - BAND[i])];
  const area = line(top, h - 1) + low.map((v, i) => [i, v]).reverse().map(([i, v]) => `L${px(i + h - 1).toFixed(1)} ${py(v).toFixed(1)}`).join('') + 'Z';
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  return `<div class="chart" data-chart><svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Weekly demand, six months of sales and a three month forecast with its likely range">
    ${[0, 250, 500, 750, 1000].map((v) => `<path d="M${X0} ${py(v)}H${X1}" stroke="var(--om-divider)"/><text x="${X0 - 10}" y="${py(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
    ${months.map((m, i) => `<text x="${px(i * 4.333 + 1.7)}" y="${CH - 10}" text-anchor="middle">${m}</text>`).join('')}
    <path d="${area}" fill="var(--om-primary-light)" opacity=".75"/>
    <path d="M${px(h - 1)} ${Y0}V${Y1}" stroke="var(--om-input-grey)" stroke-dasharray="3 4"/>
    <text x="${px(h - 1) - 8}" y="${Y0 + 8}" text-anchor="end">Today</text>
    <path d="${line(HIST, 0)}" fill="none" stroke="var(--om-ink-2)" stroke-width="2" stroke-linejoin="round"/>
    <path d="${line([last, ...FC], h - 1)}" fill="none" stroke="var(--om-primary)" stroke-width="2.5" stroke-linejoin="round"/>
    <g data-cur></g></svg><div class="tipbox"></div></div>`;
}
function wireChart(el) {
  const svg = el.querySelector('svg'), cur = el.querySelector('[data-cur]'), tip = el.querySelector('.tipbox'), h = HIST.length;
  function show(i) {
    const f = i >= h, v = f ? FC[i - h] : HIST[i], b = f ? BAND[i - h] : 0, x = px(i), y = py(v);
    cur.innerHTML = `<circle cx="${x}" cy="${y}" r="5" fill="${f ? 'var(--om-primary)' : 'var(--om-ink-2)'}" stroke="#fff" stroke-width="2"/>`;
    const d = new Date(Date.UTC(2024, 6, 1 + i * 7));
    const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    tip.innerHTML = `<span class="mute">Week of ${day}</span><b>${fmt(v)} units</b>${f ? `<span class="mute">Likely ${fmt(v - b)} to ${fmt(v + b)}</span>` : ''}`;
    tip.style.left = Math.min(Math.max(x / CW * 100, 14), 86) + '%';
    tip.style.top = (py(v + b) - 10) / CH * 100 + '%';
    if (py(v + b) < 80) tip.style.top = (py(v - b) + 84) / CH * 100 + '%';
  }
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width * CW - X0) / (X1 - X0) * (N - 1));
    show(Math.max(0, Math.min(N - 1, i)));
  });
  svg.addEventListener('pointerleave', () => show(h + 5));
  show(h + 5);
}

/* ---------- screens ---------- */
function list(empty) {
  const k = empty ? [0, 0, 0, 0] : [24, 18, 4, 2];
  const body = empty
    ? `<div class="om-card"><div class="om-empty"><span class="om-empty__ic">${I('TRENDUP')}</span><b>No forecasts yet</b><p>Pick a seller and some SKUs, and see what the next few months could look like.</p>${btn('Create forecast', { i: 'Add', go: 'basic' })}</div></div>`
    : `<div class="om-card"><div class="bar">${search('Search forecasts')}${dd('All sellers')}${dd('All methods')}<button class="om-iconbtn push" aria-label="Refresh">${I('Refresh')}</button></div>
      <div class="om-tablewrap"><table class="om-table"><thead><tr><th>Forecast</th><th>Status</th><th class="num">SKUs</th><th>Period</th><th>Method</th><th>Created</th></tr></thead><tbody>
      ${RUNS.map((r) => `<tr data-go="${r[2] === 'bad' ? 'failed' : r[2] === 'run' ? 'progress' : 'detail'}"><td class="name"><b><a>${r[0]}</a></b><small>${r[1]}</small></td><td>${STATUS[r[2]]}</td><td class="num nums">${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td>${r[6]}</td></tr>`).join('')}
      </tbody></table></div></div>`;
  return `<div class="head"><h1>Forecasts</h1><span class="push"></span>${empty ? '' : btn('Create forecast', { i: 'Add', go: 'basic' })}</div>
    <div class="stack"><div class="om-card kpis">${['All forecasts', 'Generated', 'Processing', 'Failed'].map((t, i) => `<div><span>${t}</span><b>${k[i]}</b></div>`).join('')}</div>${body}</div>`;
}

const STEPS = [['basic', 'Basic details'], ['sku', 'Select SKUs'], ['period', 'Time period'], ['method', 'Forecast method']];
function create(at, inner) {
  const prev = at ? STEPS[at - 1][0] : 'list', next = at < 3 ? STEPS[at + 1][0] : 'progress';
  return `<div class="head">${back('list')}<h1>Create forecast</h1></div>
    <div class="stack"><div class="om-card steps"><div class="om-stepper">${STEPS.map((s, i) => (i ? `<span class="om-step__bar ${i <= at ? 'is-fill' : ''}"></span>` : '') +
      `<span class="om-step ${i === at ? 'is-on' : i < at ? 'is-done' : ''}"><span class="c">${i < at ? TICK : i + 1}</span>${s[1]}</span>`).join('')}</div></div>
    <div class="om-card"><div class="form">${inner}</div><div class="foot">${btn(at ? 'Previous' : 'Cancel', { k: 'line', go: prev })}${btn(at < 3 ? 'Next' : 'Generate forecast', { go: next })}</div></div></div>`;
}
const field = (l, c, help = '', cls = '') => `<div class="om-field ${cls}"><label>${l}</label>${c}${help ? `<span class="om-assist">${help}</span>` : ''}</div>`;
const req = ' <span class="req">*</span>';

const basic = () => create(0, `<h2>Basic details</h2><p>Name the forecast and choose who and where it is for.</p><div class="two">
  ${field('Forecast name' + req, '<input class="om-input" value="Q1 Replenishment, Footwear">')}${field('Seller' + req, dd('Nike'))}
  ${field('Sales history' + req, dd('Last 6 months'), 'Past sales the forecast learns from.')}${field('Hub' + req, dd('Riyadh hub'))}
  ${field('Description <span class="opt">(optional)</span>', '<textarea class="om-textarea" placeholder="What is this forecast for?"></textarea>', '', 'full')}</div>`);

const WAYS = ['Sales velocity', 'Stock level', 'Category', 'Manual selection', 'Bulk upload'];
const ways = (on) => `<div class="chips">${WAYS.map((w, i) => `<button class="om-chip ${i === on ? 'is-selected' : ''}" data-chip>${w}</button>`).join('')}</div>`;
const skuStep = () => create(1, `<h2>Select SKUs</h2><p>Choose how SKUs enter this forecast. Matching ones are picked for you.</p>${ways(0)}
  <div class="opts c2" style="margin-bottom:20px">${radio('Fast moving', SKUS.length + ' SKUs that sell every week', true)}${radio('Slow moving', '6 SKUs at risk of overstock', false)}</div>
  <div class="row" style="margin-bottom:12px"><b class="lab" style="margin:0">${SKUS.length} SKUs selected</b><button class="om-btn om-btn--plain om-btn--compact push">View all</button></div>
  <div class="tiles">${SKUS.slice(0, 6).map((s) => `<div class="tile"><span class="thumb">${SHOE}</span><b>${s.n}</b><small>${s.c}</small></div>`).join('')}</div>`);
const skuEmpty = () => create(1, `<h2>Select SKUs</h2><p>Choose how SKUs enter this forecast. Matching ones are picked for you.</p>${ways(1)}
  <div class="om-empty" style="padding:28px 24px"><span class="om-empty__ic">${I('Search')}</span><b>No SKUs match stock level</b><p>None of Nike’s SKUs at Riyadh hub are below their stock limit. Try another way to select, or check the catalog.</p>${btn('Use sales velocity', { k: 'secondary', go: 'sku' })}</div>`);
const period = () => create(2, `<h2>Time period</h2><p>Set how much history to learn from and how far ahead to look.</p>
  <span class="lab">Sales history</span><div class="chips" style="margin-bottom:14px">${['Last 3 months', 'Last 6 months', 'Last 12 months', 'Custom'].map((t, i) => `<button class="om-chip ${i === 1 ? 'is-selected' : ''}" data-chip>${t}</button>`).join('')}</div>
  ${banner('warning', '<b>1 of ' + SKUS.length + ' SKUs</b> has less than 6 months of sales. We will use what it has, and its range will be wider.')}
  <span class="lab" style="margin-top:22px">Look ahead</span><div class="opts c3">${radio('1 month', 'Most certain', false)}${radio('3 months', 'Best for replenishment', true)}${radio('6 months', 'Least certain', false)}</div>`);
const method = () => create(3, `<h2>Forecast method</h2><p>Pick how the forecast is worked out. We flag any that need more history.</p><div class="opts">
  ${radio('Moving average', 'Averages recent sales. The safest choice for steady demand.', true, tag('blue', 'Recommended'))}
  ${radio('Exponential smoothing', 'Gives recent sales more weight, so it reacts faster to a trend.', false)}
  ${radio('Seasonal', 'Follows yearly peaks and dips. Needs 12 months of history, you have 6.', false)}
  ${radio('Weighted average', 'You decide which months count more.', false)}</div>`);
const progress = () => method() + `<div class="scrim"><div class="om-modal"><div class="om-modal__body"><h2 style="color:var(--om-ink)">Generating your forecast</h2><p style="margin:6px 0 20px">This usually takes about a minute. You can keep working, we will tell you when it is ready.</p>
  <div class="om-progress" style="max-width:none"><i style="width:62.5%"></i></div><div class="row small" style="margin-top:8px"><span>5 of ${SKUS.length} SKUs done</span></div></div>
  <div class="om-modal__foot">${btn('Run in background', { k: 'line', go: 'done' })}</div></div></div>`;

function detail() {
  const maxR = .3;
  return `<div class="head">${back('list')}<div><div class="row"><h1>Q1 Replenishment, Footwear</h1>${STATUS.ok}</div><p>Nike · Riyadh hub · ${SKUS.length} SKUs · Moving average on 6 months of sales</p></div><span class="push"></span>${btn('Export', { k: 'line', i: 'Download' })}</div>
  <div class="stack"><div class="om-card answer"><div class="pad"><div class="row" style="margin-bottom:12px"><h2>Weekly demand</h2><div class="legend push"><span><i></i>Sold</span><span><i class="f"></i>Forecast</span><span><i class="b"></i>Likely range</span></div></div>${chart()}</div>
    <aside><span class="small mute">Demand, Jan to Mar 2025</span><div class="big">${fmt(FCST)}</div><span class="small mute">Likely ${fmt(LO)} to ${fmt(HI)} units</span>
      <div style="margin-top:12px">${signal(Math.round((FCST / SOLD - 1) * 100))} <span class="small mute">vs last 3 months</span></div><hr>
      <b style="font-weight:600">${ORDER.length} SKUs will run short</b><p class="small mute" style="margin:4px 0 16px">Order ${fmt(UNITS)} units to cover them. The other ${SKUS.length - ORDER.length} have enough stock.</p>
      <div style="margin-top:auto">${btn('Review order', { go: 'order', k: 'full' })}</div></aside></div>
  <div class="om-card"><div class="bar"><h2>By SKU</h2></div><div class="om-tablewrap"><table class="om-table"><thead><tr><th>SKU</th><th class="num">Sold</th><th class="num">Forecast</th><th>Change</th><th>Likely range</th><th class="num">In stock</th><th>Stock</th></tr></thead><tbody>
  ${SKUS.map((s) => `<tr><td>${sku(s)}</td><td class="num nums">${fmt(s.sold)}</td><td class="num nums">${fmt(s.f)}</td><td>${signal(change(s))}</td>
    <td title="${fmt(s.f * (1 - s.r))} to ${fmt(s.f * (1 + s.r))}"><span class="range"><i style="left:${50 - s.r / maxR * 50}%;right:${50 - s.r / maxR * 50}%"></i><u style="left:calc(50% - 1px)"></u></span></td>
    <td class="num nums">${fmt(s.stock)}</td><td>${s.stock < s.f ? tag('orange', 'Runs short') : tag('green', 'Covered')}</td></tr>`).join('')}</tbody></table></div></div></div>`;
}

const order = () => `<div class="head">${back('detail')}<div><div class="row"><h1>Review purchase order</h1>${tag('blue', 'Draft')}</div><p>Filled in from Q1 Replenishment, Footwear</p></div></div>
  <div class="stack">${banner('info', 'Quantities are the forecast minus what is in stock. <b>Check them, then create the order.</b>')}
  <div class="om-card"><div class="pad"><dl class="dl">${[['Supplier', 'Nike'], ['Deliver to', 'Riyadh hub'], ['Needed by', '15 Jan 2025'], ['Covers', 'Jan to Mar 2025']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <div class="om-tablewrap"><table class="om-table"><thead><tr><th>SKU</th><th class="num">Forecast</th><th class="num">In stock</th><th class="num">Order</th><th class="num">Unit cost</th><th class="num">Total</th></tr></thead><tbody>
  ${ORDER.map((s) => `<tr><td>${sku(s)}</td><td class="num nums">${fmt(s.f)}</td><td class="num nums">− ${fmt(s.stock)}</td><td class="num nums"><b style="font-weight:600">${fmt(s.q)}</b></td><td class="num nums">SAR ${s.p}</td><td class="num nums">SAR ${fmt(s.q * s.p)}</td></tr>`).join('')}</tbody></table></div>
  <div class="total"><div><span class="small mute">${ORDER.length} SKUs, ${fmt(UNITS)} units</span><br><b>SAR ${fmt(COST)}</b></div><span class="push"></span>${btn('Edit', { k: 'line', i: 'Edit' })}${btn('Create purchase order', { go: 'recs' })}</div></div></div>`;

function rec(t, tg, units, cost, from, acts) {
  return `<div class="om-card rec"><header class="row"><h2>${t}</h2><span class="push">${tg}</span></header>
    ${[['Units', fmt(units)], ['Total', 'SAR ' + fmt(cost)], ['Supplier', from], ['Deliver to', 'Riyadh hub']].map(([a, b]) => `<div class="line"><span>${a}</span><b style="font-weight:500">${b}</b></div>`).join('')}<div class="acts">${acts}</div></div>`;
}
const recs = () => {
  const act = btn('Review order', { sm: 1, go: 'order' }), view = btn('View order', { sm: 1, k: 'line' });
  const wait = tag('orange', 'To review'), done = tag('green', 'Order created');
  return `<div class="head">${back('detail')}<h1>Recommended orders</h1></div><div class="om-tabs" style="margin-bottom:16px"><button class="is-on">Purchase orders<span class="n">4</span></button><button>Stock transfers<span class="n">2</span></button></div>
  <div class="recs">${rec('Q1 Replenishment, Footwear', wait, UNITS, COST, 'Nike', act)}${rec('Smartphone Accessories', wait, 860, 38700, 'Samsung', act)}${rec('Kids Footwear', done, 540, 48600, 'Bata', view)}${rec('Coffee and Pods', done, 2100, 63000, 'Nespresso', view)}</div>`;
};

const CATS = [['Footwear, Running', 142, 'f'], ['Apparel, Outerwear', 88, 's'], ['Accessories, Bags', 203, 'm'], ['Footwear, Basketball', 96, 'f'], ['Apparel, Base layers', 54, 's'], ['Accessories, Caps', 61, 'm'], ['Footwear, Lifestyle', 174, 'f'], ['Apparel, Fleece', 47, 's']];
const VEL = { f: tag('green', 'Fast'), s: tag('orange', 'Slow'), m: tag('blue', 'Mixed') };
const cats = () => `<div class="head"><h1>Categories</h1><span class="push"></span>${btn('Create category', { i: 'Add', go: 'newcat' })}</div>
  <div class="om-card"><div class="bar">${search('Search categories')}${dd('All velocities')}</div><div class="om-tablewrap"><table class="om-table"><thead><tr><th>Category</th><th class="num">SKUs</th><th>Sales velocity</th><th>Seller</th><th></th></tr></thead><tbody>
  ${CATS.map((c) => `<tr><td><a>${c[0]}</a></td><td class="num nums">${c[1]}</td><td>${VEL[c[2]]}</td><td>Nike</td><td class="num"><button class="om-iconbtn om-iconbtn--sm" aria-label="Edit ${c[0]}">${I('Edit')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
const newcat = () => cats() + `<div class="scrim"><div class="sheet"><header><h2>Create category</h2><button class="om-iconbtn om-iconbtn--sm push" aria-label="Close" data-go="cats">${I('Close')}</button></header>
  <div class="in stack">${field('Category name' + req, '<input class="om-input" value="Footwear, Trail running">')}${field('Seller' + req, dd('Nike'))}
  ${field('SKUs' + req, search('Search by name or code').replace('om-search"', 'om-search" style="width:100%;height:40px"'), '3 SKUs added')}
  <div class="chips" style="margin:12px 0 0">${['Pegasus Trail 4', 'Air Zoom Pegasus', 'Downshifter 12'].map((t) => `<span class="om-chip is-selected">${t}<span class="x">${I('Close')}</span></span>`).join('')}</div>
  ${field('Description <span class="opt">(optional)</span>', '<textarea class="om-textarea" placeholder="What groups these SKUs?"></textarea>')}</div>
  <div class="foot">${btn('Cancel', { k: 'line', go: 'cats' })}${btn('Create category', { go: 'cats' })}</div></div></div>`;

const failed = () => `<div class="head">${back('list')}<div><div class="row"><h1>Q4 Apparel, Outerwear</h1>${STATUS.bad}</div><p>Nike · Riyadh hub · 88 SKUs · Seasonal</p></div></div>
  <div class="stack">${banner('error', '<b>Not enough sales history for the Seasonal method</b><br>72 of 88 SKUs have less than 12 months of sales. Moving average works with what you have.')}
  <div class="row">${btn('Retry with moving average', { go: 'progress' })}${btn('Edit forecast', { k: 'line', go: 'method' })}</div>
  <div class="om-card"><div class="bar"><h2>What happened</h2></div>${[['Seller and hub checked', 'Nike, Riyadh hub', 1], ['SKUs found', '88 of 88', 1], ['Sales history checked', '16 of 88 have 12 months', 0], ['Forecast generated', 'Did not run', 0]].map(([a, b, ok]) => `<div class="check">${ok ? tag('green', 'Passed') : tag('red', 'Failed')}<span>${a}</span><span class="push mute">${b}</span></div>`).join('')}</div></div>`;
const toast = (k, t, a, go) => `<div class="om-toast om-toast--${k}">${I(k === 'success' ? 'Tick' : 'WarningLine')}<div>${t}</div><a data-go="${go}">${a}</a></div>`;

const SCREENS = {
  list: () => list(), empty: () => list(true), basic, sku: skuStep, 'sku-empty': skuEmpty, period, method, progress,
  done: () => list() + toast('success', 'Q1 Replenishment, Footwear is ready', 'View', 'detail'),
  fail: () => list() + toast('error', 'Q4 Apparel, Outerwear failed: not enough history', 'Fix it', 'failed'),
  detail, order, recs, cats, newcat, failed
};

/* ---------- shell ---------- */
const RAIL = [['Home', 'Home'], ['LiveOrder', 'Orders'], ['Inventory', 'Inventory'], ['Purchase', 'Purchase'], ['Catalog', 'Catalog'], ['Hubs', 'Hubs'], ['Analytics', 'Analysis'], ['Reports', 'Reports'], ['Settings', 'Settings']];
function shell(key) {
  const inCats = key === 'cats' || key === 'newcat';
  const parts = SCREENS[key]();
  const cut = parts.search(/<div class="(scrim|om-toast)/), page = cut < 0 ? parts : parts.slice(0, cut), over = cut < 0 ? '' : parts.slice(cut);
  return `<header class="top"><div class="brand"><i>O</i>omniful</div><span class="push"></span><span class="hide-s">${dd('Riyadh hub')}</span><button class="om-iconbtn hide-s" aria-label="Help">${I('Help')}</button><button class="om-iconbtn" aria-label="Notifications">${I('Notification')}</button><span class="om-avatar om-avatar--32">AB</span></header>
  <nav class="om-appnav__rail rail">${RAIL.map((r) => `<button class="om-appnav__railitem ${r[1] === 'Inventory' ? 'is-on' : ''}"><span class="ic">${I(r[0])}</span>${r[1]}</button>`).join('')}</nav>
  <aside class="panel"><div class="om-appnav__title">Inventory</div><button class="om-appnav__row"><span class="ic">${I('Overview')}</span>Overview</button><button class="om-appnav__row"><span class="ic">${I('StockTransfer')}</span>Operations</button>
  <button class="om-appnav__row is-expanded"><span class="ic">${I('TRENDUP')}</span>Demand forecast</button><div class="om-appnav__sub"><a data-go="list" class="${inCats ? '' : 'is-on'}">Forecasts</a><a data-go="cats" class="${inCats ? 'is-on' : ''}">Categories</a></div></aside>
  <main>${page}</main>${over}`;
}
const app = document.getElementById('app');
const current = () => { const k = new URLSearchParams(location.search).get('s'); return SCREENS[k] ? k : 'list'; };
function render() { app.innerHTML = shell(current()); app.querySelectorAll('[data-chart]').forEach(wireChart); }
app.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]'), pick = e.target.closest('[data-pick], [data-chip]');
  if (go) { history.pushState(null, '', '?s=' + go.getAttribute('data-go')); render(); return; }
  if (pick) {
    const on = 'is-selected';
    pick.parentNode.querySelectorAll('.' + on).forEach((x) => x.classList.remove(on));
    pick.classList.add(on);
  }
});
window.addEventListener('popstate', render);
render();
