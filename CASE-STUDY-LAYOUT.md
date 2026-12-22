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
