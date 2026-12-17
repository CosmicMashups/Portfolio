import type { ProjectId } from '@/config/project.types'

export interface ImpactMilestone {
  projectId: ProjectId
  year: string
  impact: string
  metrics: { label: string; value: string }[]
}

/** Curated milestones; titles align with registry entries. */
export const IMPACT_MILESTONES: ImpactMilestone[] = [
  {
    projectId: 'ledg_io',
    year: 'Nov–Dec 2026',
    impact:
      'Multi-company double-entry accounting system that can prove its books were not changed: ledger rules in PostgreSQL, SHA-256 hash chains, idempotent posting and a drilled backup restore.',
    metrics: [
      { label: 'Idempotency test', value: '100 requests, 1 journal' },
      { label: 'Trial balance', value: '0.39 s at 10M lines (local)' },
      { label: 'Tests', value: '~195 .NET + web' },
    ],
  },
  {
    projectId: 'purch_io',
    year: 'Aug–Oct 2026',
    impact:
      'Config-driven multi-vertical POS platform: single pricing engine adapting to six business verticals with offline-first Drift SQLite sync and BIR-staged compliance.',
    metrics: [
      { label: 'Verticals', value: '6 from 1 codebase' },
      { label: 'Pricing engine', value: '6 item models' },
      { label: 'Offline sync', value: 'Drift + ASP.NET Core' },
    ],
  },
  {
    projectId: 'payrollph',
    year: 'Aug–Sep 2026',
    impact:
      'Co-developed Philippine HRIS and payroll web app: Supabase with Row Level Security instead of a custom server, database-backed leave, a public filing page and CSV import, plus payroll and leave-credit fixes.',
    metrics: [
      { label: 'Role', value: 'Co-developer' },
      { label: 'Backend', value: 'Supabase + RLS' },
      { label: 'Frontend', value: 'Vue 3 + TypeScript' },
    ],
  },
  {
    projectId: 'schedul_io',
    year: 'Aug–Sep 2026',
    impact: 'Multi-tenant clinic access platform: three role-scoped SPAs over one Spring Boot API, with tenant isolation enforced at the persistence layer.',
    metrics: [
      { label: 'Build milestones', value: '9' },
      { label: 'Frontends', value: '3 role-scoped SPAs' },
    ],
  },
  {
    projectId: 'sell_io',
    year: 'Jul–Aug 2026',
    impact:
      'Stock-aware self-service kiosk & POS architecture: append-only inventory ledger, 5-minute atomic TTL reservations, and edge-first SQLite offline sync for high-volume apparel retail.',
    metrics: [
      { label: 'Sync latency', value: '<100ms SignalR' },
      { label: 'Reservation lock', value: '5-min TTL' },
      { label: 'Architecture', value: 'Edge-first .NET 8' },
    ],
  },
  {
    projectId: 'expens_io_business',
    year: 'Jun–Aug 2026',
    impact: 'Enterprise procurement ERP replacing four Excel workbooks, with Row Level Security as the real authorization boundary, not just UI gating.',
    metrics: [
      { label: 'Route screens', value: '37' },
      { label: 'User roles', value: '12' },
    ],
  },
  {
    projectId: 'mashhub',
    year: 'Jan–Mar 2026',
    impact: 'Creative metadata workspace: fuzzy search, harmonic graphs, and honest weight controls for DJs.',
    metrics: [
      { label: 'Workflow', value: 'Analysis + sequencing' },
      { label: 'Trust pattern', value: 'Exposed rule weights' },
    ],
  },
  {
    projectId: 'pocketpt',
    year: 'Feb–Nov 2025',
    impact: 'Cross-platform rehab tooling with on-device inference and evaluation surfaces tied to clinical UX.',
    metrics: [
      { label: 'Pose guidance', value: 'On-device TFLite' },
      { label: 'Pose accuracy', value: '85.4% (val)' },
    ],
  },
  {
    projectId: 'expens_io',
    year: 'Jun–Aug 2025',
    impact: 'Cross-platform finance tracking with local-first trust: insights never replace raw ledger truth.',
    metrics: [
      { label: 'Surfaces', value: 'Flutter multi-target' },
      { label: 'Sync', value: 'Firebase-ready' },
    ],
  },
  {
    projectId: 'arimarket',
    year: 'Sep–Dec 2024',
    impact: 'Commodity forecasting dashboard with uncertainty-forward metrics and regime-aware storytelling.',
    metrics: [
      { label: 'Best MAE (rice)', value: '0.388' },
      { label: 'Coverage', value: '20+ commodities' },
    ],
  },
  {
    projectId: 'registrar',
    year: 'Oct 2018–Mar 2019',
    impact: 'Shipped a dual-portal registrar system with parameterized SQL and discrete status scripts, thesis-defended.',
    metrics: [
      { label: 'Document pipelines', value: '7 types' },
      { label: 'Portals', value: '2 roles' },
    ],
  },
]
