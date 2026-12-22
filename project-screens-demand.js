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
    { title: 'Read the forecast', shots: [
      ['detail', 'Forecast', 'Demand, how sure it is and what to do next, on one screen.', 1013]] },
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
  var COUNT = GROUPS.reduce(function (n, g) { return n + g.shots.length; }, 0);

  // Full-width frames are drawn at 1280; paired frames at 1040, so their text stays readable.
  function frame(S, key, title, wideH) {
    return S.browser({ src: BASE + key, title: title, url: 'app.omniful.com/demand-forecast', w: wideH ? 1280 : 1040, h: wideH || 720 });
  }
  function shot(S, s) {
    return '<div' + (s[3] ? ' class="df-wide"' : '') + '>' + S.figure(
      '<a class="df-open" href="' + BASE + s[0] + '" target="_blank" rel="noopener" aria-label="Open ' + s[1] + ' full size">' + frame(S, s[0], s[1], s[3]) + '</a>', s[1], s[2]) + '</div>';
  }

  window.STUDY_PAGE = {
    tag: COUNT + ' screens. Click any one to open it and use it.',
    hero: function (P, S) { return S.stage(frame(S, 'detail', 'Forecast', 800)); },
    screens: function (P, S) {
      return GROUPS.map(function (g) {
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
