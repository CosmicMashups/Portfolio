import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, Trophy } from 'lucide-react'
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
      {/* Banner: blurred full-art backdrop fills the width; the sharp character art sits left and
          fades out, so the dated promo text in the original banner never shows. */}
      <div aria-hidden className="relative h-36 w-full overflow-hidden bg-[#0b1d4d] sm:h-48">
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-2xl"
          style={{ backgroundImage: `url(${bannerUrl})` }}
        />
        <div
          className="absolute inset-y-0 left-0 aspect-[2.5/1] max-w-full bg-no-repeat"
          style={{
            backgroundImage: `url(${bannerUrl})`,
            backgroundSize: 'auto 100%',
            backgroundPosition: '24% 0',
            maskImage: 'linear-gradient(to right, black 55%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, black 55%, transparent)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--global-surface)]/90 via-transparent to-transparent" />
      </div>

      {/* Identity + stats */}
      <div className="flex flex-col gap-6 px-5 pb-6 pt-4 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="relative z-10 -mt-12 flex items-end gap-4 sm:-mt-14">
          <img
            src={logoUrl}
            alt="CosmicMashups channel logo"
            width={96}
            height={96}
            className="h-20 w-20 shrink-0 rounded-full border-4 border-[var(--global-surface)] object-cover shadow-lg sm:h-24 sm:w-24"
          />
          <div className="pb-1">
            <h3 className="font-[family-name:var(--font-body)] text-xl font-bold normal-case leading-tight tracking-normal text-[var(--global-text)] sm:text-2xl">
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
      <div className="relative isolate overflow-hidden border-t border-[var(--global-border)]">
        <img
          src={youtubeThumb(COSMIC_TOP_VIDEO.id)}
          alt=""
          aria-hidden
          className="absolute inset-0 -z-20 h-full w-full scale-125 object-cover opacity-40 blur-3xl"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[var(--global-surface)]/70 via-[var(--global-surface)]/85 to-[var(--global-surface)]" />
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-10">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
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
                <span className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 font-[var(--font-mono)] text-xs text-white">
                  {COSMIC_TOP_VIDEO.duration}
                </span>
              </button>
            )}
          </div>

          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-accent)] bg-[color:color-mix(in_oklab,var(--accent-primary)_14%,transparent)] px-3 py-1 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              <Trophy className="h-3.5 w-3.5" aria-hidden />
              Most viewed on the channel
            </p>
            <h4 className="mt-4 font-[family-name:var(--font-body)] text-2xl font-bold normal-case leading-snug tracking-normal text-[var(--global-text)] sm:text-3xl">
              {COSMIC_TOP_VIDEO.title}
            </h4>
            <p className="mt-1 text-sm text-[var(--global-text-muted)]">Mashup of Mashle 2 and Oshi no Ko</p>
            <p className="mt-5 flex items-baseline gap-3">
              <span className="font-[var(--font-display)] text-7xl leading-none text-[var(--accent-primary)] sm:text-8xl">
                {COSMIC_TOP_VIDEO.views}
              </span>
              <span className="font-[var(--font-mono)] text-xs uppercase tracking-[0.2em] text-[var(--global-text-muted)]">
                views
              </span>
            </p>
            <a
              href={youtubeWatchUrl(COSMIC_TOP_VIDEO.id)}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-inverse)] transition-transform hover:scale-[1.03]"
            >
              <Play className="h-4 w-4" fill="currentColor" aria-hidden />
              Watch on YouTube
            </a>
          </div>
        </div>
      </div>

      {/* Reel */}
      <div className="border-t border-[var(--global-border)] p-5 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h4 className="font-[family-name:var(--font-body)] text-sm font-semibold normal-case tracking-normal text-[var(--global-text)]">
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
