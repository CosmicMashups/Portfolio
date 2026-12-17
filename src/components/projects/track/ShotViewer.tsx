import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, X } from 'lucide-react'
import { useLenis } from '@/app/providers/lenisContext'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { ShotViewerContext, type OpenShotArgs } from './shotViewerContext'
import './shotViewer.css'

const MAX_ZOOM = 4
const MIN_ZOOM = 1
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

interface View {
  s: number
  x: number
  y: number
}

const FIT: View = { s: 1, x: 0, y: 0 }

/** Provides `open()` to the frames and renders the dialog only while one is open. */
export function ShotViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OpenShotArgs | null>(null)
  const open = useCallback((args: OpenShotArgs) => setState(args), [])
  return (
    <ShotViewerContext.Provider value={open}>
      {children}
      {state ? createPortal(<Viewer {...state} onClosed={() => setState(null)} />, document.body) : null}
    </ShotViewerContext.Provider>
  )
}

function Viewer({
  shots,
  index: startIndex,
  title,
  logo,
  origin,
  onClosed,
}: OpenShotArgs & { onClosed: () => void }) {
  const lenis = useLenis()
  const reduce = usePrefersReducedMotion()

  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const view = useRef<View>({ ...FIT })
  const drag = useRef<{ id: number; px: number; py: number; moved: number; sx: number; sy: number } | null>(null)
  const played = useRef(false)
  const closing = useRef(false)

  const [index, setIndex] = useState(startIndex)
  const [dir, setDir] = useState<0 | 1 | -1>(0)
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  const [hiReady, setHiReady] = useState<number | null>(null)
  const [isClosing, setIsClosing] = useState(false)

  const shot = shots[index]
  const hasMany = shots.length > 1

  /** Writes the transform straight to the element: drag and wheel must not wait for React. */
  const applyView = useCallback((next: View, animate: boolean) => {
    const img = imgRef.current
    const stage = stageRef.current
    if (!img || !stage) return
    const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next.s))
    const maxX = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2)
    const maxY = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2)
    const x = s === 1 ? 0 : Math.min(maxX, Math.max(-maxX, next.x))
    const y = s === 1 ? 0 : Math.min(maxY, Math.max(-maxY, next.y))
    view.current = { s, x, y }
    img.style.transition = animate && !reduce ? `transform 260ms ${EASE}` : 'none'
    img.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`
    setZoom((prev) => (Math.abs(prev - s) < 0.001 ? prev : s))
  }, [reduce])

  /** Zooms toward a point so the detail under the cursor stays under the cursor. */
  const zoomAt = useCallback(
    (nextScale: number, clientX: number | null, clientY: number | null, animate: boolean) => {
      const stage = stageRef.current
      if (!stage) return
      const r = stage.getBoundingClientRect()
      const px = (clientX ?? r.left + r.width / 2) - (r.left + r.width / 2)
      const py = (clientY ?? r.top + r.height / 2) - (r.top + r.height / 2)
      const { s, x, y } = view.current
      const ns = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale))
      const k = ns / s
      applyView({ s: ns, x: px - (px - x) * k, y: py - (py - y) * k }, animate)
    },
    [applyView],
  )

  const requestClose = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const root = rootRef.current
    const img = imgRef.current
    if (!root || reduce) {
      onClosed()
      return
    }
    setIsClosing(true)
    const done: Promise<unknown>[] = []
    const duration = 280
    done.push(root.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: 'ease-out', fill: 'forwards' }).finished)
    const src = origin?.querySelector('img') ?? origin
    if (img && src && src.isConnected && index === startIndex) {
      const from = img.getBoundingClientRect()
      const to = src.getBoundingClientRect()
      const onScreen = to.bottom > 0 && to.top < innerHeight && to.right > 0 && to.left < innerWidth
      if (onScreen && from.width > 0) {
        done.push(
          img.animate(
            [
              { transform: img.style.transform || 'none' },
              {
                transform: `translate3d(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${
                  to.top + to.height / 2 - (from.top + from.height / 2)
                }px, 0) scale(${to.width / from.width})`,
              },
            ],
            { duration, easing: EASE, fill: 'forwards' },
          ).finished,
        )
      }
    }
    // A stalled animation clock (throttled tab) must never leave the dialog stuck open.
    const fallback = window.setTimeout(onClosed, duration + 200)
    Promise.allSettled(done).then(() => {
      window.clearTimeout(fallback)
      onClosed()
    })
  }, [index, onClosed, origin, reduce, startIndex])

  const go = useCallback(
    (delta: 1 | -1) => {
      if (!hasMany) return
      setDir(delta)
      setIndex((i) => (i + delta + shots.length) % shots.length)
      view.current = { ...FIT }
      setZoom(1)
    },
    [hasMany, shots.length],
  )

  const jump = (i: number) => {
    if (i === index) return
    setDir(i > index ? 1 : -1)
    setIndex(i)
    view.current = { ...FIT }
    setZoom(1)
  }

  // Fit box: the screenshot's own ratio inside the stage, so swapping in the larger file never shifts layout.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const sw = stage.clientWidth
      const sh = stage.clientHeight
      const ratio = shot.w / shot.h
      let w = sw
      let h = w / ratio
      if (h > sh) {
        h = sh
        w = h * ratio
      }
      setFit((p) => (p && Math.abs(p.w - w) < 0.5 && Math.abs(p.h - h) < 0.5 ? p : { w, h }))
      applyView(view.current, false)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [shot.w, shot.h, applyView])

  // Larger file for zoom: shown only once decoded, so there is no blank frame.
  useEffect(() => {
    if (!shot.full) return
    const probe = new Image()
    probe.onload = () => setHiReady(index)
    probe.src = shot.full
    return () => {
      probe.onload = null
    }
  }, [index, shot.full])

  // Grow out of the clicked frame once the fit size is known.
  useEffect(() => {
    if (!fit || played.current) return
    played.current = true
    const root = rootRef.current
    const img = imgRef.current
    if (!root || !img || reduce) return
    root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
    const src = origin?.querySelector('img') ?? origin
    if (!src) return
    const from = src.getBoundingClientRect()
    const to = img.getBoundingClientRect()
    if (!from.width || !to.width) return
    img.animate(
      [
        {
          transform: `translate3d(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${
            from.top + from.height / 2 - (to.top + to.height / 2)
          }px, 0) scale(${from.width / to.width})`,
        },
        { transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      { duration: 460, easing: EASE },
    )
  }, [fit, origin, reduce])

  // Lock page scroll, own the keyboard, return focus.
  useEffect(() => {
    const root = rootRef.current
    const previous = document.activeElement as HTMLElement | null
    lenis?.stop()
    closeRef.current?.focus({ preventScroll: true })

    const stop = (e: Event) => e.preventDefault()
    root?.addEventListener('touchmove', stop, { passive: false })
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!stageRef.current?.contains(e.target as Node)) return
      const k = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))
      zoomAt(view.current.s * k, e.clientX, e.clientY, false)
    }
    root?.addEventListener('wheel', onWheel, { passive: false })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
      } else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === '+' || e.key === '=') zoomAt(view.current.s * 1.5, null, null, true)
      else if (e.key === '-' || e.key === '_') zoomAt(view.current.s / 1.5, null, null, true)
      else if (e.key === '0') applyView(FIT, true)
      else if (e.key === 'Tab' && root) {
        const items = [...root.querySelectorAll<HTMLElement>('button:not([disabled])')]
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      root?.removeEventListener('touchmove', stop)
      root?.removeEventListener('wheel', onWheel)
      lenis?.start()
      previous?.focus({ preventScroll: true })
    }
  }, [lenis, go, requestClose, zoomAt, applyView])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    stageRef.current?.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, moved: 0, sx: view.current.x, sy: view.current.y }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    d.moved = Math.max(d.moved, Math.hypot(dx, dy))
    if (view.current.s > 1) applyView({ s: view.current.s, x: d.sx + dx, y: d.sy + dy }, false)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    if (view.current.s === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? 1 : -1)
    } else if (d.moved < 5 && e.target === stageRef.current) {
      requestClose()
    }
  }
  const onDoubleClick = (e: React.MouseEvent) => {
    if (e.target !== imgRef.current) return
    if (view.current.s > 1) applyView(FIT, true)
    else zoomAt(2.5, e.clientX, e.clientY, true)
  }

  const src = hiReady === index && shot.full ? shot.full : shot.src
  const pct = Math.round(zoom * 100)

  return (
    <div
      ref={rootRef}
      className={`sv-root${isClosing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: ${shot.caption}`}
    >
      <header className="sv-top">
        <div className="sv-id">
          {logo ? <img className="sv-logo" src={logo} alt="" width={28} height={28} draggable={false} /> : null}
          <div className="sv-id-text">
            <span className="sv-title">{title}</span>
            <span className="sv-cap">{shot.caption}</span>
          </div>
        </div>
        <div className="sv-tools">
          <div className="sv-zoom" role="group" aria-label="Zoom">
            <button type="button" className="sv-btn" onClick={() => zoomAt(view.current.s / 1.5, null, null, true)} disabled={zoom <= MIN_ZOOM} aria-label="Zoom out">
              <Minus size={16} aria-hidden />
            </button>
            <span className="sv-pct" aria-live="polite">{pct}%</span>
            <button type="button" className="sv-btn" onClick={() => zoomAt(view.current.s * 1.5, null, null, true)} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in">
              <Plus size={16} aria-hidden />
            </button>
            <button type="button" className="sv-btn" onClick={() => applyView(FIT, true)} disabled={zoom === 1} aria-label="Fit to screen">
              <Maximize2 size={15} aria-hidden />
            </button>
          </div>
          <button ref={closeRef} type="button" className="sv-btn sv-close" onClick={requestClose} aria-label="Close viewer">
            <X size={18} aria-hidden />
          </button>
        </div>
      </header>

      <div
        ref={stageRef}
        className={`sv-stage${zoom > 1 ? ' is-zoomed' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onDoubleClick={onDoubleClick}
      >
        <div key={index} className={`sv-slide${dir === 1 ? ' from-right' : dir === -1 ? ' from-left' : ''}`}>
          <img
            ref={imgRef}
            className="sv-img"
            src={src}
            alt={`${title}: ${shot.caption}`}
            draggable={false}
            style={fit ? { width: fit.w, height: fit.h } : { opacity: 0 }}
          />
        </div>
      </div>

      {hasMany ? (
        <>
          <button type="button" className="sv-btn sv-nav sv-prev" onClick={() => go(-1)} aria-label="Previous screenshot">
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button type="button" className="sv-btn sv-nav sv-next" onClick={() => go(1)} aria-label="Next screenshot">
            <ChevronRight size={22} aria-hidden />
          </button>
        </>
      ) : null}

      <footer className="sv-bottom">
        <p className="sv-hint" aria-hidden>
          Scroll to zoom / Drag to pan / Double-click to magnify
        </p>
        {hasMany ? (
          <div className="sv-thumbs" role="group" aria-label="Screenshots">
            {shots.map((s, i) => (
              <button
                key={s.src}
                type="button"
                className="sv-thumb"
                aria-label={`Show ${s.caption}`}
                aria-current={i === index}
                onClick={() => jump(i)}
              >
                <img src={s.src} alt="" draggable={false} />
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <p className="sv-count">
          {String(index + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </p>
      </footer>
    </div>
  )
}
