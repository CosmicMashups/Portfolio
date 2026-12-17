# Project track: design direction

Status: APPROVED by owner, 2026-12-17. Nothing in `src` has been changed yet.
Approval of this document is not permission to build; the owner is asked separately.

## 1. Scope

- Surface: the home-page "What I've Built" chapter (`ProjectsShowcaseSection`, currently a 3-column grid of `ProjectGalleryCard`).
- Replace it with a pinned horizontal storytelling track, one chapter per project (11 chapters, registry order).
- Out of scope: the case-study pages, the AriMarket deep-dive route, the other home chapters.
- Users and device: portfolio visitors (recruiters, engineers), desktop first, phone second.

## 2. Reference analysis (Off-Track, "Personal Projects", measured at 1600x900)

Source: landonorris.com/off-track, observed in the in-app browser on 2026-12-17.

| Aspect | Observation |
|---|---|
| Mechanism | A sticky 1600x900 stage inside a 6,875px tall section; vertical scroll translates a long strip sideways. One continuous pass, no cards. |
| Chapters | Title block, image cluster, optional pull quote with signature. Four chapters in sequence. |
| Image scale | Three sizes per chapter: lead about 649x595 (about 40% of viewport width), medium about 366x337, small about 272x272 or 324x300. |
| Shapes | Nearly square (1.0 to 1.09), pre-cropped, `object-fit: cover`, 0 radius, no shadow, no overlay. |
| Placement | Staggered in height (upper, middle, lower bands); gap between clusters is about one medium image width. Title sits mid-height, images wrap around it. |
| Captions | About 9px upper-case sans above each image. |
| Type | Brier (condensed high-contrast serif) for titles and quotes, Mona Sans for labels. Titles 40 to 70px, upper-case, tracking -1.85px, line height about 0.9. |

## 3. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Pinned horizontal track replaces the grid. The earlier stage-plus-rail sample is superseded. | Confirmed (owner) |
| D2 | Each project has its own composition built from its own screenshot shapes; nothing is cropped; balanced whitespace. | Confirmed |
| D3 | Thin device frames fitted to each image's own ratio: slim browser bar for 16:10, slim phone outline for tall shots, slim tablet or POS outline for 4:3. | Confirmed |
| D4 | Tone stays near-black with amber accent (existing site palette). | Confirmed |
| D5 | No Expand drawer. Each chapter ends with "Full case study" plus existing live and paper links. | Confirmed |
| D6 | A frame may hold a metric chart or detail panel only when it truly highlights the system. Stack appears only as one subtle mono line. | Confirmed |
| D7 | Sell.io and Registrar use their new screenshots. Schedul.io uses a typographic placeholder chapter until screenshots exist. | Confirmed |
| D8 | Display typeface: Fraunces (variable, light weight, italic accent). Inter and IBM Plex Mono unchanged. | Confirmed (owner, 2026-12-17) |

## 4. Layout rules (Proposed, derived from the reference)

- Stage is 100vw by 100vh pinned; the track translates by `-(trackWidth - viewportWidth)` over the pin.
- Per chapter: lead frame at about 40% of viewport width, up to two supporting frames at about 22% to 25%, in different vertical bands. Phone frames are sized by height (about 55% of viewport height for the lead).
- Title block: kicker (`PROJECT / 01`), title in the display face, one brief line (max about 12 words), stack as one mono line at reduced emphasis, link row at the chapter end.
- Caption above every frame in mono caps: the screen name (for example `JOURNAL ENTRY`).
- Gap between chapters at least one medium frame width. Do not fill empty space; check each chapter at 1280x800 for neither crowding nor emptiness.
- No shadows, cards or gradients on the frames; the bezel is a 1px line in the border colour.

## 5. Compositions (Confirmed by owner 2026-12-17; sections 4, 6, 7 and 8 were accepted as proposed defaults)

Shots are the existing files under `docs/screenshots/<project>/`; they must be copied into `src/assets` at build time. A metric frame is listed only where a candidate exists in the registry.

| # | Project | Lead | Supporting | Metric or detail frame (candidate) |
|---|---|---|---|---|
| 01 | Ledg.io | 01 journal entry (16:10) | 02 verify books, 10 tamper detected | 195 tests / 100 concurrent retries |
| 02 | PayrollPH | 01 payroll run detail | 09 employee payslip, 02 lifecycle | 4 payroll run states strip |
| 03 | Expens.io Business | 01 dashboard | 02 approvals, 08 PO | 37 screens / 163 migrations |
| 04 | PocketPT | 01 pose session (tall) | 02 today, 03 clinical report | 85.4% pose accuracy, 99.46% pain recognition |
| 05 | Purch.io | 02 checkout (4:3) | 08 offline banner, 05 variant matrix | 6 pricing models |
| 06 | Schedul.io | Typographic placeholder | none | 3 role-scoped frontends |
| 07 | Sell.io | 05 kiosk home | 03 QRPH payment, 08 stock sync after | none |
| 08 | MashHub | 01 suggestions dark | 04 harmonic wheel, 08 mobile library (tall) | existing `MashHubViz` wheel |
| 09 | AriMarket | 01 dashboard tomato | 03 home, 05 dark dashboard | existing `AriMarketViz` forecast |
| 10 | Expens.io | 08 desktop dashboard | 01 dashboard (tall), 03 reports (tall) | none |
| 11 | IIST Registrar | 01 admin requests | 06 status after, 03 client dashboard | 7 document types |

Registry order is kept. Registry data that must be added: per-project `shots[]` with file, caption, ratio. Existing `images`/`imageUrl` stay as fallbacks.

## 6. Motion and interaction (GSAP; Proposed)

- Pin and scrub via the existing `gsapScroll` helper (ScrollTrigger); Lenis is already on the page, so scroll sync must be tested.
- Frames enter with a clip-path reveal and slight rise; small frames carry light parallax (different horizontal speed than the strip).
- Micro-interactions: title block letter or line reveal, caption slide-in, hover lifts a frame a few pixels and draws the amber bezel line, metric frames count up once on entry, link row underline draws (reuse `DrawUnderline`, `KineticCounter`).
- Only `transform`, `opacity` and `clip-path` are animated.
- A progress mark (chapter number and a thin amber line) shows position along the track.

## 7. Fallbacks (Proposed defaults, not discussed individually)

- Below about 900px wide, touch-only, reduced motion, or a low performance tier (`usePrefersReducedMotion`, `PerformanceTierProvider`): no pin; chapters stack vertically in the same order with a fade-and-rise reveal.
- Tall phone shots stay at a readable height on mobile (at least 60vh in a two-column cluster).

## 8. Needed from the backend or data

- None server-side. Needs registry additions (`shots[]`), asset copies and optimised sizes (the 2880x1800 PNGs must be converted to WebP at about 1600px wide for the web; originals stay in `docs`).
- Performance budget (Proposed): total track images under about 3 MB on first view, lazy-load beyond the first two chapters.

## 9. Design skills

| Skill | How it is followed |
|---|---|
| `emil-design-eng` | Frame hover, reveal timing and easing details; keep durations short and interruptible. |
| `apple-design` | Used for restraint, spatial consistency and interruptible motion; not for an Apple look. |
| `better-ui` | Final polish review of bezel radius, hover and focus states. Confirm which published skill is installed before relying on it. |
| `ui-ux-pro-max` | Type pairing check only; its picks are proposals. |
| `impeccable`, `frontend-design` | Direction and critique. Critique by the building agent is not independent. |

Precedence when they disagree: this document, then the skill that covers the surface.

## 10. What counts as finished

- Works in a real browser at 1600x900, 1280x800, tablet and mobile; pin releases cleanly into the next chapter.
- Keyboard: every link reachable; a "skip projects" link bypasses the pinned track.
- Every image has alt text naming its screen; no image cropped; frames match image ratios.
- Reduced-motion and mobile fallbacks verified.
- `npm run lint` and `tsc -b` pass; the four design skills' checks are reported with results.
- No emojis anywhere in UI, code or docs.

## 11. Not verified or open

- Lenis and ScrollTrigger pin interaction is untested in this project.
- Uncommitted background-image and `projects.registry.ts` edits in the working tree must be committed or set aside before building; not touched here.
- The obsolete rail sample (`docs/delivery/samples/stage-sample.html`) is kept only as a record of the superseded direction.
