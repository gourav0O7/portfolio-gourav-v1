/* ============================================================
   PROJECT SCREENS, Vehicle Maintenance (Omniful TMS)
   The original Figma exports (screens-img/veh-*) in the shared
   Study frames. Click a screen to enlarge it.
   A screen marked `missing` has no image in the repo yet and is
   not shown: add the file to screens-img/ and drop the flag.
   Sets window.STUDY_PAGE and window.PROJECT_SCREENS.
   ============================================================ */
(function () {
  'use strict';
  if (window.PROJECT_KEY !== 'vehicle-maintenance') return;

  var BASE = 'screens-img/';
  var MODULES = [
    {
      name: 'Reminders',
      heading: 'Knowing what needs you, before it goes overdue',
      lead: "This is where an operator lives day to day, usually on a phone, between trips. I designed the surface to answer one question fast (what needs me now?) and to let them act on it without ever leaving the row.",
      screens: [
        { src: 'veh-reminders-all.png', label: 'All reminders', ar: 656/486, feature: true,
          note: "The default view. Every reminder across the fleet in one table, ordered so overdue and due-soon rise to the top. Status colour and a plain ‘time left’ column carry the urgency, so a scan is enough, you don't read dates to know where things stand.",
          points: ["Colour codes due / due-soon / overdue", "‘Time left’ instead of raw dates", "Act on a row without opening it"] },
        { missing: true, src: 'veh-reminders-duesoon.png', label: 'Due soon', ar: 656/486,
          note: "Filtered to what's coming up, the planning view for booking a service before anything actually lapses." },
        { missing: true, src: 'veh-reminders-overdue.png', label: 'Overdue', ar: 656/486,
          note: "The escalation view. Anything past due, pulled out on its own so it can't get lost in a long list." },
        { missing: true, src: 'veh-reminders-actions.png', label: 'Row actions', ar: 656/486,
          note: "Complete, edit, snooze and delete all hang off the row's overflow menu, the table stays calm until you need it." },
        { missing: true, src: 'veh-delete-reminder.png', label: 'Delete reminder', ar: 656/486,
          note: "A guarded confirm. Removing a live reminder is easy to regret, so it stops and asks first." },
        { missing: true, src: 'veh-mark-complete.png', label: 'Mark service complete', ar: 656/486,
          note: "Closing out a service straight from the table, the most common action, kept to a couple of taps." }
      ]
    },
    {
      name: 'Plans, vehicles & history',
      heading: 'Set it up once, and keep a record you can prove',
      lead: "Behind the reminders is the setup and the record: attach a service plan to vehicles once, then log what actually happened so each vehicle builds a history you can trust later.",
      screens: [
        { missing: true, src: 'veh-vehicles-listing.png', label: 'Vehicles listing', ar: 656/505, feature: true,
          note: "The fleet, with maintenance state visible on every vehicle. It's the entry point for attaching a plan or opening a vehicle's history, and it reuses the TMS vehicles table people already know, so nothing here is new to learn.",
          points: ["Maintenance status shown per vehicle", "Bulk-select to apply a plan to many", "Built on the existing vehicles table"] },
        { missing: true, src: 'veh-add-reminder.png', label: 'Add reminder', ar: 656/505,
          note: "Setting a reminder in a side-sheet, so the list behind it never disappears while you work." },
        { missing: true, src: 'veh-add-reminder-config.png', label: 'Configure reminder', ar: 656/505,
          note: "Cadence, task and lead-time, the rules that let a reminder recur on its own instead of being re-entered." },
        { missing: true, src: 'veh-add-service-history.png', label: 'Add service history', ar: 656/505,
          note: "Logging a finished service with cost, notes and uploaded proof, the step that turns an alert list into an auditable record." },
        { missing: true, src: 'veh-service-history.png', label: 'Service history', ar: 656/505,
          note: "A vehicle's full timeline of work done, the answer to ‘what's been serviced, and when?’" },
        { missing: true, src: 'veh-mark-complete-vehicle.png', label: 'Mark as complete', ar: 656/505,
          note: "Completing from inside the vehicle, mirroring the table action so both paths behave identically." }
      ]
    }
  ];

  MODULES.forEach(function (m) { m.screens = m.screens.filter(function (s) { return !s.missing; }); });
  MODULES = MODULES.filter(function (m) { return m.screens.length; });
  var total = MODULES.reduce(function (n, m) { return n + m.screens.length; }, 0);

  var css = [
    '.vs-one{max-width:820px;margin:0 auto}.study .st-fit > img{max-width:none}',
    '.vs-head{margin-bottom:28px;max-width:760px}.vs-head small{display:block;font-size:14px;font-weight:600;color:var(--accent);margin-bottom:8px}.vs-head h3{font-size:clamp(22px,2.6vw,28px);line-height:1.25;letter-spacing:-.02em;font-weight:600}.vs-head p{margin-top:12px;color:var(--text-dim)}',
    '.vs-feat{display:grid;grid-template-columns:minmax(0,656fr) minmax(0,340fr);gap:32px;align-items:center}',
    '.vs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 28px;margin-top:40px}',
    '.vs-open{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;border-radius:12px}.vs-open .st-browser{transition:border-color .2s}.vs-open:hover .st-browser{border-color:var(--accent)}',
    '.vs-cap{font-size:14px;line-height:1.55;color:var(--text-dim)}.vs-grid .vs-cap{margin-top:16px}.vs-cap b{display:block;color:var(--text);font-weight:600;font-size:15px;margin-bottom:4px}.vs-cap ul{margin-top:16px;padding-left:18px;color:var(--text)}.vs-cap li+li{margin-top:6px}',
    '.vs-lb{margin:auto;border:0;padding:0;background:none;max-width:96vw;max-height:94vh;overflow:auto;border-radius:12px}.vs-lb::backdrop{background:rgba(16,18,23,.72)}',
    '.vs-lb__x{display:block;margin:0 0 10px auto;border:0;border-radius:8px;background:#fff;color:#101217;font-size:14px;font-weight:600;padding:8px 14px}',
    '@media(max-width:860px){.vs-feat,.vs-grid{grid-template-columns:minmax(0,1fr)}}'
  ].join('\n');

  /* ---------------- build ---------------- */
  // Study (the shared frame kit) only exists once study.js runs, so build lazily.
  function frame(S, s) { return S.browser({ img: BASE + s.src, title: s.label, w: 656, h: Math.round(656 / s.ar) }); }
  function open(S, s, id) { return '<button class="vs-open" type="button" aria-label="Enlarge: ' + s.label + '" data-vs="' + id + '">' + frame(S, s) + '</button>'; }
  function group(S, m, mi) {
    var f = m.screens[0], rest = m.screens.slice(1);
    return '<div class="vs-head"><small>' + m.name + '</small><h3>' + m.heading + '</h3><p>' + m.lead + '</p></div>' +
      '<figure class="vs-feat">' + open(S, f, mi + '-0') + '<figcaption class="vs-cap"><b>' + f.label + '</b>' + f.note +
      (f.points ? '<ul>' + f.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' : '') + '</figcaption></figure>' +
      (rest.length ? '<div class="vs-grid">' + rest.map(function (s, i) {
        return '<figure>' + open(S, s, mi + '-' + (i + 1)) + '<figcaption class="vs-cap"><b>' + s.label + '</b>' + s.note + '</figcaption></figure>';
      }).join('') + '</div>' : '');
  }

  window.STUDY_PAGE = {
    hero: function (P, S) {
      return '<style>' + css + '</style>' + S.stage('<div class="vs-one">' + frame(S, MODULES[0].screens[0]) + '</div>');
    },
    story: ['role', 'findings', 'tested', 'outcomes', 'measures'],
    visuals: {
      challenge: function (P, S) {
        return S.compare({
          title: 'Where servicing lived',
          before: { rows: [{ label: 'Spreadsheets', steps: [] }, { label: 'WhatsApp', steps: [] }, { label: 'People’s heads', steps: [] }],
            total: 'No single place', note: 'to see what was due, overdue or done.' },
          after: { rows: [
            { label: 'Service plan', steps: ['Set up once, for many vehicles'] },
            { label: 'Reminders', steps: ['Overdue and due soon at the top'], key: true },
            { label: 'Service history', steps: ['Cost, notes and proof'] } ],
            total: '1 screen', note: 'for the whole fleet’s servicing.' }
        });
      },
      approach: function (P, S) {
        return S.flow({ title: 'How one service moves through the module', steps: [
          { t: 'Plan', s: 'Group repeating tasks and attach the vehicles' },
          { t: 'Remind', s: 'Due soon and overdue come to the top', key: true },
          { t: 'Mark done', s: 'Add the cost, notes and proof' },
          { t: 'Record', s: 'It joins the vehicle’s history, and the reminder repeats' }
        ] });
      }
    }
  };
  window.PROJECT_SCREENS = {
    tag: total === 1 ? 'Click to enlarge' : total + ' screens · click any to enlarge',
    get driver() { return group(window.Study, MODULES[0], 0); },
    get admin() { return MODULES[1] ? group(window.Study, MODULES[1], 1) : ''; }
  };

  /* ---------------- enlarge ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.vs-open');
    if (!el) return;
    var locked; try { locked = document.getElementById('caseGate') && localStorage.getItem('gs-case-access') !== '1'; } catch (_) { locked = true; }
    if (locked) return;   // still behind the NDA gate
    var k = el.getAttribute('data-vs').split('-'), s = MODULES[k[0]].screens[k[1]], d = document.createElement('dialog');
    var w = Math.min(window.innerWidth * 0.94, (window.innerHeight * 0.94 - 92) * s.ar, 1100);
    d.className = 'vs-lb';
    d.setAttribute('aria-label', s.label);
    d.innerHTML = '<button class="vs-lb__x" type="button">Close</button><div style="width:' + Math.round(w) + 'px">' + frame(window.Study, s) + '</div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || ev.target.closest('.vs-lb__x')) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    d.showModal();
    window.Study.scale(d);
  });
})();
