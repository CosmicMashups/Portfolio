import type { ProjectId } from '@/config/project.types'

export type ShotKind = 'desk' | 'phone' | 'pos'

export interface TrackShot {
  src: string
  /** Larger version for the viewer's zoom; absent when no source was available. */
  full?: string
  caption: string
  kind: ShotKind
  w: number
  h: number
}

export interface TrackChapter {
  /** One short line; the case study carries the detail. */
  brief: string
  /** Lead frame; null renders the typographic placeholder plate. */
  lead: TrackShot | null
  /** Up to two supporting frames. */
  support: TrackShot[]
  /** Registry metric labels to show in the optional metric frame (max 2). */
  metricLabels?: string[]
}

const urls = import.meta.glob('../assets/shots/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const fullUrls = import.meta.glob('../assets/shots-full/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

function shot(
  project: string,
  file: string,
  caption: string,
  kind: ShotKind,
  w: number,
  h: number,
): TrackShot {
  const key = `../assets/shots/${project}/${project}-${file}.webp`
  const src = urls[key]
  if (!src) throw new Error(`Missing track screenshot: ${key}`)
  const full = fullUrls[`../assets/shots-full/${project}/${project}-${file}.webp`]
  return { src, full, caption, kind, w, h }
}

const D = (p: string, f: string, c: string) => shot(p, f, c, 'desk', 1600, 1000)
const P = (p: string, f: string, c: string, w: number) => shot(p, f, c, 'phone', w, 1400)
const T = (p: string, f: string, c: string) => shot(p, f, c, 'pos', 1600, 1200)

/** Order of chapters along the home-page track (owner-set 2026-12-17). */
export const TRACK_ORDER: ProjectId[] = [
  'expens_io_business',
  'pocketpt',
  'purch_io',
  'schedul_io',
  'ledg_io',
  'mashhub',
  'payrollph',
  'sell_io',
  'arimarket',
  'expens_io',
  'registrar',
]

/**
 * Logo "explosion" around the opening title: x and y are percentages of the opening panel,
 * size is in vw (so the burst scales with the stage), rot is the resting tilt in degrees.
 */
export const TRACK_BURST: Record<ProjectId, { x: number; y: number; size: number; rot: number }> = {
  expens_io_business: { x: 13, y: 24, size: 6.4, rot: -12 },
  pocketpt: { x: 27, y: 74, size: 4.2, rot: 9 },
  purch_io: { x: 19, y: 48, size: 3.3, rot: -7 },
  schedul_io: { x: 38, y: 15, size: 3.6, rot: 14 },
  ledg_io: { x: 62, y: 13, size: 5.2, rot: -8 },
  mashhub: { x: 85, y: 27, size: 7, rot: 11 },
  payrollph: { x: 89, y: 50, size: 3.7, rot: -15 },
  sell_io: { x: 90, y: 74, size: 4.6, rot: 7 },
  arimarket: { x: 66, y: 83, size: 5.8, rot: -10 },
  expens_io: { x: 44, y: 87, size: 3.2, rot: 18 },
  registrar: { x: 8, y: 68, size: 4.9, rot: -5 },
}

export const TRACK_CHAPTERS: Partial<Record<ProjectId, TrackChapter>> = {
  ledg_io: {
    brief: 'A double-entry ledger that can prove its books were never changed.',
    lead: D('ledg_io', '01-journal-entry-grid', 'Journal entry'),
    support: [
      D('ledg_io', '02-verify-books-intact', 'Verify books'),
      D('ledg_io', '10-tamper-detected', 'Tamper detected'),
    ],
    metricLabels: ['.NET tests', 'Concurrent retries'],
  },
  payrollph: {
    brief: 'Philippine HR and payroll web app, co-developed with a lead developer.',
    lead: D('payrollph', '01-payroll-run-detail', 'Payroll run'),
    support: [
      D('payrollph', '09-employee-my-payslip', 'Employee payslip'),
      D('payrollph', '02-payroll-lifecycle', 'Run lifecycle'),
    ],
    metricLabels: ['Payroll run states'],
  },
  expens_io_business: {
    brief: 'Financial operations and procurement ERP for construction companies.',
    lead: D('expens_io_business', '01-dashboard', 'Dashboard'),
    support: [
      D('expens_io_business', '02-approvals', 'Approvals'),
      D('expens_io_business', '08-purchase-order', 'Purchase order'),
    ],
    metricLabels: ['Route screens', 'SQL migrations'],
  },
  pocketpt: {
    brief: 'AI-guided rehabilitation with pose-aware feedback.',
    lead: P('pocketpt', '01-pose-session-skeleton', 'Pose session', 630),
    support: [
      P('pocketpt', '02-dashboard-today', 'Today', 630),
      P('pocketpt', '03-clinical-report', 'Clinical report', 630),
    ],
    metricLabels: ['Pose Estimation Accuracy', 'Pain Recognition Accuracy'],
  },
  purch_io: {
    brief: 'Offline-resilient, multi-vertical POS for Philippine SMEs.',
    lead: T('purch_io', '02-checkout-senior-pwd', 'Checkout'),
    support: [
      T('purch_io', '08-offline-banner', 'Offline mode'),
      T('purch_io', '05-item-variant-matrix', 'Variant matrix'),
    ],
    metricLabels: ['Pricing models'],
  },
  schedul_io: {
    brief: 'Clinic booking, check-in and queueing for patients, staff and doctors.',
    lead: D('schedul_io', '01-staff-calendar', 'Staff calendar'),
    support: [
      D('schedul_io', '08-patient-slot-picker', 'Patient slot picker'),
      D('schedul_io', '03-staff-queue', 'Staff queue'),
    ],
    metricLabels: ['Role-scoped frontends'],
  },
  sell_io: {
    brief: 'Stock-aware self-service kiosk with an offline-resilient edge.',
    lead: D('sell_io', '05-kiosk-home', 'Kiosk home'),
    support: [
      D('sell_io', '03-qrph-payment', 'QRPH payment'),
      D('sell_io', '08-stock-sync-after', 'Stock sync'),
    ],
  },
  mashhub: {
    brief: 'Harmonic intelligence for mashup and mix workflows.',
    lead: D('mashhub', '01-suggestions-dark', 'Suggestions'),
    support: [
      D('mashhub', '04-harmonic-wheel', 'Harmonic wheel'),
      P('mashhub', '08-mobile-library', 'Mobile library', 647),
    ],
  },
  arimarket: {
    brief: 'ARIMA commodity forecasts on LAMP, with a Python ML pipeline.',
    lead: D('arimarket', '01-dashboard-tomato', 'Forecast dashboard'),
    support: [
      D('arimarket', '03-home', 'Home'),
      D('arimarket', '05-dashboard-tomato-dark', 'Dark dashboard'),
    ],
  },
  expens_io: {
    brief: 'Cross-platform finance tracking with AI-assisted insights.',
    lead: D('expens_io', '08-desktop-dashboard', 'Desktop dashboard'),
    support: [
      P('expens_io', '01-dashboard', 'Mobile dashboard', 647),
      P('expens_io', '03-reports', 'Reports', 647),
    ],
  },
  registrar: {
    brief: 'A school registrar portal built at age 15.',
    lead: D('registrar', '01-admin-requests', 'Admin requests'),
    support: [
      D('registrar', '06-status-after', 'Status updated'),
      D('registrar', '03-client-dashboard', 'Client dashboard'),
    ],
    metricLabels: ['Document types'],
  },
}
