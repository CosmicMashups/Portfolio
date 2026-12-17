# CosmicMashups section: design direction

Status: decisions below were made by the owner on 2026-12-17; the rest are proposed defaults, not discussed.

## Decisions (owner)
- Data source: static snapshot file, `src/config/cosmicChannel.ts`, with an "as of" date. No API key, no server.
- Logo and banner: downloaded from the channel into `src/assets/channel/` (owner approved the download).
- Layout: channel card (banner strip, overlapping round logo, name, handle, stats), featured block for the most viewed video, then a scrolling reel.
- Videos: 8 from the #PersonalBest playlist after the featured one, each with duration and views.

## Evidence (read from the public channel and playlist pages, 2026-12-17)
- 79.5K subscribers, 857 videos (YouTube rounds public counts).
- Most viewed: "IDOL x Bling-Bang-Bang-Born (Full Ver.)", 14M views.
- Playlist #PersonalBest lists 29 videos; one of them is by another creator and is not used.
- Not verified: view counts after that date. The numbers go stale until the file is edited.

## Proposed defaults (not discussed)
- Banner is cropped with a CSS background so the dated "Mid-Year Animash 2022, out now" text is out of frame.
- Featured video loads the YouTube player only on click; reel cards open YouTube in a new tab.
- Colours and type come from the existing theme tokens, so light and dark follow the site toggle.
- Reel scrolls horizontally with snap and two arrow buttons; no auto-play, no motion beyond hover.

## Named design skills
`emil-design-eng`, `apple-design`, `better-ui`, `ui-ux-pro-max`: installed; not run as a formal review. Hover and radius details follow the existing site tokens.

## Finished means
Checked in a real browser at desktop width only so far. Not yet checked: phone width, light theme, keyboard focus order, long titles.
