/* ============================================================
   PROJECT SCREENS, Demand Forecasting (Omniful)
   Screens for the shared case layout (study.js). Each frame is the
   original coded screen from demand-live/, and opens on click.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'demand-forecasting') return;

  var BASE = 'demand-live/', W = 1512, H = 945;
  // [file, title, one line]
  var GROUPS = [
    { title: 'Plan and order', shots: [
      ['75-po-recommendations.html', 'PO Recommendations', 'From forecast to purchase order'],
      ['10-forecasts.html', 'Forecasts workspace', 'The planner\u2019s home for demand forecasts']] },
    { title: 'Create a forecast in four steps', shots: [
      ['30-basic-details.html', 'Step 1 \u00b7 Basic Details', 'Name it and set the demand context'],
      ['20-select-sku.html', 'Step 2 \u00b7 Select SKU', 'Choose which SKUs to forecast'],
      ['40-time-selection.html', 'Step 3 \u00b7 Time Period', 'History in, horizon out'],
      ['50-forecast-method.html', 'Step 4 \u00b7 Forecast Method', 'Pick the statistical model'],
      ['60-forecast-loader.html', 'Generating', 'The in-progress state'],
      ['65-toast-success.html', 'Success toast', 'The run finished while you worked']] },
    { title: 'Group SKUs', shots: [
      ['80-categories.html', 'Categories', 'SKU groupings that power forecasts'],
      ['85-create-category.html', 'Create Category', 'A new grouping, without leaving the list']] },
    { title: 'Empty and failed states', shots: [
      ['90-empty-state.html', 'Empty state', 'Before the first forecast exists'],
      ['28-select-sku-empty.html', 'SKU empty state', 'When the method matches nothing'],
      ['66-toast-fail.html', 'Failure toast', 'Bad news, delivered usefully'],
      ['91-failed-state.html', 'Failure diagnosis', 'When a run can\u2019t converge']] }
  ];
  var COUNT = GROUPS.reduce(function (n, g) { return n + g.shots.length; }, 1); // plus the annotated forecast

  function frame(S, file, title) {
    return S.browser({ src: BASE + file, title: title, url: 'app.omniful.com/demand-forecast', w: W, h: H });
  }
  function linked(S, s) {
    return '<a class="df-open" href="' + BASE + s[0] + '" target="_blank" rel="noopener" aria-label="Open ' + s[1] + ' full size">' + frame(S, s[0], s[1]) + '</a>';
  }
  function shot(S, s) { return '<div>' + S.figure(linked(S, s), s[1], s[2]) + '</div>'; }
  function forecast(S) {
    return S.annotate({
      title: 'Reading a forecast',
      frame: linked(S, ['70-forecast-detail.html', 'Forecast Detail']),
      notes: [
        { x: 60, y: 45, t: 'Straight to the order', s: 'The forecast leads to a purchase order, so nothing is re-typed.' },
        { x: 97, y: 45, t: 'Or move stock you have', s: 'Surplus at another location can meet the demand.' },
        { x: 95, y: 74, t: 'Which way, and how much', s: 'Each SKU shows its trend beside the forecast.' }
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
    hero: function (P, S) { return S.stage(frame(S, '10-forecasts.html', 'Forecasts workspace')); },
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
    '.df-grid > div{min-width:0}.df-grid figure{margin:0}' +
    '.df-open{display:block;width:100%;cursor:zoom-in}' +
    '@media (max-width:760px){.df-grid{grid-template-columns:1fr}}';
  document.head.appendChild(st);
})();
