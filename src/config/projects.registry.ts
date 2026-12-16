import type { ProjectId, VizKind } from './project.types'
import bgMashHub from '@/assets/background/mashhub.jpg'
import bgPocketPt from '@/assets/background/pocketpt.jpg'
import bgAriMarket from '@/assets/background/arimarket.jpg'
import bgExpensIo from '@/assets/background/expens_io.jpg'
import bgRegistrar from '@/assets/background/registrar.jpg'
import bgExpensIoBusiness from '@/assets/background/expens_io_business.jpg'
import bgSchedulIo from '@/assets/background/schedul_io.jpg'
import bgSellIo from '@/assets/background/sell_io.jpg'
import bgPurchIo from '@/assets/background/purch_io.jpg'
import bgLedgIo from '@/assets/background/ledg_io.svg'
import bgPayrollPh from '@/assets/background/payrollph.svg'

export type { ProjectId, VizKind }

export interface StackItem {
  name: string
  reason: string
}

export interface EngineeringDecision {
  title: string
  detail: string
}

export interface ProjectEntry {
  id: ProjectId
  slug: string
  title: string
  tagline: string
  personalHook: string
  repoUrl?: string
  /** Public deployed app (GitHub Pages, etc.) */
  liveUrl?: string
  /** Overrides the default 'Live site' link label (for example a staging deployment). */
  liveLabel?: string
  complexity: 'high' | 'medium' | 'low'
  problem: string
  solution: string
  challenge: string
  outcome: string
  lessonsLearned: string[]
  techDeep: {
    architecture: string
    keyDecisions: string[]
    tradeoffs: string
  }
  decisions: EngineeringDecision[]
  architectureSummary: string
  technicalNotes?: string
  stack: StackItem[]
  skillIds: string[]
  viz: VizKind
  /** Feature-section hero image (drop into /public or /src/assets and point here); falls back to a placeholder. */
  imageUrl?: string
  /**
   * Optional gallery image set for the home-page Projects showcase — when present, the
   * gallery card hover-cycles through these instead of showing a single static image.
   * Falls back to `[imageUrl]` when absent, so existing single-image projects need no changes.
   */
  images?: string[]
  metrics?: {
    label: string
    value: number
    suffix: string
    description: string
  }[]
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'ledg_io',
    slug: 'ledg-io',
    title: 'Ledg.io',
    tagline: 'A double-entry accounting system that can prove its books were not changed',
    personalHook:
      'Accountants need books that cannot be silently altered, can be verified, and can be recovered — so the rules live in PostgreSQL, not in application code that might be wrong.',
    liveUrl: 'https://ledg-staging.vercel.app/',
    liveLabel: 'Staging demo',
    complexity: 'high',
    problem:
      'Accounting records must stay correct even when application code is wrong, a privileged user could alter history, a retried request could book twice, and a backup is only useful if it actually restores.',
    solution:
      'A multi-company, double-entry web application on ASP.NET Core 8 and PostgreSQL. Balance, immutability and period rules are enforced by database triggers and functions, journals and audit events are linked by SHA-256 hash chains, and writes are made retry-safe with idempotency keys.',
    challenge:
      'Making tampering detectable even for someone with database access, while keeping reports fast at volume and keeping keyboard-driven journal entry quick for accountants.',
    outcome:
      'A working system with 49 API routes, 19 forward-only migrations and about 195 .NET tests run against real PostgreSQL, plus Vitest and Playwright suites, a drilled encrypted backup restore, and a staging deployment.',
    lessonsLearned: [
      'A test caught an incomplete privilege fix: the setting changed in one migration did not remove the global default, and a follow-up migration fixed it.',
      'Copying the date onto journal lines with a composite foreign key improved performance and also stopped an owner editing a journal date.',
      'The restore drill found a real setup problem: the backup job must not try to create its bucket when its key is limited to one bucket.',
      'Measuring before choosing: the first reporting design missed its 2-second target at 3.3 million lines per company, so the schema changed before the API was built.',
    ],
    techDeep: {
      architecture:
        'React 19 client (generated from an OpenAPI description) → ASP.NET Core 8 API with explicit SQL via Npgsql → PostgreSQL holding the accounting rules. Supabase proves identity and stores private documents; scheduled jobs run as commands of the same container image and write encrypted backups and digests to an off-site vault.',
      keyDecisions: [
        'Rules that protect the ledger live in SQL; workflow and permissions live in C#',
        'SHA-256 hash chains over journals and audit events, with digests stored outside the database',
        'Idempotency keys stored in the database so a retried request cannot book twice',
        'Forward-only SQL migrations with checksummed applied files',
      ],
      tradeoffs:
        'One modular monolith in one container, a separate database and sign-in project per deployment, and no ORM trade some convenience for isolation and a single authoritative history.',
    },
    decisions: [
      {
        title: 'Ledger rules in PostgreSQL',
        detail:
          'Balance, immutability and period rules are triggers and functions, so invariants hold whatever calls the database. Posted journals are never edited; corrections reverse and replace.',
      },
      {
        title: 'Tamper-evident hash chains',
        detail:
          'Altering a posted or audit row breaks verification. Removing the newest entry is caught only by comparing with a digest saved outside the database at period close.',
      },
      {
        title: 'Retry-safe posting',
        detail:
          'Idempotency keys are stored in the database. A test sends 100 identical concurrent requests and checks that exactly one journal is created.',
      },
    ],
    architectureSummary:
      'React client → ASP.NET Core 8 API → PostgreSQL (rules enforced here); Supabase Auth and Storage; scheduled jobs from the same image write encrypted backups and digests to an off-site vault.',
    technicalNotes:
      'Figures counted on the main branch on 2026-12-16. Performance numbers are from a local Docker benchmark, not a hosted server. A staging deployment is linked; there is no claim of production use.',
    stack: [
      { name: 'C# · ASP.NET Core 8 · Npgsql', reason: 'Explicit SQL with no ORM, so every statement against the ledger is visible and reviewable.' },
      { name: 'PostgreSQL', reason: 'Constraints, triggers, functions and role privileges carry the accounting invariants.' },
      { name: 'React 19 · TypeScript · Vite · Tailwind CSS', reason: 'Typed client generated from the API description so it cannot drift from the server.' },
      { name: 'React Aria Components · GSAP', reason: 'Accessible keyboard-driven entry and restrained motion.' },
      { name: 'Supabase Auth (TOTP) · Storage', reason: 'Identity proof and private document storage, with Ledg keeping its own users and roles.' },
      { name: 'xUnit · Vitest · Playwright · axe', reason: 'Tests against real PostgreSQL, plus accessibility checks aimed at WCAG 2.2 AA.' },
      { name: 'Docker · GitHub Actions', reason: 'One image, tests, a nightly job and a tagged release workflow.' },
    ],
    skillIds: ['csharp-dotnet', 'postgresql', 'react', 'ts', 'tailwind', 'vite', 'git'],
    viz: 'none',
    imageUrl: bgLedgIo,
    metrics: [
      { label: 'API routes', value: 49, suffix: '', description: 'Routes under /api' },
      { label: 'Migrations', value: 19, suffix: '', description: 'Forward-only SQL migrations' },
      { label: '.NET tests', value: 195, suffix: '', description: 'About 195, run against real PostgreSQL' },
      { label: 'Concurrent retries', value: 100, suffix: '', description: 'Identical requests create one journal (test E5)' },
    ],
  },
  {
    id: 'payrollph',
    slug: 'payrollph',
    title: 'PayrollPH',
    tagline: 'Philippine HR information system and payroll web app, co-developed with a lead developer',
    personalHook:
      'Payroll is a place where a small logic error changes someone\'s pay — so the rules were pushed into the database with Row Level Security instead of a custom server.',
    complexity: 'high',
    problem:
      'Philippine workplaces need employee records, semi-monthly payroll, statutory contributions, leave with multi-step approvals, overtime and deductions in one place, with employees seeing only what they should.',
    solution:
      'A Vue 3 and TypeScript single-page app talking directly to Supabase, with authorization enforced in the database through Row Level Security and SECURITY DEFINER functions, and no custom application server. Deployed for a client; there is no public demo.',
    challenge:
      'Keeping pay-affecting rules correct — duplicate deduction carryovers, closed loans still being deducted, leave-credit rules — while moving from a prototype with a separate backend to direct, database-enforced access.',
    outcome:
      'A deployed HRIS and payroll system covering payroll runs with a draft, posted, released or voided lifecycle, leave workflows, deductions, and employee self-service. Co-developed: my part is listed separately on the case study.',
    lessonsLearned: [
      'Requests that fire before the auth session is restored load empty data, so data fetching has to wait for the session.',
      'Column-level grants do not automatically cover newly added settings, which shows up as a recurring permission-denied error.',
      'Where a small rule error changes pay, fixes need to be traced to a specific rule, such as the cap on damage deductions, not patched around.',
    ],
    techDeep: {
      architecture:
        'Vue 3 (TSX, Composition API) single-page app with Pinia and Vue Router → Supabase JS client → PostgreSQL with Row Level Security and SECURITY DEFINER functions; Supabase Auth and private Storage for 201-file documents; hosted on Cloudflare Pages.',
      keyDecisions: [
        'No custom application server: the frontend calls Supabase directly and the database enforces authorization',
        'Payroll runs stored in the database with role-gated operations instead of browser storage',
        'Numbered SQL migrations for schema history',
      ],
      tradeoffs:
        'Putting authorization in the database removes a server layer but makes policy and grant mistakes the main failure mode. There are no automated tests.',
    },
    decisions: [
      {
        title: 'Direct Supabase access, no custom backend',
        detail:
          'An earlier prototype used serverless API functions; the frontend was refactored to call Supabase directly and the separate backend was removed.',
      },
      {
        title: 'Authorization in the database',
        detail:
          'Row Level Security and SECURITY DEFINER functions decide who can read and change payroll, leave and employee records, rather than the UI.',
      },
      {
        title: 'Payroll lifecycle in the database',
        detail:
          'Payroll runs move through draft, posted, released and voided, and only released payslips are visible to employees.',
      },
    ],
    architectureSummary:
      'Vue 3 SPA → Supabase (PostgreSQL with Row Level Security and SECURITY DEFINER functions, Auth, Storage) → hosted on Cloudflare Pages; no custom application server.',
    technicalNotes:
      'Project description reflects the whole system; the case study separates the lead developer\'s work from mine. Contributions are amounts entered by HR, not computed from official rate tables. No 13th month pay, no automated tests.',
    stack: [
      { name: 'Vue 3 · TypeScript · Vite', reason: 'Composition API with TSX for a typed single-page client.' },
      { name: 'Pinia · Vue Router', reason: 'Client state and routing for role-based screens.' },
      { name: 'Supabase (PostgreSQL, Auth, Storage)', reason: 'Database, sign-in and private document storage without a custom server.' },
      { name: 'Row Level Security · SECURITY DEFINER RPCs', reason: 'Authorization enforced where the data lives.' },
      { name: 'ExcelJS · pdfmake', reason: 'Excel and PDF exports such as leave forms and DTR.' },
      { name: 'Cloudflare Pages', reason: 'Hosting for the single-page app.' },
    ],
    skillIds: ['vue', 'ts', 'supabase', 'postgresql', 'vite', 'git'],
    viz: 'none',
    imageUrl: bgPayrollPh,
    metrics: [
      { label: 'Payroll run states', value: 4, suffix: '', description: 'Draft, posted, released, voided' },
      { label: 'User roles', value: 3, suffix: '', description: 'HR/Admin, Manager, Employee' },
      { label: 'Contribution types', value: 3, suffix: '', description: 'SSS, PhilHealth, Pag-IBIG' },
      { label: 'Deduction types', value: 4, suffix: '', description: 'Utility bills, cash advances, loans, other' },
    ],
  },
  {
    id: 'expens_io_business',
    slug: 'expens-io-business',
    title: 'Expens.io Business',
    tagline: 'Enterprise financial operations and procurement ERP for construction companies',
    personalHook:
      'Four legacy Excel workbooks were the entire financial backbone of a construction company — this replaced all of them with one auditable system.',
    complexity: 'high',
    problem:
      'Daily expenses, project expenses, payroll, and project monitoring lived in four disconnected Excel workbooks with no procurement pipeline, no inventory tracking, and no audit trail — just formulas one wrong keystroke away from breaking.',
    solution:
      'A single React SPA backed by Supabase (PostgreSQL, Auth, Storage) that keeps Excel-parity finance registers while adding a full procure-to-pay pipeline: material request → requisition → canvassing → purchase order → goods receipt, with RLS enforcing every permission server-side, not just in the UI.',
    challenge:
      'Enterprise-grade authorization and auditability had to be real, not cosmetic — a hidden button is not access control, so every rule that matters lives in PostgreSQL RLS policies and RPCs, not component state.',
    outcome:
      'Shipped a 37-page, 12-role ERP covering finance, procurement, inventory, suppliers, assets, and OCR document intake, with Row Level Security as the actual enforcement boundary behind every screen.',
    lessonsLearned: [
      'UI permission checks are a UX layer, never a security boundary — RLS and RPC-side checks are what actually holds.',
      'A domain event bus (or in this case, direct RPC + trigger chaining) keeps derived state like PMR cost snapshots correct without services reaching into each other.',
      'Migrating four spreadsheets into one schema forces you to name the business rules that used to live only in someone\'s head.',
    ],
    techDeep: {
      architecture:
        'React 19 SPA (Vite, no SSR) → Pages → Hooks (TanStack Query) → Services → Supabase JS client → PostgreSQL with Row Level Security, triggers, and RPC functions as the real authorization and business-rule boundary.',
      keyDecisions: [
        'RLS as the enforcement boundary — PermissionGuard/useRole improve UX only, never gate real access',
        'Procure-to-pay as first-class domain: MRF → PRF → Canvassing → PO → Receipt, each stage its own table set',
        'No Edge Functions — trusted business rules live in SQL (RLS, triggers, RPC), not serverless TypeScript',
      ],
      tradeoffs:
        'Pushing business logic into Postgres (triggers, RPC) trades some debuggability in TypeScript for guarantees that can\'t be bypassed by a direct API call — worth it once auditability is a requirement, not a nice-to-have.',
    },
    decisions: [
      {
        title: 'RLS over UI gating',
        detail:
          'PermissionGuard and useRole exist purely for UX (hiding a button, redirecting to /access-denied) — the actual authorization boundary is PostgreSQL RLS policies and RPC-side role checks, so a direct Supabase API call is bound by the same rules as the UI.',
      },
      {
        title: 'Excel parity before net-new scope',
        detail:
          'The four legacy workbooks (Daily Expenses, Project Expenses, Payroll, Monitoring) were modeled 1:1 into the schema before the greenfield procure-to-pay, inventory, and supplier modules were layered on top — migration risk stayed isolated from new feature risk.',
      },
    ],
    architectureSummary:
      'Pages → Hooks (TanStack Query) → Services → Supabase client → PostgreSQL with RLS/triggers/RPC as the enforcement layer; 163+ Flyway-style numbered migrations track schema evolution from Excel parity through full procure-to-pay.',
    technicalNotes:
      'Reference doc: docs/projects/expens_io_business_system.md. Dashboard KPIs, procurement pipeline, and inventory movements all derive from RPC functions (get_dashboard_summary, get_project_cost_breakdown) rather than client-side aggregation, so numbers match regardless of which screen reads them.',
    stack: [
      { name: 'React 19 + TypeScript + Vite', reason: 'Client-rendered SPA — no Next.js, no custom Node API server in production; Node only runs dev/build/test.' },
      { name: 'Supabase (PostgreSQL + Auth + RLS + Storage)', reason: 'Hosted Postgres with Row Level Security as the real authorization boundary, plus invite-only auth and private storage buckets for receipts/OCR.' },
      { name: 'TanStack Query + Zustand', reason: 'Server-state caching/invalidation per entity, with small in-memory stores for session and UI state.' },
      { name: 'React Hook Form + Zod', reason: 'Typed form validation shared between UI and the schemas that mirror database constraints.' },
      { name: 'Recharts + Reaviz', reason: 'Dashboard KPI and procurement pipeline charts inside a themed ChartWrapper.' },
    ],
    skillIds: ['react', 'ts', 'tailwind', 'supabase', 'postgresql', 'vite', 'git'],
    viz: 'none',
    imageUrl: bgExpensIoBusiness,
    metrics: [
      { label: 'Route screens', value: 37, suffix: '', description: 'Feature-folder pages across finance, procurement, inventory, and admin.' },
      { label: 'User roles', value: 12, suffix: '', description: 'Granular RolePermissions flags per role, enforced server-side.' },
      { label: 'Legacy workbooks replaced', value: 4, suffix: '', description: 'Daily Expenses, Project Expenses, Payroll, and Monitoring — migrated, not just mirrored.' },
      { label: 'SQL migrations', value: 163, suffix: '+', description: 'Numbered, forward-only schema evolution from Excel parity to full procure-to-pay.' },
    ],
  },
  {
    id: 'pocketpt',
    slug: 'pocketpt',
    title: 'PocketPT',
    tagline: 'AI-guided rehabilitation with pose-aware feedback',
    personalHook: "Built so a friend's injury had somewhere better to go than a Google search.",
    repoUrl: 'https://github.com/CosmicMashups/PocketPT',
    liveUrl: 'https://cosmicmashups.github.io/PocketPT/',
    complexity: 'high',
    problem:
      'Patients need trustworthy guidance at home; the interface must reduce cognitive load while surfacing safety signals from ML outputs.',
    solution:
      'A cross-platform flow that foregrounds assessments, surfaces on-device pose and form feedback with calm maroon accents, and separates “today” from longitudinal history.',
    challenge: 'Delivering safe guidance with limited therapist access and uneven connectivity.',
    outcome: 'Shipped a thesis-grade rehab experience that prioritizes risk clarity and at-home usability.',
    lessonsLearned: [
      'The CNN-LSTM hybrid underperformed a standalone CNN in our data regime.',
      'Clinical UX must reduce anxiety first, then optimize speed.',
    ],
    techDeep: {
      architecture: 'Mobile app + inference pipeline + sync logs + clinician-facing reports.',
      keyDecisions: ['Optimize for offline operation', 'Separate urgent feedback from historical trends'],
      tradeoffs: 'Slightly heavier local compute for better responsiveness and trust.',
    },
    decisions: [
      {
        title: 'Clinical spacing over density',
        detail:
          'Generous padding and larger tap targets trade information density for motor accessibility and reduced anxiety during exercise.',
      },
      {
        title: 'Gradient semantics for risk',
        detail:
          'Pose-driven form feedback and alert states reuse green→amber→red encodings consistently so users never relearn metaphors per screen.',
      },
    ],
    architectureSummary:
      'On-device inference where possible → synchronized logs → clinician-friendly summaries; the portfolio view mirrors the app’s separation of urgent vs historical.',
    technicalNotes:
      'Classification reports and matrices in Technical View map directly to model evaluation exports for reproducibility.',
    stack: [
      { name: 'Flutter / Dart', reason: 'Single codebase for mobile-first rehab flows with strong animation support.' },
      { name: 'TensorFlow Lite / on-device ML', reason: 'Low-latency pose estimation with offline-first constraints.' },
      { name: 'SQLite / local persistence', reason: 'Resilient journaling when connectivity is intermittent.' },
    ],
    skillIds: ['flutter', 'dart', 'python', 'cv', 'sqlite'],
    viz: 'pocketpt',
    imageUrl: bgPocketPt,
    metrics: [
      { label: 'Pose Estimation Accuracy', value: 85.4, suffix: '%', description: 'Reliable form guidance' },
      { label: 'mAP@0.5', value: 87.8, suffix: '%', description: 'Detection quality across categories' },
      { label: 'Pain Recognition Accuracy', value: 99.46, suffix: '%', description: 'High-confidence classification' },
      { label: 'Severe Pain Recall', value: 100, suffix: '%', description: 'Zero severe misses in tests' },
    ],
  },
  {
    id: 'purch_io',
    slug: 'purch-io',
    title: 'Purch.io',
    tagline: 'Config-driven, offline-resilient multi-vertical POS for Philippine SMEs',
    personalHook:
      'Off-the-shelf POS software forces cafés, groceries, and service shops into separate code forks — this replaces all of them with one pricing-engine configuration layer.',
    repoUrl: 'https://github.com/CosmicMashups/Purch.io',
    liveUrl: 'https://cosmicmashups.github.io/Purch.io/',
    complexity: 'high',
    problem:
      'Off-the-shelf POS software for Philippine SMEs is either too generic or too expensive and rigid, fails during frequent internet outages, and lacks native compliance for BIR receipting and Senior/PWD discount automation.',
    solution:
      'A single Flutter (Dart) + ASP.NET Core Minimal API codebase that adapts its pricing engine and UI to retail, café, grocery, convenience, department-store, and service verticals via a data-driven pricing_type configuration layer and an offline-first Drift (SQLite) sync engine.',
    challenge:
      'Supporting six distinct business verticals without code branching or per-client forks, while guaranteeing zero silent transaction loss during offline network reconciliations.',
    outcome:
      'Shipped a 5-phase multi-vertical POS platform spanning Flutter terminals, server-enforced RBAC, sequential BIR receipt auditing, and typed offline queueing with auditable conflict resolution.',
    lessonsLearned: [
      'Protecting the core pricing_type discriminator turns supporting a new business vertical into a config change rather than a code fork.',
      'Offline sync must explicitly cancel and audit conflicting transactions — silent data loss at a cash register is unacceptable.',
      'Designing regulatory constraints (BIR sequential numbers, Senior/PWD 20% discount math) into the schema from Phase 1 eliminates compliance retrofits.',
    ],
    techDeep: {
      architecture:
        'Flutter Client (Riverpod state + Drift SQLite offline write queue) → REST API (JWT + server-enforced role claims) → ASP.NET Core Minimal API (Clean Architecture: Domain → Application → Infrastructure → Api) → PostgreSQL (Supabase multi-tenant via tenant_id).',
      keyDecisions: [
        'Single pricing_type discriminator (unit, weight_volume, bundle, service, combo, variant_matrix) determines UI and cart pricing logic',
        'Offline-first sync via Drift SQLite write queue; conflicts resolved deterministically (later timestamp wins, loser auto-cancelled with audit log entry)',
        'Server-enforced RBAC and full audit log (voids, refunds, discounts, price overrides) baked in from Phase 1',
        'Phased BIR compliance from day one: sequential, gap-auditable receipt numbering and automated Senior/PWD discounts',
      ],
      tradeoffs:
        'Shared database with tenant_id column on every table trades some cross-tenant noise isolation for dramatically lower operating costs and simplified migrations at SME scale.',
    },
    decisions: [
      {
        title: 'Polymorphic pricing_type over per-vertical forks',
        detail:
          'Every catalog item carries a pricing_type field that dictates editor controls and cart pricing logic, letting retail, café, produce, and salon workflows run from the exact same deployed codebase.',
      },
      {
        title: 'Auditable conflict resolution over silent drop',
        detail:
          'When offline registers reconcile, concurrent conflicting sales resolve by client timestamp — losing transactions are auto-cancelled and permanently flagged in the audit log rather than silently overwritten.',
      },
      {
        title: 'Compliance-staged schema from day one',
        detail:
          'Sequential receipt numbering, Senior/PWD VAT-exempt discount math, and device-pairing PIN authentication were modeled into initial migrations to avoid painful compliance rewrites.',
      },
    ],
    architectureSummary:
      'Flutter (Riverpod + Drift SQLite) → ASP.NET Core Minimal API (.NET 8 Clean Architecture) → PostgreSQL (Supabase multi-tenant); 5-phase staged build covering domain isolation, onboarding, catalog/pricing engine, and checkout.',
    technicalNotes:
      'Reference doc: docs/projects/purch_io_system.md. Architecture decisions are preserved as explicit ADRs (EF Core selection, offline sync boundary, BIR receipt format, data-privacy registration).',
    stack: [
      { name: 'Flutter (Dart) + Riverpod', reason: 'Single client codebase across POS terminal, tablet, and kiosk form factors with reactive state.' },
      { name: 'Drift (SQLite) Local Persistence', reason: 'Encrypted local database for offline write queue and cached catalog during network outages.' },
      { name: 'ASP.NET Core Minimal API (C#)', reason: 'Clean layered architecture (Domain → Application → Infrastructure → Api) with fast throughput.' },
      { name: 'PostgreSQL (Supabase Multi-Tenant)', reason: 'Relational core with tenant_id row-level isolation and forward-only Flyway/EF Core migrations.' },
      { name: 'JWT Auth & Server-Enforced RBAC', reason: 'Device PIN pairing, auto-logout on idle, and server-validated role claims.' },
    ],
    skillIds: ['flutter', 'dart', 'sqlite', 'csharp-dotnet', 'postgresql', 'git'],
    viz: 'none',
    imageUrl: bgPurchIo,
    metrics: [
      { label: 'Business verticals', value: 6, suffix: '', description: 'Retail, café, grocery, convenience, department, service' },
      { label: 'Pricing models', value: 6, suffix: '', description: 'Unit, weight/volume, bundle, service, combo, matrix' },
      { label: 'Build phases', value: 5, suffix: '', description: 'Domain, auth, onboarding, catalog, and checkout' },
      { label: 'Offline capability', value: 100, suffix: '%', description: 'Local Drift write queue with auditable sync' },
    ],
  },
  {
    id: 'schedul_io',
    slug: 'schedul-io',
    title: 'Schedul.io',
    tagline: 'Multi-tenant clinic access platform: booking, check-in, queueing, and staff/doctor consoles',
    personalHook:
      'Modeled as nine build milestones because a real clinic can\'t tolerate "we\'ll figure out auth later" — the schema and RBAC came first, every time.',
    complexity: 'high',
    problem:
      'Clinics ran scheduling by phone: no self-service booking, no single front-desk console for walk-ins/phone bookings/check-in/queue control, and doctors had no view scoped to just their own day.',
    solution:
      'One Spring Boot backend and three role-specific React SPAs (patient, staff, doctor) sharing a versioned REST API, with request-scoped multi-tenancy, a slot-booking engine with row-level locking, and event-driven notifications built on the same bus that produces the audit log.',
    challenge:
      'Two patients must never be able to book the same slot, and tenant data must stay isolated at the persistence layer — not just behind a header check in a controller.',
    outcome:
      'Shipped a 9-milestone, multi-tenant SaaS covering scheduling, booking, check-in, queueing, notifications, and reporting across three independently deployable frontends.',
    lessonsLearned: [
      'Multi-tenancy has to be enforced at the repository/entity-listener layer — a servlet filter alone only tells you which tenant asked, it doesn\'t stop a query from leaking across tenants.',
      'Reusing the audit-event bus for notifications meant zero changes to the services that originate those events — the audit listener and the notification listener are just two subscribers to the same fact.',
      'Row-level pessimistic locking is worth the throughput cost in the one place correctness genuinely outranks it: concurrent slot booking.',
    ],
    techDeep: {
      architecture:
        'Modular monolith, package-by-domain (tenant, scheduling, appointment, checkin/queue, notification, reporting), with cross-domain communication through an internal DomainAuditEvent bus rather than direct service calls.',
      keyDecisions: [
        'Request-scoped tenant context resolved from X-Tenant-Id before Spring Security runs, cross-checked against the JWT tenant claim',
        'SELECT ... FOR UPDATE row locking on slot booking — the one path where correctness under concurrency matters more than throughput',
        'Notifications run in an isolated transaction so a delivery failure can never roll back the business transaction that triggered it',
      ],
      tradeoffs:
        'An internal event bus adds indirection versus calling NotificationService directly from AppointmentService, but keeps Appointment/Queue completely unaware that anything downstream is listening — audit and notifications can evolve independently.',
    },
    decisions: [
      {
        title: 'One booking pipeline, tagged by source',
        detail:
          'Patient self-booking and staff-assisted phone/front-desk booking share the exact same state machine and validation path, distinguished only by a source tag — so there is no second, less-tested code path for staff bookings.',
      },
      {
        title: 'Explicit stub boundary for third-party gateways',
        detail:
          'SMS/email dispatch is a well-defined interface with a stub implementation rather than a fake integration presented as done — isolating "verified code" from "an external call with no test credentials."',
      },
    ],
    architectureSummary:
      'Three React/Vite SPAs (Patient Portal, Staff Console, Doctor Portal) → REST + JWT (X-Tenant-Id) → Spring Boot modular monolith → PostgreSQL (system of record) + Redis (cache/session), with Kafka wired as the event backbone.',
    technicalNotes:
      'Reference doc: docs/projects/schedul_io_system.md. Flyway-versioned migrations are immutable and forward-only — one migration exists specifically to retire and reseed data from an earlier migration rather than editing it in place.',
    stack: [
      { name: 'Java + Spring Boot (Web, Security, Data JPA)', reason: 'Package-by-domain modular monolith with JWT auth and role/permission-based authorization.' },
      { name: 'PostgreSQL + Flyway', reason: 'System of record with immutable, forward-only versioned schema migrations.' },
      { name: 'Redis', reason: 'Cache and session layer for the three-frontend, multi-tenant read load.' },
      { name: 'Kafka (event backbone)', reason: 'Wired as the async event path alongside the internal domain-audit bus.' },
      { name: 'React + TypeScript + Vite (×3 SPAs)', reason: 'Independently deployable patient, staff, and doctor frontends sharing one REST API.' },
    ],
    skillIds: ['java-spring', 'postgresql', 'react', 'ts', 'git'],
    viz: 'none',
    imageUrl: bgSchedulIo,
    metrics: [
      { label: 'Build milestones', value: 9, suffix: '', description: 'Schema/auth foundations through scheduling, booking, queueing, notifications, and reporting.' },
      { label: 'Role-scoped frontends', value: 3, suffix: '', description: 'Patient Portal, Staff Console, and Doctor Portal — independently deployable SPAs.' },
      { label: 'Reminder tiers', value: 3, suffix: '', description: '7-day, 24-hour, and 2-hour dedupe-aware appointment reminders.' },
    ],
  },
  {
    id: 'sell_io',
    slug: 'sell-io',
    title: 'Sell.io',
    tagline: 'Stock-aware self-service kiosk & POS architecture with two-phase reservations and an offline-resilient edge',
    personalHook:
      'High-volume apparel retail can\'t tolerate inventory ghosting or checkout blackouts — so we built an append-only ledger, 5-minute atomic TTL locks, and edge SQLite reconciliation.',
    repoUrl: 'https://github.com/CosmicMashups/Sell.io',
    liveUrl: 'https://cosmicmashups.github.io/Sell.io/',
    complexity: 'high',
    problem:
      'Generic retail checkouts fail in variant-heavy apparel where styles fan out into dozens of size and color permutations; simultaneous checkouts create ghost inventory, overselling, and database deadlocks, while store internet blackouts halt revenue.',
    solution:
      'A Clean Architecture .NET 8 POS & touch kiosk backed by an append-only StockMovement ledger, an in-memory two-phase TTL reservation engine (IStockReservationStore), real-time branch-scoped SignalR broadcasts (StockHub), and an edge SQLite offline sync engine with timestamp-deterministic reconciliation.',
    challenge:
      'Eliminating race conditions on the last available size/color during peak retail foot traffic while keeping hardware operational during branch internet severance.',
    outcome:
      'Shipped a production-grade multi-branch retail kiosk architecture with Japanese Modernist touch UX, QRPH/PayMongo payments, ESC/POS 12% VAT thermal printing, and sub-100ms live inventory sync.',
    lessonsLearned: [
      'Append-only movement ledgers turn inventory debugging from guessing into reproducible ledger replay.',
      'Two-phase TTL memory locks eliminate database row contention during flash traffic while preventing overselling.',
      'True edge resilience requires client-timestamp deterministic conflict resolution rather than sync-arrival order.',
    ],
    techDeep: {
      architecture:
        'ASP.NET Core .NET 8 LTS modular Clean Architecture (Core, Infrastructure, Web) with dual-layer inventory (StockMovement ledger + BranchStock cache), branch-scoped SignalR WebSockets, and edge SQLite with async reconciliation.',
      keyDecisions: [
        'Append-only StockMovement as single source of truth; BranchStock.QuantityOnHand is strictly a transactional derived cache',
        'Two-phase distributed reservation with 5-minute TTL locks via IStockReservationStore (thread-safe ConcurrentDictionary transitioning to Redis)',
        'Branch-scoped SignalR (StockHub) pushes real-time stock decrements exclusively to terminal groups in that branch',
        'Client-timestamp deterministic conflict resolution for queued offline SQLite transactions upon reconnection',
      ],
      tradeoffs:
        'Writing every stock event as an append-only ledger delta incurs an extra row insertion per sale, but delivers an auditable paper trail and instant rollback capabilities without separate analytics warehousing.',
    },
    decisions: [
      {
        title: 'Ledger over mutable counter',
        detail:
          'Instead of UPDATE BranchStock SET QuantityOnHand = QuantityOnHand - @qty, the system mandates an immutable StockMovement entry. BranchStock is a transactional cache, guaranteeing zero inventory drift over time.',
      },
      {
        title: 'In-memory TTL locks over DB row locking',
        detail:
          'Variant reservations resolve in O(1) in-memory space via IStockReservationStore with 5-minute expirations, preventing database deadlocks and preserving 60fps responsiveness during high-concurrency apparel drops.',
      },
      {
        title: 'Edge-first offline resilience',
        detail:
          'Kiosks run a local SQLite database (sellio_kiosk.db) to continue processing cash and staff-assist orders during network severance, reconciling in strict client-timestamp order upon reconnection.',
      },
    ],
    architectureSummary:
      'Customer Touch Kiosk (Razor/MVC + SignalR) → ASP.NET Core Web API (.NET 8) → Dual-Layer Inventory (EF Core + StockMovement ledger & BranchStock cache) + In-Memory/Redis TTL Reservation Store + PayMongo QRPH & ESC/POS Thermal Printing.',
    technicalNotes:
      'Reference doc: docs/projects/sell_io_design_system.md. Front-end reflects a Japanese Modernist retail aesthetic (Uniqlo crimson #EC0000, editorial alabaster #FBFBF9, Space Grotesk and Noto Sans JP typography).',
    stack: [
      { name: 'C# 12 · ASP.NET Core (.NET 8 LTS)', reason: 'Clean Architecture modular monolith with dependency injection and branch-scoped controllers.' },
      { name: 'Entity Framework Core + SQLite / Azure SQL', reason: 'Local edge SQLite database for offline resilience; central relational database for multi-branch HQ.' },
      { name: 'ASP.NET Core SignalR (StockHub)', reason: 'Real-time WebSocket stock synchronization broadcast to branch-isolated terminal groups.' },
      { name: 'In-Memory / Redis TTL Reservation Store', reason: 'Two-phase atomic 5-minute inventory locks preventing race conditions during checkout.' },
      { name: 'PayMongo API & ESC/POS Thermal Printer', reason: 'Philippine payment rails (QRPH, Maya, GCash, BDO) and 12% VAT receipt/claim-ticket formatting.' },
    ],
    skillIds: ['csharp-dotnet', 'sqlite', 'ef-core', 'signalr', 'git'],
    viz: 'none',
    imageUrl: bgSellIo,
    metrics: [
      { label: 'Sync latency', value: 100, suffix: 'ms', description: 'Sub-100ms real-time SignalR stock broadcast' },
      { label: 'Reservation lock', value: 5, suffix: 'min', description: 'Atomic TTL lock preventing overselling' },
      { label: 'VAT compliance', value: 12, suffix: '%', description: 'Accurate ESC/POS thermal receipt tax computation' },
      { label: 'Offline availability', value: 100, suffix: '%', description: 'Edge SQLite local queue and deterministic replay' },
    ],
  },
  {
    id: 'mashhub',
    slug: 'mashhub',
    title: 'MashHub',
    tagline: 'Harmonic intelligence for mashup and mix workflows',
    personalHook: 'Built because my Excel mashup database was an embarrassment to the system architect in me.',
    repoUrl: 'https://github.com/CosmicMashups/MashHub',
    liveUrl: 'https://cosmicmashups.github.io/MashHub/',
    complexity: 'high',
    problem:
      'DJs and producers navigate high-cardinality metadata (key, BPM, sections) — the UI must feel fast and structured, not like a spreadsheet pasted into the browser.',
    solution:
      'A dense but legible workspace: fuzzy search, Kanban sections, and graphs that expose BPM flow and harmonic distance without losing musical context.',
    challenge: 'Managing high-cardinality metadata without turning music work into spreadsheet work.',
    outcome: 'Created a workflow where analysis and creative sequencing happen in the same product surface.',
    lessonsLearned: [
      'Transparency in matching rules matters more than flashy recommendations.',
      'Creative users accept complexity when controls stay honest and clear.',
    ],
    techDeep: {
      architecture: 'Ingest + analysis workers + weighted matching engine + visual workspace.',
      keyDecisions: ['Expose rule weights directly', 'Keep graph views tied to playlist context'],
      tradeoffs: 'More controls can feel dense, but expert users gain trust and precision.',
    },
    decisions: [
      {
        title: 'Vibrant accents with disciplined surfaces',
        detail:
          'Bright music-specific colors are scoped to badges and CTAs while surfaces stay deep-navy consistent for focus.',
      },
      {
        title: 'Rule weights as first-class controls',
        detail:
          'Matching rules expose tunable weights so users see the system behind the suggestion, not a black box.',
      },
    ],
    architectureSummary:
      'Library ingest → analysis workers → project graph (sections/sets) → UI with optimistic updates on reorder and match.',
    technicalNotes:
      'Technical View exposes fuzzy overlap curves for BPM/key membership alongside the weight sliders.',
    stack: [
      { name: 'React + Vite', reason: 'Fast iteration for interactive music tooling with code-split panels.' },
      { name: 'PWA shell', reason: 'Offline-adjacent workflows for booth/studio environments.' },
      { name: 'Recharts', reason: 'BPM/key graph primitives reused in portfolio visualizations.' },
    ],
    skillIds: ['ts', 'react', 'vite', 'python', 'tailwind'],
    viz: 'mashhub',
    imageUrl: bgMashHub,
  },
  {
    id: 'arimarket',
    slug: 'arimarket',
    title: 'AriMarket',
    tagline: 'ARIMA commodity forecasts on LAMP, with a Python ML pipeline and vanilla JS dashboards',
    personalHook: 'Built because prices kept rising and I wanted a system to watch them for me.',
    repoUrl: 'https://github.com/CosmicMashups/AriMarket',
    complexity: 'high',
    problem:
      'Traders need fast, legible signals without drowning in raw series — uncertainty and regime shifts must be visible, not decorative.',
    solution:
      'A desktop-first dashboard that pairs streaming context with prediction intervals and commodity-scoped views so operators can compare error profiles across assets.',
    challenge: 'Keeping model uncertainty legible to users who make pricing calls under pressure.',
    outcome: 'Created a dashboard flow that makes confidence ranges visible before users commit to decisions.',
    lessonsLearned: [
      'Forecast confidence matters more than a single headline prediction.',
      'Users trust systems that reveal uncertainty, not hide it.',
    ],
    techDeep: {
      architecture:
        'MVC-inspired PHP on Apache (XAMPP); MySQL for operational data; vanilla HTML/CSS/JS dashboard that fetches static per-commodity JSON; Jupyter-driven Python for offline ARIMA and a sentiment.py path invoked from PHP for contact NLP (per project feature notes).',
      keyDecisions: ['Expose confidence intervals early', 'Keep error metrics side-by-side for context'],
      tradeoffs:
        'Polyglot surface area (PHP + Python + browser) trades operational simplicity for correct tool choice per layer—no React/TypeScript SPA build.',
    },
    decisions: [
      {
        title: 'Metric triplet as the backbone',
        detail:
          'MAE, MSE, and RMSE are shown together so no single error shape overfits the narrative; the UI keeps numerics monospaced and aligned.',
      },
      {
        title: 'Semantic green/red channel',
        detail:
          'Bullish/bearish accents follow financial semantics from the product system rather than generic success/error colors.',
      },
    ],
    architectureSummary:
      'Frontend: HTML5/CSS3, vanilla JavaScript, Chart.js (financial/OHLC), Particles.js, Font Awesome—SPA-style behavior without React or TypeScript. Backend: PHP 8.x and MySQL. ML: Python in Jupyter for ARIMA exports to JSON; Scikit-learn, NLTK, Joblib for sentiment.py, called from PHP via exec with polling (per features doc).',
    technicalNotes:
      'Tech stack reference: docs/features/arimarket_features.md. This portfolio route is implemented in React for presentation only; the product itself stayed on the documented LAMP + vanilla JS + Python pipeline.',
    stack: [
      {
        name: 'HTML5 · CSS3 · Vanilla JavaScript',
        reason: 'SPA-style dashboard: Fetch API to static JSON, Chart.js + custom financial controller, Particles.js, Font Awesome—no React or TypeScript.',
      },
      {
        name: 'PHP 8.x (Apache / XAMPP)',
        reason: 'Forms, sessions, MVC-style structure, static JSON paths, and connect.php triggering sentiment.py with controlled exec + polling.',
      },
      { name: 'MySQL', reason: 'Relational storage including contacts with NLP-derived sentiment and commodity-related state.' },
      {
        name: 'Python ML (Jupyter, ARIMA, NLP)',
        reason: 'Offline notebooks for ARIMA training and exports; Scikit-learn + NLTK + Joblib for sentiment classification consumed from PHP.',
      },
      { name: 'Static JSON “API”', reason: 'Per-commodity files (e.g. tomato.json) so charts avoid live inference latency.' },
    ],
    skillIds: ['php', 'mysql', 'javascript', 'html-css', 'python', 'ml'],
    viz: 'arimarket',
    imageUrl: bgAriMarket,
  },

  {
    id: 'expens_io',
    slug: 'expens-io',
    title: 'Expens.io',
    tagline: 'Cross-platform finance tracking with AI-assisted insights',
    personalHook: 'Built in a condo, broke, needing more than the Notes app.',
    repoUrl: 'https://github.com/CosmicMashups/Expens.io',
    complexity: 'medium',
    problem:
      'Personal and shared ledgers need clarity under heavy lists; gamification and AI must not obscure cash truth.',
    solution:
      'A modular dashboard that stacks summary → insight charts → granular transactions with cyan/teal accents that stay distinct from semantic reds for danger states.',
    challenge: 'Balancing insight automation with the need for straightforward cash-truth visibility.',
    outcome: 'Shipped a finance workflow that keeps summaries clear without hiding raw transaction context.',
    lessonsLearned: [
      'Gamification only helps when it reinforces, not obscures, financial reality.',
      'People trust expense tools that show math first and insights second.',
    ],
    techDeep: {
      architecture: 'Cross-platform client + normalized ledger + derived insight layers.',
      keyDecisions: ['Dashboard-first hierarchy', 'AI as assistive layer, not mandatory path'],
      tradeoffs: 'Less flashy onboarding, better long-term user trust.',
    },
    decisions: [
      {
        title: 'Dashboard-first hierarchy',
        detail:
          'Wallet summary anchors the page; insights are opt-in depth rather than fullscreen noise.',
      },
      {
        title: 'Poppins + Roboto split',
        detail:
          'Friendly headers with highly legible numeric body text mirrors the live app while staying inside portfolio typography constraints.',
      },
    ],
    architectureSummary:
      'Local models for entry speed, cloud sync for collaboration, AI insights as derived layers over normalized transactions.',
    stack: [
      { name: 'Flutter', reason: 'One UX language across mobile/desktop with cohesive charting widgets.' },
      { name: 'Firebase / auth-ready backend', reason: 'Shared expenses require identity and rules without boilerplate.' },
    ],
    skillIds: ['flutter', 'dart', 'firebase'],
    viz: 'expens_dashboard',
    imageUrl: bgExpensIo,
  },
  {
    id: 'registrar',
    slug: 'registrar-system',
    title: 'IIST Registrar System',
    tagline:
      'A production-ready school registrar portal built at age 15 — before frameworks were vocabulary worth naming.',
    personalHook:
      'The IIST High School Registrar Online Document Requisition System digitized the manual document workflow for a real registrar office. Built as a 9th-grade thesis using PHP, MySQL, and Bootstrap, it ships dual portals, a seven-document-type pipeline, four lifecycle statuses, and defense-in-depth input handling — all written from first principles.',
    repoUrl: 'https://github.com/CosmicMashups/IISTRegistrarSystem',
    complexity: 'medium',
    problem:
      'Students and parents traveled to campus for paper forms, paid at a separate cashier, and returned days or weeks later with no visibility into whether a request had moved. Staff lacked a single queue spanning document categories.',
    solution:
      'A dual-portal web app: clients submit and track requests online; administrators work from a unified table dashboard with modular /Status scripts for each transition. PHP sessions enforce routing-level separation between portals; MySQLi prepared statements back every write.',
    challenge:
      'Digitizing a trust-sensitive office workflow without borrowing a framework — the stack had to deploy on school hardware and stay legible to non-technical staff.',
    outcome:
      'Shipped a thesis-defended system that mirrored registrar desk habits while replacing travel, opaque waits, and fragmented payment steps with a single auditable pipeline.',
    lessonsLearned: [
      'Security behaves like architecture when parameterized queries and sanitization are non-negotiable constraints, not optional layers.',
      'File-level separation for each status transition beats a monolithic handler: the state machine stays obvious in the directory tree.',
      'On constrained hosting, boring stacks that deploy cleanly beat impressive stacks that cannot survive the registrar desk.',
    ],
    techDeep: {
      architecture:
        'Procedural PHP pages + dedicated per-document INSERT handlers + admin request.php aggregate SELECTs + /Status transition scripts + session-gated routing.',
      keyDecisions: [
        'Dedicated tables per document type instead of one sparse mega-table',
        'GET-parameter-driven status scripts for deterministic, reviewable transitions',
        'Bootstrap 3 tables as the admin mental model',
      ],
      tradeoffs:
        'Tight HTML/PHP coupling and minimal abstraction layers traded long-term refactor ergonomics for deployment certainty on XAMPP.',
    },
    decisions: [
      {
        title: 'Session-enforced dual portals',
        detail:
          'Successful logins land in different dashboard roots for clients vs administrators so the navigation tree itself cannot be mistaken across roles.',
      },
      {
        title: 'Prepared statements without an ORM',
        detail:
          'Every INSERT/UPDATE path binds parameters through MySQLi so ad-hoc reporting in PHP never tempts string-built SQL.',
      },
    ],
    architectureSummary:
      'Browser → Apache/PHP → MySQL (per-type tables) → HTML/Bootstrap responses; admin status changes hop through discrete /Status endpoints keyed by record id.',
    technicalNotes:
      'Portfolio visualization simulates request.php filtering and status cycling; the production app used FontAwesome 5 and Bootstrap 3 alert semantics for operational cues.',
    stack: [
      {
        name: 'PHP 7.2',
        reason: 'Native sessions and shared-hosting compatibility for a school-managed XAMPP deployment.',
      },
      {
        name: 'MySQL (MariaDB 10.1)',
        reason: 'Relational storage with one table per document pipeline to avoid sparse unified schemas.',
      },
      {
        name: 'Bootstrap 3.3.7',
        reason: 'Table-first layouts and alert patterns that matched registrar staff expectations.',
      },
      {
        name: 'JavaScript (ES5-era DOM)',
        reason: 'Light client enhancements without introducing a separate build toolchain.',
      },
      {
        name: 'MySQLi prepared statements',
        reason: 'Bound parameters on every mutating query to block SQL injection without middleware.',
      },
      {
        name: 'Apache / XAMPP',
        reason: 'Local parity with the deployment environment the school could operate.',
      },
      {
        name: 'Font Awesome 5.7',
        reason: 'Iconography for navigation affordances on dense admin screens.',
      },
    ],
    skillIds: ['php', 'mysql', 'javascript', 'html-css'],
    viz: 'registrar_table',
    imageUrl: bgRegistrar,
    metrics: [
      {
        label: 'Document types',
        value: 7,
        suffix: '',
        description: 'Form 137 through ID replacement pipelines.',
      },
      {
        label: 'Request statuses',
        value: 4,
        suffix: '',
        description: 'Processing, Invalid, Ready, and Claim states.',
      },
      {
        label: 'User role portals',
        value: 2,
        suffix: '',
        description: 'Isolated admin and client dashboards.',
      },
      {
        label: 'Queries parameterized',
        value: 100,
        suffix: '%',
        description: 'MySQLi prepared statements on mutating SQL paths.',
      },
    ],
  },
]

export function projectById(id: ProjectId): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.id === id)
}
