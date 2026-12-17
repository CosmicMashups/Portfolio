/**
 * Snapshot of the CosmicMashups YouTube channel, read from the public channel and
 * #PersonalBest playlist pages on 2026-12-17. YouTube rounds public counts, and these
 * numbers do not update on their own: edit this file (and `asOf`) to refresh them.
 */
export const COSMIC_CHANNEL = {
  name: 'CosmicMashups',
  handle: '@CosmicMashups',
  url: 'https://www.youtube.com/@CosmicMashups',
  asOf: 'Dec 2026',
  subscribers: '79.5K',
  videos: '857',
  playlistId: 'PLBEulYRpIfe5M75Bvhdi8x0GDT8-IHoCW',
  playlistName: '#PersonalBest',
  playlistVideos: 29,
} as const

export type CosmicVideo = {
  id: string
  title: string
  views: string
  duration: string
}

/** Most viewed video on the channel. */
export const COSMIC_TOP_VIDEO: CosmicVideo = {
  id: 'zf8hXUUkVOs',
  title: 'IDOL x Bling-Bang-Bang-Born (Full Ver.)',
  views: '14M',
  duration: '4:07',
}

/** Next eight videos of the #PersonalBest playlist, in playlist (view-count) order. */
export const COSMIC_REEL: CosmicVideo[] = [
  { id: 'SJPHaJFeZhY', title: 'falling cardigan', views: '4.1M', duration: '4:32' },
  { id: 'ON8xpczPZAU', title: 'Decade Animash (2010 - 2022)', views: '713K', duration: '30:10' },
  { id: 'sAbzXPOGtNY', title: '2022 Animash: A Year-End Megamix', views: '287K', duration: '24:15' },
  { id: 'sxeGzCabzW8', title: 'How You Like That x Feel Special', views: '209K', duration: '3:30' },
  { id: 'l1H6BTZ1HzY', title: 'BLACKPINK: The Megamix (2016 - 2022)', views: '195K', duration: '17:21' },
  { id: '5Q9Jx_ybeYU', title: 'Mid-Year Animash 2022', views: '127K', duration: '19:32' },
  { id: 'zPSA2yNOg28', title: 'Winter Animash 2021', views: '95K', duration: '11:04' },
  { id: 'O-CJ6bW0Na4', title: 'Winter Animash 2024', views: '85K', duration: '14:30' },
]

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
export const youtubeWatchUrl = (id: string) =>
  `https://www.youtube.com/watch?v=${id}&list=${COSMIC_CHANNEL.playlistId}`
export const youtubeEmbedUrl = (id: string) =>
  `https://www.youtube.com/embed/${id}?list=${COSMIC_CHANNEL.playlistId}&autoplay=1`
