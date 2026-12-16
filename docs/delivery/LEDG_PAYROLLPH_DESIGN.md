# Design direction: Ledg.io and PayrollPH portfolio entries

Status: DRAFT, awaiting owner approval. Date: 2026-12-16. No interface code has been written.

Sources read: `D:\Projects\HTML Projects\Resume\references\projects\ledg_io_system.md` and `payrollph_system.md` (documented, not independently verified), the portfolio registry, theme builder and existing case-study pages (verified in source).

## 1. Scope and surfaces

- Surface: public portfolio only. Two home-page cards plus two case-study routes: `/projects/ledg-io` and `/projects/payrollph`. No signed-in surface.
- Users and devices: recruiters, hiring engineers and clients, on desktop and phone, short reading sessions.
- Registry additions: `ProjectId` gains `ledg_io` and `payrollph`. Slugs `ledg-io`, `payrollph`. Each has a `ProjectEntry`, a theme override, a card background, a logo and a dispatcher branch in `ProjectPage.tsx`. `impactMilestones.ts` and `skills.data.ts` get matching entries.

## 2. Decisions made with the owner

| # | Decision | Owner's answer |
|---|---|---|
| 1 | Look | Each page wears its own product look, as PocketPT, MashHub and AriMarket do |
| 2 | PayrollPH palette | Option A, "Payslip paper": navy ink, cream, vermilion, dashed payslip-style panels |
| 3 | Card imagery | Mixed: drawn SVG artwork and wordmarks now, with a slot per page for real screenshots later |
| 4 | Signature elements | Ledg.io: tamper test on a hash chain. PayrollPH: an illustrative payslip stepping through a cutoff |
| 5 | Themes | Light and dark on each page |
| 6 | Motion | Expressive (the owner chose this over the recommended Restrained) |
| 7 | Links | Ledg.io: staging demo `https://ledg-staging.vercel.app/`. PayrollPH: none; client deployment, no demo, no repository |

## 3. Look

### Ledg.io: "Bound ledger"

- Palette: green and brass, taken from the app's own documented design. Exact hex values are not in the source document, so they are **proposed** and shown for approval in the first build review: deep ledger green primary, brass accent, warm off-white page in light, ink-green near-black in dark.
- Type: IBM Plex Sans for text, IBM Plex Mono for figures and hashes.
- Shape: ruled-ledger rows, hairline borders, double-rule totals. Status by icon and word as well as colour.
- Radius: small and square-leaning, to fit the accounting character.

### PayrollPH: "Payslip paper"

- Palette (from the approved sample): ink navy `#1B2A41`, cream paper `#F6F0E2`, panel `#FFFBF0`, chip `#E9DFC6`, vermilion `#C2410C`. Dark variant is **proposed**, not yet shown: navy-black page, cream text, vermilion lightened to keep contrast.
- Type: a humanist sans for text and a monospaced face for pay figures. The portfolio already loads Space Grotesk, DM Sans and JetBrains Mono; reuse them unless the owner asks otherwise.
- Shape: dashed payslip panels, perforation edge on the hero, mono ledger-style amounts.
- Status colours (success, waiting, failure) stay separate from the vermilion brand colour and always carry a word.

### Skills and how they are followed

| Skill | How followed |
|---|---|
| `ui-ux-pro-max` | Run its searches for both domains and treat the picks as proposals to the owner. Not run yet |
| `emil-design-eng` | Press and hover states, popover origin, easing, transitions versus keyframes on cards and the two interactions |
| `apple-design` | Interruptible, spring-based motion in the interactions; restraint in spatial hierarchy. Used as a style reference only, not a requirement |
| `better-ui` | Final polish review: radii, optical alignment, shadows, focus states, using its exact values |
| `impeccable`, `frontend-design` | Direction and critique. The building agent's critique is not independent |

Precedence when they disagree: this document first, then the skill that covers the surface.

## 4. Page structure

Both pages follow the portfolio's per-project pattern (own root class, injected theme CSS, `setActiveProjectId` on mount, `<main id="main-content">`).

### Ledg.io (sole developer, per the decision log)

1. Hero: tagline "A double-entry accounting system that can prove its books were not changed", stack chips, staging demo button.
2. Problem: books that cannot be silently changed, can be verified, can be recovered.
3. Tamper test (signature): a short chain of invented journal rows. Editing a row breaks every later hash. A second step shows that removing the newest entry is caught only by comparing with a digest held outside the database, matching the document's evidence.
4. Architecture: browser, Supabase Auth, ASP.NET Core API, PostgreSQL, storage, scheduled jobs, off-site vault; and the five-step posting flow.
5. Engineering highlights table with evidence (idempotency test E5, POC-3 benchmark, restore drill).
6. Testing and quality.
7. Interface: keyboard-driven entry, paste from spreadsheet, themes, accessibility checks.
8. What I learned: the four documented stories.
9. Footer: screenshot slot (empty until supplied), staging link, back to projects.

### PayrollPH (co-developer)

1. Hero with the attribution stated up front: "Co-developed with a lead developer". Never "built", "created" or "led" on its own.
2. Overview and the no-custom-server architecture (Vue, Supabase, RLS, `SECURITY DEFINER` RPCs).
3. Payslip (signature): one cutoff, steps for basic pay, adjustments, deductions, net pay. Every number is labelled illustrative sample data, and it does not claim to follow official contribution tables.
4. Project scope (lead developer's commits, labelled as project context).
5. My part: only items from the owner's own commits.
6. Problems solved, labelled as the lead developer's work.
7. Engineering notes and the stack.
8. Footer: no demo, with the sentence "Deployed for a client; no public demo."

Order matches the existing Expens.io Business pattern for client systems.

## 5. Claims policy (from the source documents)

- Ledg.io: do not claim paying customers, user counts, production use, BIR accreditation, hosted-server performance, or accessibility certification. The staging link is labelled "Staging demo". Figures are dated 2026-12-16 and must be rechecked if the code changed.
- PayrollPH: do not claim 13th month pay, holiday pay in payroll runs, contributions from official rate tables, automated tests, user numbers or time or cost saved. Do not name the client or the lead developer: both are unresolved in the source checklist.
- The "AI coding tools were used" note is the owner's private checklist and is not published.

## 6. Home-page cards

Follow `ProjectModule` and `ProjectSystem`. Each card needs title, tagline, personal hook, problem, solution, challenge, outcome, lessons, stack with reasons, `skillIds`, four metrics, `imageUrl` and a logo. Metrics use only documented figures: Ledg.io 49 API routes, 19 migrations, about 195 .NET tests, 10 million line benchmark; PayrollPH 45 lead commits is **not** used, since it describes someone else's work. PayrollPH metrics are counted from the feature list (for example payroll run states and leave workflow steps) and are checked before use.

Card artwork is drawn SVG in each product's palette, and is not a screenshot.

## 7. Backend and build work the interface needs

- Add the two IDs to `project.types.ts`, `projects.registry.ts`, `buildProjectThemes.ts` (`registryOverrides`), `projectLogos.ts`, `impactMilestones.ts`, `skills.data.ts`, and the dispatcher in `ProjectPage.tsx`.
- Do **not** add the source Markdown to `docs/projects` or `importDocs.ts`. That import bundles the raw file into the client JavaScript. The source files hold interview preparation, "Supply" notes and a private checklist. Theme values go in `registryOverrides` instead (the builder already falls back to an empty document).
- New files: `src/pages/LedgIoPage.tsx`, `src/pages/PayrollPhPage.tsx`, two logo files and two background files under `src/assets`.

## 8. What counts as finished

- Home cards render and link to the right slugs; accent theme switches on scroll as for other projects.
- Both pages work end to end in a real browser, light and dark, with the two interactions.
- Keyboard: every interaction reachable and operable; focus visible.
- Accessibility: contrast measured for text pairs in both themes and for every status colour, reduced motion honoured, skip-link target present.
- Screen sizes: 375, 768 and 1280 px, with long text and large amounts.
- `npm run build` and lint pass. The repository has no automated tests for pages, so none are claimed.
- Design review with `better-ui`, `emil-design-eng` and `apple-design` checks, with results reported. The building agent's review is not independent.

## 9. Defaults proposed but not discussed

- Ledg.io hex values, PayrollPH dark variant, fonts and the page section order.
- Light and dark toggle placement: reuse the portfolio's existing control if present, otherwise a small control in the page header.
- Both case-study pages stand alone from the home-page inline deep-dive (`viz: 'none'`).

## 10. Needed from the owner, not verified

- Approval of this document, and a separate go-ahead to start building.
- Ledg.io hex values and brass tone: confirm or supply from the app.
- Whether the staging site is stable and safe to link publicly, and that it shows test data only.
- Whether the client's name or the lead developer's name may ever be shown. Until told, neither is.
- Screenshots, when available.
