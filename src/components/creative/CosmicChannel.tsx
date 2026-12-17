import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import logoUrl from '@/assets/channel/cosmicmashups_logo.jpg'
import bannerUrl from '@/assets/channel/cosmicmashups_banner.jpg'
import {
  COSMIC_CHANNEL,
  COSMIC_REEL,
  COSMIC_TOP_VIDEO,
  youtubeEmbedUrl,
  youtubeThumb,
  youtubeWatchUrl,
} from '@/config/cosmicChannel'

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-[var(--font-display)] text-3xl leading-none text-[var(--global-text)] sm:text-4xl">{value}</span>
      <span className="mt-1 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--global-text-muted)]">
        {label}
      </span>
    </div>
  )
}

export function CosmicChannel() {
  const [playing, setPlaying] = useState(false)
  const reelRef = useRef<HTMLUListElement>(null)

  const scrollReel = (dir: 1 | -1) => {
    const el = reelRef.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-project)] border border-[var(--global-border)] bg-[var(--global-surface)]/70">
      {/* Banner strip: cropped to the artwork so the dated promo text stays out of frame. */}
      <div
        aria-hidden
        className="h-28 w-full bg-no-repeat sm:h-40"
        style={{ backgroundImage: `url(${bannerUrl})`, backgroundSize: '230% auto', backgroundPosition: '6% 22%' }}
      />

      {/* Identity + stats */}
      <div className="flex flex-col gap-6 px-5 pb-6 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="-mt-10 flex items-end gap-4 sm:-mt-12">
          <img
            src={logoUrl}
            alt="CosmicMashups channel logo"
            width={96}
            height={96}
            className="h-20 w-20 shrink-0 rounded-full border-4 border-[var(--global-surface)] object-cover shadow-lg sm:h-24 sm:w-24"
          />
          <div className="pb-1">
            <h3 className="text-xl font-semibold leading-tight text-[var(--global-text)] sm:text-2xl">
              {COSMIC_CHANNEL.name}
            </h3>
            <p className="font-[var(--font-mono)] text-xs text-[var(--global-text-muted)]">{COSMIC_CHANNEL.handle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <Stat value={COSMIC_CHANNEL.subscribers} label="Subscribers" />
          <Stat value={COSMIC_CHANNEL.videos} label="Videos" />
          <Stat value={COSMIC_TOP_VIDEO.views} label="Top video views" />
          <a
            href={COSMIC_CHANNEL.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="link"
            className="rounded-full border border-[var(--color-border-accent)] bg-[color:color-mix(in_oklab,var(--accent-primary)_12%,transparent)] px-4 py-2 text-sm font-medium text-[var(--global-text)] transition-colors hover:border-[var(--accent-primary)]"
          >
            Open channel
          </a>
        </div>
      </div>

      {/* Most viewed */}
      <div className="grid gap-5 border-t border-[var(--global-border)] p-5 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
          {playing ? (
            <iframe
              title={`${COSMIC_TOP_VIDEO.title}, most viewed CosmicMashups video`}
              src={youtubeEmbedUrl(COSMIC_TOP_VIDEO.id)}
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 block h-full w-full"
              aria-label={`Play ${COSMIC_TOP_VIDEO.title}`}
            >
              <img
                src={youtubeThumb(COSMIC_TOP_VIDEO.id)}
                alt=""
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                loading="lazy"
                decoding="async"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
              <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--color-text-inverse)] shadow-xl transition-transform group-hover:scale-110">
                <Play className="h-7 w-7 translate-x-0.5" fill="currentColor" aria-hidden />
              </span>
            </button>
          )}
        </div>

        <div>
          <p className="font-[var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--accent-primary)]">
            Most viewed
          </p>
          <h4 className="mt-2 text-xl font-semibold leading-snug text-[var(--global-text)] sm:text-2xl">
            {COSMIC_TOP_VIDEO.title}
          </h4>
          <p className="mt-3 font-[var(--font-display)] text-5xl leading-none text-[var(--global-text)] sm:text-6xl">
            {COSMIC_TOP_VIDEO.views}
            <span className="ml-2 font-[var(--font-mono)] text-xs uppercase tracking-[0.18em] text-[var(--global-text-muted)]">
              views
            </span>
          </p>
          <a
            href={youtubeWatchUrl(COSMIC_TOP_VIDEO.id)}
            target="_blank"
            rel="noreferrer"
            data-cursor="link"
            className="mt-5 inline-flex text-sm font-medium text-[var(--accent-primary)] hover:underline"
          >
            Watch on YouTube
          </a>
        </div>
      </div>

      {/* Reel */}
      <div className="border-t border-[var(--global-border)] p-5 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-[var(--global-text)]">
            {COSMIC_CHANNEL.playlistName}
            <span className="ml-2 font-[var(--font-mono)] text-[10px] font-normal uppercase tracking-[0.18em] text-[var(--global-text-muted)]">
              {COSMIC_CHANNEL.playlistVideos} videos
            </span>
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollReel(-1)}
              aria-label="Scroll videos left"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--global-border)] text-[var(--global-text)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollReel(1)}
              aria-label="Scroll videos right"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--global-border)] text-[var(--global-text)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
            <a
              href={`https://www.youtube.com/playlist?list=${COSMIC_CHANNEL.playlistId}`}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              className="ml-1 hidden rounded-full border border-[var(--global-border)] px-4 py-2 text-xs font-semibold text-[var(--global-text)] hover:border-[var(--accent-primary)] sm:inline-flex"
            >
              Full playlist
            </a>
          </div>
        </div>

        <ul
          ref={reelRef}
          className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]"
        >
          {COSMIC_REEL.map((v) => (
            <li key={v.id} className="w-[72%] shrink-0 snap-start sm:w-[42%] lg:w-[24%]">
              <a
                href={youtubeWatchUrl(v.id)}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="group block"
              >
                <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
                  <img
                    src={youtubeThumb(v.id)}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] text-white">
                    {v.duration}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-[var(--global-text)] group-hover:text-[var(--accent-primary)]">
                  {v.title}
                </p>
                <p className="mt-0.5 font-[var(--font-mono)] text-[11px] text-[var(--global-text-muted)]">{v.views} views</p>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-1 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[var(--global-text-muted)]">
          YouTube figures as of {COSMIC_CHANNEL.asOf}
        </p>
      </div>
    </div>
  )
}
