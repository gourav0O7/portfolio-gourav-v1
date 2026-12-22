# Shared case-study layout

Every live case page uses `study.css` + `study.js`. White, clean, one order:
hero, overview, challenge, approach, screens, impact, reflection, prev/next.
Copy comes from `projects-data.js` unchanged.

## Page shell
Copy `project-bulk-otp.html`. Change `data-project`, `PROJECT_KEY` and the screens
script, which sets `window.STUDY_PAGE` (see `project-screens-otp.js`). Keep only: the fonts link, `study.css`, `projects-data.js`,
your screens script (plus `mockups.js` if it calls `mkFrame`), `study.js`.

Drop `styles.css`, `project.js`, `theme-toggle.js`, `page-transition.js`,
`gold-cursor.js`, `bigfoot.js`, `easter-egg.js`, `click-sfx.js`, `nav-scramble.js`,
`rise.js`, `sound-manager.js`, `net-quality.js`. Link `project.css` /
`project-proto.css` only if your screens break without them, and put them
before `study.css`.

## window.STUDY_PAGE (all optional)
- `hero`: html or `function (P, Study)`; the mockup under the facts row.
- `screens`: html or function; replaces `window.PROJECT_SCREENS`.
- `tag`: note beside the Screens heading.
- `omit`: section ids to leave out, e.g. `['challenge','approach']`.
- `blocks`: full-width custom sections, `{ after:'overview', node:'#my-el' }`
  (moves an element already in the page, keep it `hidden`) or `{ after, html }`,
  optional `label`, `title`, `aside`. They sit inside the NDA gate.
- `accent`: defaults to #5468FA (Omniful) or #0e6b5c (Edgistify).

- `story`: extra parts drawn from copy already in `projects-data.js`. Pick what the
  page needs: `'role'` (My role, in Overview), `'findings'` and `'goals'`
  (end of The challenge), `'options'` (alternatives weighed, in
  Approach), `'tested'` (what testing changed), `'outcomes'` (Outcome section, only
  when there is no `impact` data), `'measures'` (metrics to track, in Outcome).
- `visuals`: `{ overview | challenge | approach | impact: html or function (P, Study) }`,
  a story visual inside that section.

The NDA gate is automatic. Do not edit `study.css` / `study.js` in a page
thread; page-specific CSS goes in your screens script or a `<style>` in your page.

## Mockup style
Use the kit, so every page's screens look the same.

    Study.stage(Study.row([ Study.phone({src, title, h:782}), … ]))
    Study.browser({src | img | html, url, title, w:1280, h:800})
    Study.laptop({src | img | html, title, w:1280, h:800})
    Study.figure(frame, 'Title', 'one short line')

Each frame takes a design drawn at `w × h` px and scales it to fit.
- Phone: design 360 × 780, shown 272px wide, #15161a bezel, soft shadow, pill island.
- Browser: design 1280 × 800, white, light bar with three grey dots, 1px border.
- Stage: #f5f6f8 panel, 20px radius. Frames sit on it, no tilts, glows or floating.
- Captions: Inter 14px, title 600, one short sentence under it.
- Inside screens: the company design system only. Omniful = `omniful-ds/`
  (Poppins, #5468FA, `om-*`, status colours in tags only). Edgistify = its own DS
  (teal #0e6b5c). Real readable sizes (body 14px at design width), no placeholders.

## Story visuals
One look everywhere: grey panel, white cells, the accent only on the part that
matters. Use one or two per page, where a picture explains faster than the text.

    Study.compare({ title, before:{ rows:[{label, steps:['Send','Ask']}], total:'5 codes', note:'…' },
                    after:{ rows:[{label, steps:[…], key:true}], total:'1 code', note:'…' } })
    Study.flow({ title, steps:[{ t:'Pick', s:'one line', key:true }, …] })      3 to 5 steps
    Study.breakdown({ title, cause:'One sentence', effects:[{ t, s }, …] })      2 to 4 effects
    Study.options({ title, items:[{ h, b, chosen:true }, …] })                  2 or 3 options
    Study.annotate({ title, frame, notes:[{ x:40, y:20, t, s }, …] })            numbered callouts, x/y in %

Take facts and wording from `projects-data.js`. Never invent a number or a result.
They stack into one column on phones.
