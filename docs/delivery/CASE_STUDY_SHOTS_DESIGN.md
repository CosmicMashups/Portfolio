# Case study screenshots: design direction

Status: PROPOSED, awaiting owner approval. Date: 2026-12-17. Nothing is built from this document until the owner says to start.

Related: `PROJECT_TRACK_DESIGN.md` (home-page track, approved and built). This document reuses its frame grammar, tone and typefaces.

## 1. Problem and evidence

- Verified in source: no case study page uses a screenshot. A search of `src/pages/*.tsx`, `src/pages/mashhub/*` and `src/components/projects/pocketpt/*` found no `<img>` of a project screen. Screenshots appear only in the home-page track and its viewer.
- Verified in source: 11 projects have 6 to 10 screenshots each in `docs/screenshots/<project>/`; optimised copies of 3 per project are in `src/assets/shots/` and `src/assets/shots-full/`.
- Verified in source: pages are bespoke per project. `LedgIoPage` and `PayrollPhPage` carry their own palettes (`lg-`, `pp-` classes); `SchedulIoPage`, `ExpensIoBusinessPage`, `PurchIoPage`, `SellIoPage` use the shared `Section` and follow the site theme; MashHub, PocketPT and AriMarket have their own page files; Expens.io and Registrar use the generic `ProjectPage`.

## 2. Owner decisions (2026-12-17)

| ID | Decision | Status |
|---|---|---|
| D1 | Screenshots are woven into each page next to the section they prove, plus a closing strip of every screenshot of the project. | Confirmed |
| D2 | No uniform format. Positions, sizes, dimensions and image counts vary per project. Owner's words: following a general format for all projects looks too formal. | Confirmed |
| D3 | Per-project compositions as in section 4, built from each project's own screens. Compare slider and theme toggle only where a project has a real before/after or light/dark pair. | Confirmed (approved as proposed) |
| D4 | Each composition sits on an accent-tinted stage band per project; the page theme is not changed. | Confirmed |
| D5 | Motion: scroll-linked reveals and gentle drift, hover lift, no pinning. Plain fades on phones and with reduced motion. | Confirmed |
| D6 | Closing strip of small thumbnails; a click opens the existing viewer on that image. Kept low-key. | Confirmed |

Inherited from the home track (already approved): thin device frames fitted to each image's own ratio (browser bar for 16:10, phone outline for tall, tablet or POS outline for 4:3); nothing cropped; Fraunces for display type, Inter and IBM Plex Mono unchanged; near-black plus amber on the track.

## 3. Frame kit

One small kit, reused by every composition. The kit is the only thing shared; compositions are authored per page.

- `DeviceFrame`: desktop (browser bar), phone, tablet/POS. Sizes from props, never from the image alone, so two frames in one composition can differ in width and height.
- `CompareFrame`: two images of the same ratio, a draggable divider. Pointer drag tracks 1:1; arrow keys move the divider; `role="slider"` with value text ("Before", "After"). Interruptible.
- `ThemePair`: light and dark of the same screen with a toggle. Falls back to a side-by-side pair without script.
- `Stage`: full-width band tinted from the project accent, low saturation so screenshots stay the brightest element. Contrast of caption text on each stage must be measured at build.
- `ShotStrip`: closing thumbnails; click opens `ShotViewer` with the project's full set (extends the viewer's gallery beyond the 3 track images).
- Every frame opens the existing viewer on click (already built, `src/components/projects/track/ShotViewer.tsx`).

## 4. Compositions per project

Frame counts include the lead; the strip carries the rest. Final choice of exact screens is confirmed against the images at build time (Not verified: shapes of each screenshot were not all inspected for this document).

| Project | Main composition | Moment | Frames |
|---|---|---|---|
| Ledg.io | Offset diptych, journal grid as lead | Compare slider: verify books intact against tamper detected, in the tamper section | 4 |
| PayrollPH | Staircase cascade of the payroll run states | One large payslip frame beside the payslip section | 5 |
| Expens.io Business | Staircase cascade: approvals, PRF, canvassing, purchase order, beside the procure-to-pay section | Supplier performance and inventory as a small pair | 6 |
| PocketPT | Phone triptych: low, moderate, severe pain in green, amber, red | Pose-session skeleton as a large lone phone | 4 |
| Purch.io | Fanned stack of item types: variant, combo, weight | Checkout, GCash QR, receipt as a flow beside the compliance section | 6 |
| Sell.io | Tall kiosk lead plus payment screen | Compare slider: stock sync before and after, beside the inventory engine | 4 |
| Schedul.io | Role columns at different heights: staff, patient, doctor, beside the three-frontends section | None | 5 |
| MashHub | Theme toggle pair: dark and light suggestions | Harmonic wheel large, plus a mobile pair | 5 |
| AriMarket | Twin forecast frames: tomato and rice | Dark and light twin | 3 |
| Expens.io | Phone fan of five behind one desktop dashboard | None | 6 |
| Registrar | Admin and client two-sided split | Compare slider: status before and after | 5 |

## 5. Motion

- Reveal: clip-path inset on the frame as its section enters, transform and opacity only.
- Drift: small scroll-linked translate on supporting frames (as the home track's supports), never on the lead.
- Hover: translateY lift and amber outline, as on the track.
- No pinning (owner chose reveals and drift). Optional pinned staircases for PayrollPH and Expens.io Business were offered and declined.
- Phones, coarse pointers, reduced motion, low performance tier: plain fade and rise, no drift. Compositions collapse to a single column in reading order (default, see section 7).
- Skills: emil-design-eng (keep motion to the frame, interruptible compare drag, nothing on high-frequency surfaces), apple-design (1:1 pointer tracking, spatial consistency), better-ui (radius, shadow and hover states match the surface they sit on).

## 6. Skills followed

| Skill | How it is followed |
|---|---|
| emil-design-eng | Motion limits in section 5; compare slider interruptible; no animation on keyboard actions. |
| apple-design | Pointer tracks 1:1; restrained motion; frames keep a consistent spatial grammar even though layouts vary. |
| better-ui | Frame radius, bezel, shadow and focus states checked at the post-build review. |
| ui-ux-pro-max | Stage tints derived from each project's accent as proposals; contrast measured. Its bundled data was not consulted for this document. |
| grill-me, impeccable | Interview style followed; impeccable design hook runs on built files. |

Precedence when they disagree: this approved document first, then the skill that covers the surface.

## 7. Defaults proposed, not discussed

- Below 900px each composition becomes a single column in reading order; compare slider and theme pair remain usable by touch.
- Alt text per frame is "<Project>: <caption>", as on the track.
- Captions are tiny mono labels, one per frame, no body text added to pages.
- New screenshots are converted to WebP (1600 wide, 2400 wide for the viewer's zoom copy), about 40 additional images, loaded lazily; AriMarket's renamed originals need mapping first.
- Existing interactive sections (Sell.io kiosk tabs, Purch.io vertical preview) stay as they are; screenshots do not replace them.
- No emojis anywhere.

## 8. Not verified, and needed from the owner

- Not verified: every screenshot's ratio and content (compositions are proposed from file names); contrast of caption text on each tinted stage; behaviour of compositions at 900 to 1100px widths.
- AriMarket: three of its source files were renamed and renumbered after the track images were made; the mapping must be confirmed.
- Owner to say whether the 11 pages are built in one pass or in two or three batches (recommended: batches, each re-checked in a browser before the next).

## 9. What counts as finished

- Every case study page shows its composition, woven beside the sections named in section 4, and a closing strip.
- Each project's composition differs visibly in position, size, dimensions and frame count (reviewed side by side at 1600x900).
- Compare sliders work by pointer and by keyboard; theme pair toggles; every frame opens the viewer; strip opens the viewer on the clicked image.
- No horizontal overflow at 390, 768 and 1600 widths; plain fallback verified with reduced motion on.
- Frames never crop an image; light and dark site themes both checked; `tsc`, lint and the impeccable hook clean.
- Design review against sections 2 to 5 before the work is called done.
