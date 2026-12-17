import { CsStage, CsStrip } from '@/components/projects/cs/CsKit'
import { cs } from '@/config/caseShots'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Ban, Eye, EyeOff, FileText, RotateCcw, ShieldCheck } from 'lucide-react'
import { useThemeAccent } from '@/app/providers/useThemeAccent'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { KineticCounter } from '@/components/ui/KineticCounter'
import { projectById } from '@/config/projects.registry'

const project = projectById('payrollph')!

/* Payslip paper: ink navy on cream, vermilion for emphasis. Status colours are separate and always carry a word. */
const PAYROLL_THEME_CSS = `
.pp-root{
  --pp-bg:#F6F0E2;--pp-surface:#FFFBF0;--pp-chip:#E9DFC6;--pp-text:#1B2A41;--pp-muted:#4F5B6E;--pp-rule:rgba(27,42,65,.18);--pp-rule-strong:#1B2A41;
  --pp-verm:#B23A08;--pp-on-verm:#FFFFFF;--pp-ok:#0F6B4F;--pp-warn-bg:rgba(178,58,8,.1);--pp-ease:cubic-bezier(.23,1,.32,1);
}
:root[data-theme='dark'] .pp-root{
  --pp-bg:#101826;--pp-surface:#17202F;--pp-chip:#223049;--pp-text:#F3ECDB;--pp-muted:#A9B2C2;--pp-rule:rgba(243,236,219,.16);--pp-rule-strong:#F3ECDB;
  --pp-verm:#F58A5C;--pp-on-verm:#101826;--pp-ok:#5CCB9F;--pp-warn-bg:rgba(245,138,92,.12);
}
.pp-root{background:var(--pp-bg);color:var(--pp-text);font-family:Inter,system-ui,sans-serif;border:1px solid var(--pp-rule);border-radius:12px;overflow:hidden;position:relative}
.pp-root :where(h1,h2,h3,h4){font-family:inherit;color:inherit;line-height:1.2;letter-spacing:normal;font-weight:600}
.pp-mono{font-family:'IBM Plex Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.pp-serif{font-family:'Playfair Display',Georgia,serif}
.pp-wrap{max-width:68rem;margin:0 auto;padding:0 clamp(1rem,4vw,2.5rem)}
.pp-section{padding:clamp(2.5rem,6vw,4.5rem) 0;scroll-margin-top:calc(var(--shell-header-height,4rem) + 1rem)}
.pp-eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;color:var(--pp-verm)}
.pp-h1{font-size:clamp(2.4rem,6vw,4.4rem);line-height:1.02;font-weight:500;letter-spacing:-.01em;margin:.5rem 0 0}
.pp-h2{font-size:clamp(1.55rem,3vw,2.2rem);line-height:1.15;font-weight:500;margin:.4rem 0 0;max-width:30ch}
.pp-p{color:var(--pp-muted);line-height:1.65;max-width:62ch}
.pp-perf{height:14px;background:radial-gradient(circle at 7px 7px,var(--pp-bg) 0 4px,transparent 4.5px) 0 0/14px 14px repeat-x;border-top:1px dashed var(--pp-rule-strong)}
.pp-panel{background:var(--pp-surface);border:1px dashed var(--pp-rule-strong);border-radius:8px;padding:1.1rem 1.2rem}
.pp-grid{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))}
.pp-chip{display:inline-flex;font-size:.78rem;padding:.25rem .65rem;border-radius:999px;background:var(--pp-chip);font-weight:500}
.pp-btn{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:.55rem 1.1rem;border-radius:999px;border:1px solid var(--pp-rule-strong);background:transparent;color:var(--pp-text);font:inherit;font-size:.9rem;font-weight:500;cursor:pointer;text-decoration:none;transition:transform 160ms var(--pp-ease),background-color 160ms ease}
.pp-btn:active{transform:scale(.97)}
.pp-btn:focus-visible,.pp-seg label:focus-within{outline:2px solid var(--pp-verm);outline-offset:2px}
.pp-btn--primary{background:var(--pp-verm);color:var(--pp-on-verm);border-color:var(--pp-verm)}
.pp-btn:disabled{opacity:.55;cursor:default}
.pp-btn:disabled:active{transform:none}
@media (hover:hover){.pp-btn:hover:not(:disabled){background:var(--pp-chip)}.pp-btn--primary:hover:not(:disabled){background:var(--pp-verm);filter:brightness(1.08)}.pp-lift{transition:transform 220ms var(--pp-ease),border-color 220ms ease}.pp-lift:hover{transform:translateY(-3px);border-color:var(--pp-verm)}}
.pp-seg{display:flex;flex-wrap:wrap;gap:.4rem;border:0;padding:0;margin:0}
.pp-seg label{display:inline-flex;align-items:center;min-height:44px;padding:.4rem 1rem;border:1px solid var(--pp-rule-strong);border-radius:999px;font-size:.88rem;cursor:pointer;font-weight:500;transition:background-color 160ms ease}
.pp-seg input{position:absolute;opacity:0;pointer-events:none}
.pp-seg label:has(input:checked){background:var(--pp-text);color:var(--pp-bg)}
.pp-slip{position:relative;background:var(--pp-surface);border:1px dashed var(--pp-rule-strong);border-radius:6px;padding:1.2rem 1.3rem}
.pp-row{display:flex;justify-content:space-between;gap:1rem;padding:.5rem 0;border-bottom:1px solid var(--pp-rule);font-size:.92rem}
.pp-row--total{border-bottom:0;border-top:2px solid var(--pp-rule-strong);margin-top:.4rem;padding-top:.8rem;font-size:1.1rem;font-weight:600}
.pp-neg{color:var(--pp-verm)}
.pp-status{display:inline-flex;align-items:center;gap:.4rem;padding:.3rem .7rem;border-radius:4px;font-size:.82rem;font-weight:600}
.pp-status[data-visible='yes']{background:rgba(15,107,79,.12);color:var(--pp-ok)}
.pp-status[data-visible='no']{background:var(--pp-warn-bg);color:var(--pp-verm)}
.pp-stamp{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font-family:'IBM Plex Mono',monospace;font-size:clamp(2.5rem,9vw,4.5rem);font-weight:600;letter-spacing:.2em;color:var(--pp-verm);opacity:.28;transform:rotate(-12deg)}
.pp-flow{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));padding:0;margin:1.5rem 0 0}
.pp-flow li{list-style:none;background:var(--pp-surface);border:1px dashed var(--pp-rule-strong);border-radius:6px;padding:.85rem .95rem;font-size:.88rem;color:var(--pp-muted);line-height:1.5}
.pp-flow b{display:block;color:var(--pp-text);margin-bottom:.2rem}
.pp-list{padding:0;margin:0;display:grid;gap:.55rem}
.pp-list li{list-style:none;display:flex;gap:.7rem;line-height:1.55;color:var(--pp-muted)}
.pp-list li::before{content:'';flex:none;width:.5rem;height:.5rem;margin-top:.5rem;border-radius:50%;background:var(--pp-verm)}
.pp-slot{border:1px dashed var(--pp-rule-strong);border-radius:8px;padding:1.6rem 1rem;text-align:center;color:var(--pp-muted);font-size:.9rem}
@media (prefers-reduced-motion:reduce){.pp-btn,.pp-lift,.pp-seg label{transition:none}.pp-btn:active{transform:none}}
`

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = usePrefersReducedMotion()
  if (reduce) return <div>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- Illustrative payslip (invented sample figures; not real payroll) ---------- */

type RunStatus = 'Draft' | 'Posted' | 'Released' | 'Voided'
const STATUSES: RunStatus[] = ['Draft', 'Posted', 'Released', 'Voided']

interface Line {
  label: string
  note: string
  amount: number
}

const LINES: Line[] = [
  { label: 'Basic pay', note: 'Semi-monthly cutoff, 1 to 15', amount: 22500 },
  { label: 'Overtime', note: '2 hours at an overtime rate', amount: 1150 },
  { label: 'Late and absences', note: 'Adjustment for the cutoff', amount: -640 },
  { label: 'SSS', note: 'Amount entered by HR', amount: -900 },
  { label: 'PhilHealth', note: 'Amount entered by HR', amount: -550 },
  { label: 'Pag-IBIG', note: 'Amount entered by HR', amount: -200 },
  { label: 'Withholding tax', note: 'Sample figure', amount: -1350 },
  { label: 'Loan installment', note: 'One of the deduction types', amount: -1500 },
]

const fmt = (n: number) => `${n < 0 ? '-' : ''}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}`

function PayslipWalkthrough() {
  const [shown, setShown] = useState(1)
  const [status, setStatus] = useState<RunStatus>('Draft')
  const reduce = usePrefersReducedMotion()
  const done = shown >= LINES.length
  const total = LINES.slice(0, shown).reduce((s, l) => s + l.amount, 0)
  const visible = status === 'Released'

  return (
    <div className="pp-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(18rem,1fr))', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: '1.1rem' }}>
        <fieldset className="pp-seg">
          <legend className="pp-eyebrow" style={{ marginBottom: '.5rem' }}>
            Payroll run status
          </legend>
          {STATUSES.map((s) => (
            <label key={s}>
              <input type="radio" name="pp-status" checked={status === s} onChange={() => setStatus(s)} />
              {s}
            </label>
          ))}
        </fieldset>

        <div aria-live="polite">
          <span className="pp-status" data-visible={visible ? 'yes' : 'no'}>
            {visible ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}
            {visible ? 'Visible to the employee' : 'Hidden from the employee'}
          </span>
          <p className="pp-p" style={{ fontSize: '.88rem', marginTop: '.6rem' }}>
            Payroll runs live in the database with this lifecycle, and only released payslips are visible to employees.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="pp-btn pp-btn--primary" disabled={done} onClick={() => setShown((n) => Math.min(LINES.length, n + 1))}>
            {done ? 'Cutoff complete' : 'Add next line'}
          </button>
          <button type="button" className="pp-btn" onClick={() => setShown(1)}>
            <RotateCcw size={16} aria-hidden /> Reset
          </button>
        </div>
        <p className="pp-p" style={{ fontSize: '.82rem', margin: 0 }}>
          Sample figures for illustration, not real payroll. Contribution amounts in the app are entered by HR rather than computed from official rate tables.
        </p>
      </div>

      <div className="pp-slip" aria-label="Sample payslip">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span className="pp-eyebrow">Payslip</span>
          <span className="pp-mono" style={{ fontSize: '.8rem', color: 'var(--pp-muted)' }}>
            Cutoff 1-15 · {status}
          </span>
        </div>
        <div style={{ marginTop: '.6rem' }}>
          <AnimatePresence initial={false}>
            {LINES.slice(0, shown).map((l) => (
              <motion.div
                key={l.label}
                className="pp-row"
                initial={reduce ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                <span>
                  {l.label}
                  <span style={{ display: 'block', fontSize: '.76rem', color: 'var(--pp-muted)' }}>{l.note}</span>
                </span>
                <span className={`pp-mono ${l.amount < 0 ? 'pp-neg' : ''}`}>{fmt(l.amount)}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="pp-row pp-row--total">
            <span>{done ? 'Net pay' : 'Running total'}</span>
            <span className="pp-mono">{fmt(total)}</span>
          </div>
        </div>
        {status === 'Voided' && <div className="pp-stamp" aria-hidden>VOID</div>}
      </div>
    </div>
  )
}

const SCOPE: { t: string; items: string[] }[] = [
  { t: 'Payroll', items: ['Runs with a draft, posted, released or voided lifecycle', 'Semi-monthly computation, withholding tax, overtime rates, late and absence adjustments', 'SSS, PhilHealth and Pag-IBIG handling, with policies by employment type', 'Net-pay floor rules for deductions'] },
  { t: 'Leave', items: ['Multi-step approval workflow', 'Configurable VL and SL credit policy and per-employee balances', 'Database-level checks against over-filing', 'Excel and PDF leave forms'] },
  { t: 'Deductions', items: ['Utility bills and cash advances with approval, release and installments', 'Loans and bulk-assigned other deductions'] },
  { t: 'Employees and admin', items: ['201-file documents in private cloud storage with access rules', 'Employment types, departments, per-day work schedules, company settings', 'Role-based access for HR, management and employees'] },
]

const MINE = [
  'The initial prototype: daily time records, clock in and out, overtime and attendance corrections',
  'Supabase authentication and live employee data, database-backed leave requests, a public filing page for leave, overtime and attendance, and employee CSV import',
  'Refactoring the frontend to call Supabase directly and removing the separate backend',
  'Per-employee SSS, PhilHealth and Pag-IBIG contributions and database-driven notifications',
  'Fixes to payroll deductions (duplicate carryovers, closed loans still being deducted, the 20% cap on damage deductions), leave-credit rules, and utility-bill overwrites',
  'Splitting the employee add and edit dialog into tabs and fixing the employee page on phones',
  'Per-feature technical documentation and test-project seed scripts',
]

const PROBLEMS = [
  'Data loaded empty after a page reload because requests fired before the auth session was restored.',
  'A stale stored account ID could show another employee\'s records to an admin or manager account with no linked employee.',
  'A recurring permission-denied error was caused by column-level grants that did not cover newly added settings.',
  'Payroll runs moved from browser storage to the database with role-gated operations.',
]

export function PayrollPhPage() {
  const { setActiveProjectId } = useThemeAccent()
  const reduce = usePrefersReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const slipY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60])
  const slipR = useTransform(scrollYProgress, [0, 1], [3, reduce ? 3 : -2])

  useEffect(() => {
    setActiveProjectId('payrollph')
    return () => setActiveProjectId(null)
  }, [setActiveProjectId])

  return (
    <div className="pp-root">
      <style>{PAYROLL_THEME_CSS}</style>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <header ref={heroRef} style={{ padding: 'clamp(2.5rem,7vw,5rem) 0 clamp(2rem,5vw,3rem)', position: 'relative', overflow: 'hidden' }}>
          <div className="pp-wrap" style={{ display: 'grid', gap: '2.5rem', gridTemplateColumns: 'repeat(auto-fit,minmax(18rem,1fr))', alignItems: 'center' }}>
            <div>
              <p className="pp-eyebrow">Co-developed with a lead developer · Jun to Dec 2026</p>
              <h1 className="pp-h1 pp-serif">PayrollPH</h1>
              <p style={{ fontSize: 'clamp(1.1rem,2.2vw,1.4rem)', lineHeight: 1.4, fontWeight: 500, maxWidth: '28ch', margin: '1rem 0 0' }}>
                HR and payroll for Philippine workplaces, with the rules held in the database
              </p>
              <p className="pp-p" style={{ marginTop: '1rem' }}>
                {project.solution}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', margin: '1.25rem 0' }}>
                {['Vue 3', 'TypeScript', 'Supabase', 'PostgreSQL', 'Row Level Security'].map((t) => (
                  <span key={t} className="pp-chip">
                    {t}
                  </span>
                ))}
              </div>
              <a className="pp-btn pp-btn--primary" href="#pp-payslip">
                Walk through a payslip
              </a>
            </div>

            <motion.div style={{ y: slipY, rotate: slipR }} aria-hidden>
              <div className="pp-slip" style={{ maxWidth: '24rem', marginLeft: 'auto' }}>
                <div className="pp-eyebrow">Payslip · sample</div>
                {LINES.slice(0, 3).map((l, i) => (
                  <motion.div
                    key={l.label}
                    className="pp-row"
                    initial={reduce ? false : { opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.12, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <span>{l.label}</span>
                    <span className={`pp-mono ${l.amount < 0 ? 'pp-neg' : ''}`}>{fmt(l.amount)}</span>
                  </motion.div>
                ))}
                <div className="pp-row pp-row--total">
                  <span>Net pay</span>
                  <span className="pp-mono">...</span>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="pp-wrap">
            <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(9rem,1fr))', gap: '1rem', margin: '2.5rem 0 0' }}>
              {project.metrics?.map((m) => (
                <div key={m.label} style={{ borderTop: '2px solid var(--pp-text)', paddingTop: '.6rem' }}>
                  <dt className="pp-eyebrow" style={{ color: 'var(--pp-muted)' }}>
                    {m.label}
                  </dt>
                  <dd className="pp-mono" style={{ margin: '.2rem 0 0', fontSize: '1.8rem', fontWeight: 500 }}>
                    <KineticCounter value={m.value} suffix={m.suffix} />
                  </dd>
                  <dd className="pp-p" style={{ margin: 0, fontSize: '.78rem' }}>
                    {m.description}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="pp-p" style={{ fontSize: '.82rem', marginTop: '1.2rem', display: 'flex', gap: '.5rem', alignItems: 'center' }}>
              <Ban size={16} aria-hidden /> Deployed for a client. There is no public demo or repository.
            </p>
          </div>
        </header>
        <div className="pp-perf" aria-hidden />

        <section id="payrollph-overview" className="pp-section">
          <div className="pp-wrap">
            <Reveal>
              <p className="pp-eyebrow">Overview</p>
              <h2 className="pp-h2 pp-serif">A single-page app that talks straight to the database</h2>
              <p className="pp-p" style={{ marginTop: '.8rem' }}>
                {project.problem}
              </p>
            </Reveal>
            <ol className="pp-flow">
              {[
                { t: 'Vue 3 app', d: 'TSX, Composition API, Pinia and Vue Router.' },
                { t: 'Supabase client', d: 'Called directly from the browser. No custom application server.' },
                { t: 'PostgreSQL', d: 'Row Level Security and SECURITY DEFINER functions decide who can read and change data.' },
                { t: 'Auth and Storage', d: 'Sign-in, and private storage for 201-file documents with access rules.' },
                { t: 'Cloudflare Pages', d: 'Hosts the single-page app.' },
              ].map((s, i) => (
                <Reveal key={s.t} delay={i * 0.07}>
                  <li style={{ height: '100%' }}>
                    <b>
                      <span className="pp-mono" style={{ color: 'var(--pp-verm)' }}>
                        0{i + 1}
                      </span>{' '}
                      {s.t}
                    </b>
                    {s.d}
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

                <section className="pp-section" aria-label="Product screens">
          <div className="pp-wrap">
            <CsStage
              project="payrollph"
              label="Payroll, step by step"
              note="From headcount to a closed run."
              ratio={1.9}
              items={[
                { shot: cs("payrollph", "03"), x: 1, y: 0, w: 34, z: 1, mw: 94 },
                { shot: cs("payrollph", "04"), x: 22, y: 14, w: 34, z: 2, drift: 8, mw: 94 },
                { shot: cs("payrollph", "01"), x: 42, y: 28, w: 34, z: 3, drift: 16, mw: 94 },
                { shot: cs("payrollph", "02"), x: 63, y: 42, w: 34, z: 4, drift: 24, mw: 94 },
              ]}
            />
          </div>
        </section>

<section id="pp-payslip" className="pp-section" style={{ background: 'var(--pp-chip)' }}>
          <div className="pp-wrap">
            <Reveal>
              <p className="pp-eyebrow">Walk through a cutoff</p>
              <h2 className="pp-h2 pp-serif">From basic pay to net pay, and who gets to see it</h2>
            </Reveal>
            <div style={{ marginTop: '1.5rem' }}>
              <PayslipWalkthrough />
            </div>
          </div>
        </section>

                <section className="pp-section" aria-label="Product screens">
          <div className="pp-wrap">
            <CsStage
              project="payrollph"
              label="What the employee sees"
              note="Net pay, line by line."
              ratio={2.2}
              items={[{ shot: cs("payrollph", "09"), x: 4, y: 0, w: 66, z: 1 }]}
            />
          </div>
        </section>

<section id="payrollph-scope" className="pp-section">
          <div className="pp-wrap">
            <Reveal>
              <p className="pp-eyebrow">Project scope</p>
              <h2 className="pp-h2 pp-serif">What the system covers</h2>
              <p className="pp-p" style={{ marginTop: '.8rem' }}>
                This describes the whole project. Much of the payroll, leave and database work was later extended heavily by the lead developer.
              </p>
            </Reveal>
            <div className="pp-grid" style={{ marginTop: '1.5rem' }}>
              {SCOPE.map((g, i) => (
                <Reveal key={g.t} delay={i * 0.06}>
                  <div className="pp-panel pp-lift" style={{ height: '100%' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 .6rem' }}>{g.t}</h3>
                    <ul className="pp-list">
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="payrollph-mine" className="pp-section" style={{ background: 'var(--pp-chip)' }}>
          <div className="pp-wrap" style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit,minmax(18rem,1fr))' }}>
            <Reveal>
              <p className="pp-eyebrow">My part</p>
              <h2 className="pp-h2 pp-serif">What I worked on as co-developer</h2>
              <p className="pp-p" style={{ marginTop: '.8rem' }}>
                From my own commits, 2026-06-25 to 2026-12-13. Early features were initial versions that the lead developer later extended.
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <ul className="pp-list">
                {MINE.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="payrollph-problems" className="pp-section">
          <div className="pp-wrap">
            <Reveal>
              <p className="pp-eyebrow">Problems solved</p>
              <h2 className="pp-h2 pp-serif">Bugs that only show up once real pay is involved</h2>
              <p className="pp-p" style={{ marginTop: '.8rem' }}>
                These were found and fixed by the lead developer.
              </p>
            </Reveal>
            <div className="pp-grid" style={{ marginTop: '1.5rem' }}>
              {PROBLEMS.map((p, i) => (
                <Reveal key={p} delay={i * 0.06}>
                  <div className="pp-panel" style={{ height: '100%' }}>
                    <ShieldCheck size={20} aria-hidden style={{ color: 'var(--pp-verm)' }} />
                    <p className="pp-p" style={{ margin: '.6rem 0 0', fontSize: '.92rem' }}>
                      {p}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="payrollph-stack" className="pp-section" style={{ background: 'var(--pp-chip)' }}>
          <div className="pp-wrap">
            <Reveal>
              <p className="pp-eyebrow">Stack</p>
              <h2 className="pp-h2 pp-serif">Choices and why</h2>
            </Reveal>
            <div className="pp-grid" style={{ marginTop: '1.5rem' }}>
              {project.stack.map((s) => (
                <div key={s.name} className="pp-panel">
                  <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center', fontWeight: 600, fontSize: '.95rem' }}>
                    <FileText size={16} aria-hidden style={{ color: 'var(--pp-verm)' }} />
                    {s.name}
                  </div>
                  <p className="pp-p" style={{ margin: '.4rem 0 0', fontSize: '.88rem' }}>
                    {s.reason}
                  </p>
                </div>
              ))}
            </div>

            <CsStrip project="payrollph" />

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', marginTop: '2rem', alignItems: 'center' }}>
              <Link to="/#projects" className="pp-btn">
                All projects
              </Link>
              <Link to="/projects/ledg-io" className="pp-btn pp-btn--primary">
                Next: Ledg.io <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
