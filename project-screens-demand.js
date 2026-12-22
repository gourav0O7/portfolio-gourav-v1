/* ============================================================
   PROJECT SCREENS, Demand Forecasting (Omniful)
   Screens for the shared case layout (study.js). Each frame is the
   coded screen from demand-live/v2/ (Omniful DS), and opens on click.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'demand-forecasting') return;

  var BASE = 'demand-live/v2/?s=';
  // [screen key, title, one line, height when shown full width]
  var GROUPS = [
    { title: 'Turn it into an order', shots: [
      ['order', 'Review order', 'Quantities come from the forecast. The planner checks, then confirms.', 720],
      ['recs', 'Recommended orders', 'What still needs a look, and what is already ordered.'],
      ['list', 'Forecasts', 'Every run, with its status in plain sight.']] },
    { title: 'Create a forecast in four steps', shots: [
      ['basic', 'Step 1 · Basic details', 'Name it, pick the seller and the hub.'],
      ['sku', 'Step 2 · Select SKUs', 'Matching SKUs are picked for you.'],
      ['period', 'Step 3 · Time period', 'Thin sales history is flagged before you commit.'],
      ['method', 'Step 4 · Forecast method', 'Each method says when it fits.'],
      ['progress', 'Generating', 'Send it to the background and keep working.'],
      ['done', 'Ready', 'A toast says when the run has finished.']] },
    { title: 'Group SKUs', shots: [
      ['cats', 'Categories', 'SKUs grouped by how fast they sell.'],
      ['newcat', 'Create category', 'A side sheet, so the list stays in view.']] },
    { title: 'When things go wrong', shots: [
      ['empty', 'No forecasts yet', 'One clear way to start.'],
      ['sku-empty', 'No matching SKUs', 'Says why, and offers another way.'],
      ['fail', 'Run failed', 'The reason and the fix, in the toast.'],
      ['failed', 'What happened', 'Which check failed, and a safer method to retry with.']] }
  ];
  var COUNT = GROUPS.reduce(function (n, g) { return n + g.shots.length; }, 1); // plus the annotated forecast

  // Full-width frames are drawn at 1280; paired frames at 1040, so their text stays readable.
  function frame(S, key, title, wideH) {
    return S.browser({ src: BASE + key, title: title, url: 'app.omniful.com/demand-forecast', w: wideH ? 1280 : 1040, h: wideH || 720 });
  }
  function linked(S, s) {
    return '<a class="df-open" href="' + BASE + s[0] + '" target="_blank" rel="noopener" aria-label="Open ' + s[1] + ' full size">' + frame(S, s[0], s[1], s[3]) + '</a>';
  }
  function shot(S, s) {
    return '<div' + (s[3] ? ' class="df-wide"' : '') + '>' + S.figure(linked(S, s), s[1], s[2]) + '</div>';
  }
  function forecast(S) {
    return S.annotate({
      title: 'Reading a forecast',
      frame: linked(S, ['detail', 'Forecast', '', 1013]),
      notes: [
        { x: 76.3, y: 27, t: 'A band, not a range of numbers', s: 'How sure the forecast is, shown on the chart. Exact numbers show on hover.' },
        { x: 96.5, y: 20.5, t: 'The answer first', s: 'Which way demand is going and how big, before the planner scrolls.' },
        { x: 96.5, y: 41.5, t: 'Straight to the order', s: 'The order is filled in from this forecast, so nothing is re-typed.' },
        { x: 65.5, y: 55, t: 'Direction and size in one mark', s: 'The arrow shows which way, the dot grows with the change.' }
      ]
    });
  }

  window.STUDY_PAGE = {
    story: ['role', 'findings', 'tested', 'outcomes'],
    visuals: {
      challenge: function (P, S) {
        return S.compare({
          title: 'From forecast to order',
          before: { rows: [
            { label: 'Read', steps: ['Export', 'Decode the numbers'] },
            { label: 'Order', steps: ['Open the form', 'Re-type the numbers', 'Submit'] }
          ], total: 'Eleven steps', note: 'to create an order' },
          after: { rows: [
            { label: 'Read', steps: ['See the trend and range'] },
            { label: 'Order', steps: ['Order filled in', 'Check', 'Submit'], key: true }
          ], total: 'No re-typing', note: 'the forecast is the form' }
        });
      },
      approach: function (P, S) {
        return S.options({ title: P.ideation.lead, items: P.ideation.alts.map(function (a, i) {
          return { h: a.h, chosen: i === 2, b: a.b.replace(/ Rejected\.$/, '').replace(/^Chosen, t/, 'T') };
        }) });
      }
    },
    tag: COUNT + ' screens. Click any one to open it and use it.',
    hero: function (P, S) { return S.stage(frame(S, 'detail', 'Forecast', 800)); },
    screens: function (P, S) {
      return '<div class="df-group">' + forecast(S) + '</div>' + GROUPS.map(function (g) {
        return '<div class="df-group"><h3 class="df-group__h">' + g.title + '</h3>' + S.stage('<div class="df-grid">' +
          g.shots.map(function (s) { return shot(S, s); }).join('') + '</div>') + '</div>';
      }).join('');
    }
  };

  var st = document.createElement('style');
  st.textContent =
    '.df-group + .df-group{margin-top:40px}' +
    '.df-group__h{font:600 18px/1.3 Inter,system-ui,sans-serif;margin:0 0 14px}' +
    '.df-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 20px}' +
    '.df-grid > div{min-width:0}.df-grid figure{margin:0}.df-wide{grid-column:1/-1}' +
    '.df-open{display:block;width:100%;cursor:zoom-in}' +
    '@media (max-width:760px){.df-grid{grid-template-columns:1fr}}';
  document.head.appendChild(st);
})();
