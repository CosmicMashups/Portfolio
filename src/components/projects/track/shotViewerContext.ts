import { createContext, useContext } from 'react'
import type { TrackShot } from '@/config/projectTrack'

export interface OpenShotArgs {
  /** Every screenshot of the project, in chapter order. */
  shots: TrackShot[]
  index: number
  title: string
  logo?: string
  /** The clicked frame, so the viewer can grow out of it and return to it. */
  origin?: HTMLElement | null
}

export const ShotViewerContext = createContext<(args: OpenShotArgs) => void>(() => {})

export function useShotViewer() {
  return useContext(ShotViewerContext)
}
