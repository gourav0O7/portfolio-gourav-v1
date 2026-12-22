/* ============================================================
   PROJECT SCREENS, Demand Forecasting (Omniful)
   Screens for the shared case layout (study.js). Each frame is the
   real coded screen from demand-live/, and opens full size on click.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'demand-forecasting') return;

  var LIVE = [
    { file: '10-forecasts.html', module: 'Forecasts workspace', group: 'flow',
      label: 'The planner\u2019s home for demand forecasts',
      desc: 'Every planner lands here \u2014 Key Metrics up top, seller / period / method filters, and a status table where each run reads Generated, Processing or Failed with an inline Retry.' },
    { file: '30-basic-details.html', module: 'Basic Details', group: 'flow', step: 'Step 1',
      label: 'Name it and set the demand context',
      desc: 'Name the forecast, pick the seller, choose how much sales history to train on, and set the hub. Required fields validate inline.' },
    { file: '20-select-sku.html', module: 'Select SKU', group: 'flow', step: 'Step 2',
      label: 'Choose which SKUs to forecast',
      desc: 'Pick how SKUs enter the forecast \u2014 here By Sales Velocity \u2014 and the system pre-groups them into Slow- and Fast-Moving sets, showing what matched and what was excluded.' },
    { file: '40-time-selection.html', module: 'Time Period', group: 'flow', step: 'Step 3',
      label: 'History in, horizon out',
      desc: 'Sets how much past data trains the model and how far ahead it projects. Amber notes surface data-sufficiency risks before the planner commits.' },
    { file: '50-forecast-method.html', module: 'Forecast Method', group: 'flow', step: 'Step 4',
      label: 'Pick the statistical model',
      desc: 'Choose the model \u2014 Moving Average, Exponential Smoothing, Seasonal or Weighted. Each explains its fit and flags where it needs more history than the SKUs have.' },
    { file: '60-forecast-loader.html', module: 'Generating', group: 'flow',
      label: 'The in-progress state',
      desc: 'After Generate, a progress modal shows SKUs being processed with a \u201Crun in background\u201D escape hatch, so a long compute never traps the planner.' },
    { file: '65-toast-success.html', module: 'Success toast', group: 'flow',
      label: 'The run finished while you worked',
      desc: 'Generation completes in the background and announces itself with a toast on the listing \u2014 the planner never has to sit and watch a spinner.' },
    { file: '70-forecast-detail.html', module: 'Forecast Detail', group: 'flow',
      label: 'Read demand, then act on it',
      desc: 'The generated result: run summary, a per-SKU table with trend direction and a confidence bar, and Recommended Actions that lead to a Purchase Order or Stock Transfer.' },
    { file: '75-po-recommendations.html', module: 'PO Recommendations', group: 'flow',
      label: 'From forecast to purchase order',
      desc: 'The recommendation workspace: pending actions on the left, completed on the right. Each card carries the SKU count, sub-total and fulfilment route, with Review and Create PO one tap away.' },
    { file: '80-categories.html', module: 'Categories', group: 'flow',
      label: 'SKU groupings that power forecasts',
      desc: 'SKUs grouped by sales velocity \u2014 fast, slow or mixed \u2014 that forecasts can target. Searchable, filterable, and the entry point for a new category.' },
    { file: '85-create-category.html', module: 'Create Category', group: 'flow',
      label: 'A new grouping, without leaving the list',
      desc: 'Category creation lives in a side sheet: name it, pick the seller, add SKUs as removable chips, and save \u2014 the listing stays in view behind it.' },
    { file: '90-empty-state.html', module: 'Empty state', group: 'edge',
      label: 'Before the first forecast exists',
      desc: 'Zeroed metrics and a single clear call to action \u2014 a brand-new workspace guides the planner to create, instead of showing an empty table.' },
    { file: '28-select-sku-empty.html', module: 'SKU empty state', group: 'edge',
      label: 'When the method matches nothing',
      desc: 'If no SKUs match the chosen method for this seller, the step says so plainly and points to the way out \u2014 try another method or check the catalogue.' },
    { file: '66-toast-fail.html', module: 'Failure toast', group: 'edge',
      label: 'Bad news, delivered usefully',
      desc: 'A failed run announces itself the same way a successful one does \u2014 with the reason and the recovery (retry, or switch method) in the toast itself.' },
    { file: '91-failed-state.html', module: 'Failure diagnosis', group: 'edge',
      label: 'When a run can\u2019t converge',
      desc: 'A failed forecast explains itself: a plain-language reason, a step-by-step diagnostic of what passed and what didn\u2019t, and one-tap recovery with a safer method.' }
  ];
  var BASE = 'demand-live/', W = 1512, H = 945;
  var BY = {};
  LIVE.forEach(function (s) { BY[s.file.slice(0, 2)] = s; });

  var GROUPS = [
    { title: 'The workspace', ids: ['10', '90'] },
    { title: 'Create a forecast in four steps', ids: ['30', '20', '40', '50'] },
    { title: 'Run it', ids: ['60', '65'] },
    { title: 'Act on the result', ids: ['70', '75'] },
    { title: 'Group SKUs', ids: ['80', '85'] },
    { title: 'When things go wrong', ids: ['28', '66', '91'] }
  ];

  function shot(S, id) {
    var s = BY[id];
    var frame = S.browser({ src: BASE + s.file, title: s.module, url: 'app.omniful.com/demand-forecast', w: W, h: H });
    var link = '<a class="df-open" href="' + BASE + s.file + '" target="_blank" rel="noopener" aria-label="Open ' + s.module + ' full size">' + frame + '</a>';
    return S.figure(link, (s.step ? s.step + ' · ' : '') + s.module, s.label);
  }

  window.STUDY_PAGE = {
    tag: LIVE.length + ' screens. Click any screen to open it full size.',
    hero: function (P, S) {
      return S.stage(S.browser({ src: BASE + '10-forecasts.html', title: 'Forecasts workspace', url: 'app.omniful.com/demand-forecast', w: W, h: H }));
    },
    screens: function (P, S) {
      return GROUPS.map(function (g) {
        // an odd-sized group leads with one full-width frame
        var lead = g.ids.length % 2 ? 0 : -1;
        return '<div class="df-group"><h3 class="df-group__h">' + g.title + '</h3>' + S.stage('<div class="df-grid">' +
          g.ids.map(function (id, i) { return '<div' + (i === lead ? ' class="df-wide"' : '') + '>' + shot(S, id) + '</div>'; }).join('') +
        '</div>') + '</div>';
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
