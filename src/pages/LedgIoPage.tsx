import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CsStage, CsStrip } from '@/components/projects/cs/CsKit'
import { cs } from '@/config/caseShots'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  FileCheck2,
  Fingerprint,
  HardDriveDownload,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react'
import { useThemeAccent } from '@/app/providers/useThemeAccent'
import { usePrefersReducedMotion } from '@/app/providers/usePrefersReducedMotion'
import { KineticCounter } from '@/components/ui/KineticCounter'
import { projectById } from '@/config/projects.registry'

const project = projectById('ledg_io')!

/* Bound ledger: deep green and brass. Brass is used for rules and fills; text uses the green or ink. */
const LEDG_THEME_CSS = `
.lg-root{
  --lg-bg:#F5F2EA;--lg-surface:#FBF9F3;--lg-raised:#EFEADD;--lg-text:#14201A;--lg-muted:#4A5A52;
  --lg-rule:rgba(20,32,26,.16);--lg-rule-strong:rgba(20,32,26,.4);--lg-green:#1F5C45;--lg-on-green:#FFFFFF;
  --lg-brass:#B08A3E;--lg-brass-text:#7A5A12;--lg-err:#A3361E;--lg-err-bg:rgba(163,54,30,.1);--lg-ok-bg:rgba(31,92,69,.1);
  --lg-ease:cubic-bezier(.23,1,.32,1);
}
:root[data-theme='dark'] .lg-root{
  --lg-bg:#0E1512;--lg-surface:#141E1A;--lg-raised:#1A2822;--lg-text:#E7EDE8;--lg-muted:#9DB0A5;
  --lg-rule:rgba(231,237,232,.14);--lg-rule-strong:rgba(231,237,232,.36);--lg-green:#4FB38A;--lg-on-green:#0E1512;
  --lg-brass:#D2AE5E;--lg-brass-text:#D2AE5E;--lg-err:#F0907A;--lg-err-bg:rgba(240,144,122,.12);--lg-ok-bg:rgba(79,179,138,.12);
}
.lg-root{background:var(--lg-bg);color:var(--lg-text);font-family:'IBM Plex Sans',system-ui,sans-serif;border:1px solid var(--lg-rule);border-radius:6px;overflow:hidden;position:relative}
.lg-root :where(h1,h2,h3,h4){font-family:inherit;color:inherit;line-height:1.2;letter-spacing:normal;font-weight:600}
.lg-mono{font-family:'IBM Plex Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.lg-wrap{max-width:68rem;margin:0 auto;padding:0 clamp(1rem,4vw,2.5rem)}
.lg-section{padding:clamp(2.5rem,6vw,4.5rem) 0;border-top:1px solid var(--lg-rule);scroll-margin-top:calc(var(--shell-header-height,4rem) + 1rem)}
.lg-eyebrow{font-family:'IBM Plex Mono',monospace;font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;color:var(--lg-brass-text)}
.lg-h1{font-size:clamp(2.2rem,5.5vw,4rem);line-height:1.04;font-weight:600;letter-spacing:-.02em;margin:.5rem 0 0}
.lg-h2{font-size:clamp(1.5rem,3vw,2.1rem);line-height:1.15;font-weight:600;letter-spacing:-.01em;margin:.4rem 0 0;max-width:34ch}
.lg-p{color:var(--lg-muted);line-height:1.65;max-width:62ch}
.lg-rule2{border:0;height:5px;border-top:1px solid var(--lg-brass);border-bottom:1px solid var(--lg-brass);margin:1.25rem 0;width:7rem}
.lg-card{background:var(--lg-surface);border:1px solid var(--lg-rule);border-radius:4px;padding:1.1rem 1.2rem}
.lg-grid3{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))}
.lg-btn{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:.55rem 1rem;border-radius:4px;border:1px solid var(--lg-rule-strong);background:transparent;color:var(--lg-text);font:inherit;font-size:.9rem;font-weight:500;cursor:pointer;text-decoration:none;transition:transform 160ms var(--lg-ease),background-color 160ms ease,border-color 160ms ease}
.lg-btn:active{transform:scale(.97)}
.lg-btn:focus-visible,.lg-input:focus-visible,.lg-radio:focus-within{outline:2px solid var(--lg-green);outline-offset:2px}
.lg-btn--primary{background:var(--lg-green);color:var(--lg-on-green);border-color:var(--lg-green)}
.lg-btn[aria-pressed='true']{background:var(--lg-raised);border-color:var(--lg-green)}
.lg-btn--primary[aria-pressed='true']{background:var(--lg-green)}
@media (hover:hover){.lg-btn:hover{background:var(--lg-raised)}.lg-btn--primary:hover{background:var(--lg-green);filter:brightness(1.08)}.lg-card--lift{transition:transform 220ms var(--lg-ease),border-color 220ms ease}.lg-card--lift:hover{transform:translateY(-3px);border-color:var(--lg-brass)}}
.lg-chip{display:inline-flex;align-items:center;gap:.35rem;font-size:.78rem;padding:.2rem .6rem;border-radius:3px;border:1px solid var(--lg-rule-strong);font-family:'IBM Plex Mono',monospace}
.lg-chain{display:flex;gap:0;align-items:stretch;overflow-x:auto;padding:.5rem 0 1rem}
.lg-link{width:1.6rem;flex:none;align-self:center;height:2px;background:var(--lg-brass);position:relative}
.lg-block{flex:0 0 11.5rem;border:1px solid var(--lg-rule-strong);background:var(--lg-surface);border-radius:4px;padding:.7rem .8rem;font-size:.8rem;position:relative;transition:border-color 200ms ease,background-color 200ms ease}
.lg-block[data-state='bad']{border-color:var(--lg-err);background:var(--lg-err-bg)}
.lg-block[data-state='ok']{border-color:var(--lg-green)}
.lg-hash{font-family:'IBM Plex Mono',monospace;font-size:.78rem;word-break:break-all}
.lg-input{width:100%;min-height:44px;padding:.5rem .7rem;border:1px solid var(--lg-rule-strong);border-radius:4px;background:var(--lg-bg);color:var(--lg-text);font:inherit;font-family:'IBM Plex Mono',monospace}
.lg-radio{display:flex;gap:.6rem;align-items:center;min-height:44px;padding:.35rem .6rem;border:1px solid var(--lg-rule);border-radius:4px;cursor:pointer;font-size:.88rem}
.lg-radio:has(input:checked){border-color:var(--lg-green);background:var(--lg-ok-bg)}
.lg-result{display:flex;gap:.7rem;align-items:flex-start;border:1px solid var(--lg-rule-strong);border-radius:4px;padding:.8rem 1rem;font-size:.92rem;line-height:1.5}
.lg-result[data-state='bad']{border-color:var(--lg-err);background:var(--lg-err-bg)}
.lg-result[data-state='ok']{border-color:var(--lg-green);background:var(--lg-ok-bg)}
.lg-flow{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(10.5rem,1fr))}
.lg-flow li{list-style:none;border:1px solid var(--lg-rule);border-top:2px solid var(--lg-brass);background:var(--lg-surface);padding:.8rem .9rem;border-radius:3px;font-size:.88rem;color:var(--lg-muted);line-height:1.5}
.lg-flow b{display:block;color:var(--lg-text);font-weight:600;margin-bottom:.2rem}
.lg-table{width:100%;border-collapse:collapse;font-size:.9rem}
.lg-table th{text-align:left;font-weight:500;font-family:'IBM Plex Mono',monospace;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--lg-muted);padding:.6rem .8rem;border-bottom:2px solid var(--lg-rule-strong)}
.lg-table td{padding:.8rem;border-bottom:1px solid var(--lg-rule);vertical-align:top;line-height:1.55;color:var(--lg-muted)}
.lg-table td:first-child{color:var(--lg-text);font-weight:500;width:28%}
.lg-sweep{position:absolute;inset:auto 0 0 0;height:2px;background:linear-gradient(90deg,transparent,var(--lg-brass),transparent);transform:translateX(-100%);animation:lg-sweep 5.5s var(--lg-ease) infinite}
@keyframes lg-sweep{0%{transform:translateX(-100%)}60%,100%{transform:translateX(100%)}}
.lg-slot{border:1px dashed var(--lg-rule-strong);border-radius:4px;padding:2rem 1rem;text-align:center;color:var(--lg-muted);font-size:.9rem}
@media (max-width:640px){.lg-table td:first-child{width:auto}.lg-table,.lg-table tbody,.lg-table tr,.lg-table td{display:block}.lg-table thead{display:none}.lg-table tr{border-bottom:1px solid var(--lg-rule);padding:.5rem 0}.lg-table td{border:0;padding:.25rem .2rem}}
@media (prefers-reduced-motion:reduce){.lg-sweep{animation:none;display:none}.lg-btn,.lg-card--lift,.lg-block{transition:none}.lg-btn:active{transform:none}}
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

/* ---------- Tamper test (invented sample journals; real SHA-256 in the browser) ---------- */

interface Journal {
  id: string
  date: string
  memo: string
  amount: number
}

const ORIGINAL: Journal[] = [
  { id: 'JE-0001', date: '2026-12-01', memo: 'Opening balances', amount: 250000 },
  { id: 'JE-0002', date: '2026-12-03', memo: 'Sales invoice 118', amount: 48500 },
  { id: 'JE-0003', date: '2026-12-05', memo: 'Rent, December', amount: 32000 },
  { id: 'JE-0004', date: '2026-12-09', memo: 'Supplier payment', amount: 19750 },
  { id: 'JE-0005', date: '2026-12-12', memo: 'Accrued utilities', amount: 6200 },
]

const peso = (n: number) => `PHP ${n.toLocaleString('en-US')}`

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function chainHashes(rows: Journal[]): Promise<string[]> {
  const out: string[] = []
  let prev = 'GENESIS'
  for (const r of rows) {
    prev = await sha256Hex(`${prev}|${r.id}|${r.date}|${r.memo}|${r.amount}`)
    out.push(prev)
  }
  return out
}

const short = (h?: string) => (h ? h.slice(0, 8) : '--------')

function TamperTest() {
  const [rows, setRows] = useState<Journal[]>(ORIGINAL)
  const [removed, setRemoved] = useState(false)
  const [target, setTarget] = useState(1)
  const [draft, setDraft] = useState('48500')
  const [stored, setStored] = useState<string[]>([])
  const [recomputed, setRecomputed] = useState<string[]>([])
  const reduce = usePrefersReducedMotion()

  useEffect(() => {
    let live = true
    chainHashes(ORIGINAL).then((h) => live && setStored(h))
    return () => {
      live = false
    }
  }, [])

  const visible = removed ? rows.slice(0, rows.length - 1) : rows

  useEffect(() => {
    let live = true
    chainHashes(visible).then((h) => live && setRecomputed(h))
    return () => {
      live = false
    }
  }, [visible])

  const digest = stored[stored.length - 1]
  const firstBad = visible.findIndex((_, i) => stored[i] && recomputed[i] && stored[i] !== recomputed[i])
  const ready = stored.length > 0 && recomputed.length === visible.length
  const chainOk = ready && firstBad === -1
  const head = visible.length ? recomputed[visible.length - 1] : undefined
  const digestOk = ready && head === digest

  const applyEdit = () => {
    const n = Number(draft)
    if (!Number.isFinite(n) || n < 0) return
    setRows((rs) => rs.map((r, i) => (i === target ? { ...r, amount: Math.round(n) } : r)))
  }
  const reset = () => {
    setRows(ORIGINAL)
    setRemoved(false)
    setDraft(String(ORIGINAL[target].amount))
  }
  const pickRow = (i: number) => {
    setTarget(i)
    setDraft(String(rows[i].amount))
  }

  return (
    <div>
      <div className="lg-chain" role="list" aria-label="Journal hash chain">
        {visible.map((r, i) => {
          const bad = firstBad !== -1 && i >= firstBad
          const state = !ready ? 'idle' : bad ? 'bad' : 'ok'
          return (
            <div key={r.id} style={{ display: 'flex' }} role="listitem">
              {i > 0 && <span className="lg-link" aria-hidden />}
              <motion.div
                className="lg-block"
                data-state={state}
                animate={bad && !reduce ? { x: [0, -3, 3, -2, 0] } : { x: 0 }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              >
                <div className="lg-mono" style={{ fontWeight: 500 }}>
                  {r.id}
                </div>
                <div style={{ color: 'var(--lg-muted)', margin: '.15rem 0 .35rem' }}>{r.memo}</div>
                <div className="lg-mono">{peso(r.amount)}</div>
                <div className="lg-hash" style={{ marginTop: '.5rem', color: 'var(--lg-muted)' }}>
                  stored {short(stored[i])}
                </div>
                <div className="lg-hash" style={{ color: bad ? 'var(--lg-err)' : 'var(--lg-green)' }}>
                  now {short(recomputed[i])}
                </div>
                <div style={{ marginTop: '.4rem', fontSize: '.78rem', fontWeight: 500, color: bad ? 'var(--lg-err)' : 'var(--lg-green)' }}>
                  {!ready ? 'Checking' : bad ? 'Hash mismatch' : 'Hash matches'}
                </div>
              </motion.div>
            </div>
          )
        })}
      </div>

      <div className="lg-grid3" style={{ marginTop: '1rem' }}>
        <fieldset className="lg-card" style={{ margin: 0 }}>
          <legend className="lg-eyebrow" style={{ padding: '0 .4rem' }}>
            1. Alter a posted row
          </legend>
          <div style={{ display: 'grid', gap: '.4rem' }}>
            {rows.map((r, i) => (
              <label key={r.id} className="lg-radio">
                <input type="radio" name="lg-row" checked={target === i} onChange={() => pickRow(i)} />
                <span className="lg-mono">{r.id}</span>
                <span style={{ color: 'var(--lg-muted)' }}>{r.memo}</span>
              </label>
            ))}
          </div>
          <label htmlFor="lg-amount" style={{ display: 'block', margin: '.8rem 0 .3rem', fontSize: '.85rem', color: 'var(--lg-muted)' }}>
            New amount for {rows[target].id}
          </label>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <input
              id="lg-amount"
              className="lg-input"
              inputMode="numeric"
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ''))}
            />
            <button type="button" className="lg-btn lg-btn--primary" onClick={applyEdit}>
              Edit
            </button>
          </div>
        </fieldset>

        <div className="lg-card">
          <p className="lg-eyebrow" style={{ margin: 0 }}>
            2. Remove the newest entry
          </p>
          <p className="lg-p" style={{ fontSize: '.9rem', margin: '.6rem 0 .9rem' }}>
            Delete the last journal. Every remaining row is untouched, so the chain still adds up on its own.
          </p>
          <button type="button" className="lg-btn" aria-pressed={removed} onClick={() => setRemoved((v) => !v)}>
            {removed ? 'Put it back' : 'Remove JE-0005'}
          </button>
          <div style={{ marginTop: '.8rem' }}>
            <button type="button" className="lg-btn" onClick={reset}>
              <RotateCcw size={16} aria-hidden /> Reset all
            </button>
          </div>
        </div>

        <div className="lg-card" aria-live="polite">
          <p className="lg-eyebrow" style={{ margin: 0 }}>
            3. Verify books
          </p>
          <div style={{ display: 'grid', gap: '.6rem', marginTop: '.7rem' }}>
            <div className="lg-result" data-state={!ready ? 'idle' : chainOk ? 'ok' : 'bad'}>
              {!ready ? null : chainOk ? <CheckCircle2 size={20} aria-hidden /> : <XCircle size={20} aria-hidden />}
              <span>
                <b>Chain check:</b>{' '}
                {!ready ? 'Checking' : chainOk ? 'Valid. Every row matches its stored hash.' : `Failed at ${visible[firstBad].id}. It and every later row no longer match.`}
              </span>
            </div>
            <div className="lg-result" data-state={!ready ? 'idle' : digestOk ? 'ok' : 'bad'}>
              {!ready ? null : digestOk ? <CheckCircle2 size={20} aria-hidden /> : <XCircle size={20} aria-hidden />}
              <span>
                <b>Period-close digest:</b>{' '}
                {!ready
                  ? 'Checking'
                  : digestOk
                    ? `Matches ${short(digest)}, saved outside the database.`
                    : `Differs from ${short(digest)}, saved outside the database.`}
              </span>
            </div>
          </div>
        </div>
      </div>
      <p className="lg-p" style={{ fontSize: '.85rem', marginTop: '.9rem' }}>
        Sample journals are invented, and the hashing runs in your browser with real SHA-256. Removing the newest row is invisible to the chain check alone, which is why the
        digest is held outside the database.
      </p>
    </div>
  )
}

const FLOW = [
  { t: 'Draft', d: 'Saved on the server with a version number.' },
  { t: 'Check', d: 'Lists every fault that would stop posting. Writes nothing.' },
  { t: 'Post', d: 'An approver posts after a recent authenticator code. The database refuses an unbalanced journal or a closed period.' },
  { t: 'Chain', d: 'The journal gets a number and joins the hash chain. An audit event is written in the same transaction.' },
  { t: 'Correct', d: 'Mistakes are reversed, or corrected: reverse and open a replacement draft.' },
]

const EVIDENCE: { problem: string; solution: string; evidence: string }[] = [
  {
    problem: 'Records must stay correct even if application code is wrong',
    solution: 'Balance, immutability and period rules live in PostgreSQL triggers and functions.',
    evidence: 'Database tests for an unbalanced posting, an injected failure, and edits or deletes of posted rows.',
  },
  {
    problem: 'A privileged user could alter history',
    solution: 'SHA-256 hash chains over journals and audit events, with digests stored outside the database.',
    evidence: 'Tests alter posted and audit rows as the owner and verification fails. Removing the newest journal is caught only by the external digest.',
  },
  {
    problem: 'A retried request could book twice',
    solution: 'Idempotency keys stored in the database.',
    evidence: 'Test E5: 100 identical concurrent requests create one journal.',
  },
  {
    problem: 'Reports slow at volume',
    solution: 'Ledger and date copied onto journal lines, a covering index, and a composite foreign key so a line cannot disagree with its journal.',
    evidence: 'Local Docker, 10 million lines: one-year trial balance 1.8 to 3.3 s before, 0.39 s after.',
  },
  {
    problem: 'Backups are only useful if they restore',
    solution: 'A restore drill: back up test books to a real bucket and restore into a fresh Supabase project.',
    evidence: 'Chains, trial balance, privileges and the attached document matched (2026-12-11).',
  },
  {
    problem: 'Reports must be reproducible',
    solution: 'Each report records the journal sequence it was taken at and can be rerun at that point.',
    evidence: 'Report test T3.',
  },
]

export function LedgIoPage() {
  const { setActiveProjectId } = useThemeAccent()
  const reduce = usePrefersReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const rulesY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])

  useEffect(() => {
    setActiveProjectId('ledg_io')
    return () => setActiveProjectId(null)
  }, [setActiveProjectId])

  const heroBlocks = useMemo(() => ORIGINAL.slice(0, 4), [])

  return (
    <div className="lg-root">
      <style>{LEDG_THEME_CSS}</style>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <header ref={heroRef} style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(2.5rem,7vw,5rem) 0 clamp(2rem,5vw,3.5rem)' }}>
          <motion.div
            aria-hidden
            style={{
              y: rulesY,
              position: 'absolute',
              inset: '-10% 0 0 0',
              backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 47px, var(--lg-rule) 47px 48px)',
              maskImage: 'linear-gradient(to bottom, #000 30%, transparent)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 30%, transparent)',
            }}
          />
          <div className="lg-wrap" style={{ position: 'relative' }}>
            <p className="lg-eyebrow">Accounting system · Nov–Dec 2026</p>
            <h1 className="lg-h1">Ledg.io</h1>
            <hr className="lg-rule2" />
            <p style={{ fontSize: 'clamp(1.15rem,2.4vw,1.5rem)', maxWidth: '30ch', lineHeight: 1.35, fontWeight: 500, margin: 0 }}>{project.tagline}</p>
            <p className="lg-p" style={{ marginTop: '1rem' }}>
              A multi-company, double-entry web application for accountants and bookkeepers, Philippine businesses first. Ledger rules are enforced in PostgreSQL, records are linked by
              SHA-256 hash chains, and a drilled backup and restore protects the books.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', margin: '1.25rem 0' }}>
              {['C#', 'ASP.NET Core 8', 'PostgreSQL', 'React 19', 'TypeScript'].map((t) => (
                <span key={t} className="lg-chip">
                  {t}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem' }}>
              {project.liveUrl && (
                <a className="lg-btn lg-btn--primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  Open staging demo <ArrowUpRight size={16} aria-hidden />
                </a>
              )}
              <a className="lg-btn" href="#lg-tamper">
                Try the tamper test
              </a>
            </div>
            <p className="lg-p" style={{ fontSize: '.8rem', marginTop: '.8rem' }}>
              The demo is a staging deployment, not a production system.
            </p>

            <div className="lg-chain" aria-hidden style={{ marginTop: '2rem', position: 'relative' }}>
              {heroBlocks.map((r, i) => (
                <div key={r.id} style={{ display: 'flex' }}>
                  {i > 0 && <span className="lg-link" />}
                  <motion.div
                    className="lg-block"
                    data-state="ok"
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.12, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <div className="lg-mono" style={{ fontWeight: 500 }}>
                      {r.id}
                    </div>
                    <div className="lg-hash" style={{ color: 'var(--lg-green)', marginTop: '.35rem' }}>
                      {`#${(i * 40503 + 9173).toString(16).padStart(6, '0')}`}
                    </div>
                  </motion.div>
                </div>
              ))}
              <span className="lg-sweep" />
            </div>

            <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(9rem,1fr))', gap: '1rem', margin: '2rem 0 0' }}>
              {project.metrics?.map((m) => (
                <div key={m.label} style={{ borderTop: '2px solid var(--lg-brass)', paddingTop: '.6rem' }}>
                  <dt className="lg-eyebrow" style={{ color: 'var(--lg-muted)' }}>
                    {m.label}
                  </dt>
                  <dd className="lg-mono" style={{ margin: '.2rem 0 0', fontSize: '1.8rem', fontWeight: 500 }}>
                    <KineticCounter value={m.value} suffix={m.suffix} />
                  </dd>
                  <dd className="lg-p" style={{ margin: 0, fontSize: '.78rem' }}>
                    {m.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section id="ledg-problem" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">The problem</p>
              <h2 className="lg-h2">Books that cannot be silently changed, can be verified, and can be recovered</h2>
            </Reveal>
            <div className="lg-grid3" style={{ marginTop: '1.5rem' }}>
              {[
                { i: Database, t: 'Correct even if the code is wrong', d: 'Balance, immutability and period rules sit in the database, so they hold whatever calls it.' },
                { i: Fingerprint, t: 'Provable, not promised', d: 'A privileged user could alter history. Hash chains make that detectable, and an outside digest catches removals.' },
                { i: HardDriveDownload, t: 'Recoverable', d: 'Encrypted nightly backups, with a restore that was actually drilled into a fresh project.' },
              ].map(({ i: Icon, t, d }, k) => (
                <Reveal key={t} delay={k * 0.08}>
                  <div className="lg-card lg-card--lift" style={{ height: '100%' }}>
                    <Icon size={22} aria-hidden style={{ color: 'var(--lg-green)' }} />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '.7rem 0 .3rem' }}>{t}</h3>
                    <p className="lg-p" style={{ margin: 0, fontSize: '.92rem' }}>
                      {d}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="lg-section" aria-label="Product screens">
          <div className="lg-wrap">
            <CsStage
              project="ledg_io"
              label="The product"
              note="A ledger that reads like a ledger."
              ratio={2.2}
              items={[
                { shot: cs("ledg_io", "01"), x: 1, y: 6, w: 46, z: 2 },
                { shot: cs("ledg_io", "03"), x: 54, y: 0, w: 28, z: 1, drift: 14, mw: 92 },
                { shot: cs("ledg_io", "04"), x: 74, y: 49, w: 24, z: 3, drift: 26, mw: 84 },
                { shot: cs("ledg_io", "05"), x: 50, y: 55, w: 26, z: 4, drift: 8, mw: 88 },
              ]}
            />
          </div>
        </section>

        <section id="lg-tamper" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">Tamper test</p>
              <h2 className="lg-h2">Change one row and watch the chain give it away</h2>
              <p className="lg-p" style={{ marginTop: '.8rem' }}>
                Each journal&apos;s hash includes the hash before it. Alter any posted row and its hash, and every hash after it, stops matching.
              </p>
            </Reveal>
            <div style={{ marginTop: '1.5rem' }}>
              <TamperTest />
            </div>
            <CsStage
              project="ledg_io"
              label="Proof, from the real app"
              note="Drag to see the chain break."
              ratio={1.7}
              items={[
                { compare: [cs("ledg_io", "02"), cs("ledg_io", "10")], labels: ["Intact", "Tampered"], focus: [{ x: 17, y: 28, w: 60, h: 28 }], x: 14, y: 0, w: 72, mw: 100 },
              ]}
            />
          </div>
        </section>

        <section id="ledg-architecture" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">Architecture</p>
              <h2 className="lg-h2">Rules in SQL, workflow and permissions in C#</h2>
              <p className="lg-p" style={{ marginTop: '.8rem' }}>
                {project.architectureSummary}
              </p>
            </Reveal>
            <ol className="lg-flow" style={{ padding: 0, marginTop: '1.5rem' }}>
              {FLOW.map((f, i) => (
                <Reveal key={f.t} delay={i * 0.07}>
                  <li style={{ height: '100%' }}>
                    <b>
                      <span className="lg-mono" style={{ color: 'var(--lg-brass-text)' }}>
                        0{i + 1}
                      </span>{' '}
                      {f.t}
                    </b>
                    {f.d}
                  </li>
                </Reveal>
              ))}
            </ol>
            <div className="lg-grid3" style={{ marginTop: '1.5rem' }}>
              {project.decisions.map((d) => (
                <div key={d.title} className="lg-card">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 .35rem' }}>{d.title}</h3>
                  <p className="lg-p" style={{ margin: 0, fontSize: '.9rem' }}>
                    {d.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="ledg-evidence" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">Engineering highlights</p>
              <h2 className="lg-h2">Each claim comes with the test or measurement behind it</h2>
            </Reveal>
            <table className="lg-table" style={{ marginTop: '1.25rem' }}>
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col">Solution</th>
                  <th scope="col">Evidence</th>
                </tr>
              </thead>
              <tbody>
                {EVIDENCE.map((e) => (
                  <tr key={e.problem}>
                    <td>{e.problem}</td>
                    <td>{e.solution}</td>
                    <td>{e.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="lg-p" style={{ fontSize: '.82rem', marginTop: '.9rem' }}>
              Performance figures are from a local Docker benchmark, not a hosted server. Counts were taken on the main branch on 2026-12-16.
            </p>
          </div>
        </section>

        <section id="ledg-quality" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">Testing, interface and stack</p>
              <h2 className="lg-h2">Tested against a real database, built for long keyboard sessions</h2>
            </Reveal>
            <div className="lg-grid3" style={{ marginTop: '1.25rem' }}>
              <div className="lg-card">
                <FileCheck2 size={22} aria-hidden style={{ color: 'var(--lg-green)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '.6rem 0 .3rem' }}>Testing</h3>
                <p className="lg-p" style={{ margin: 0, fontSize: '.9rem' }}>
                  About 195 .NET tests against real PostgreSQL, plus Vitest and Playwright suites with axe accessibility checks, all run in GitHub Actions.
                </p>
              </div>
              <div className="lg-card">
                <ShieldAlert size={22} aria-hidden style={{ color: 'var(--lg-green)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '.6rem 0 .3rem' }}>Interface</h3>
                <p className="lg-p" style={{ margin: 0, fontSize: '.9rem' }}>
                  Tab moves through fields, Enter adds a line, and rows pasted from a spreadsheet fill lines with bad rows marked before saving. Light and dark themes, with status shown by icon and
                  word. The goal is WCAG 2.2 AA; there is no formal audit.
                </p>
              </div>
              <div className="lg-card">
                <Database size={22} aria-hidden style={{ color: 'var(--lg-green)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '.6rem 0 .3rem' }}>Stack</h3>
                <ul className="lg-p" style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '.9rem' }}>
                  {project.stack.map((s) => (
                    <li key={s.name}>{s.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="ledg-lessons" className="lg-section">
          <div className="lg-wrap">
            <Reveal>
              <p className="lg-eyebrow">What I learned</p>
              <h2 className="lg-h2">Four lessons the project records</h2>
            </Reveal>
            <ol style={{ padding: 0, margin: '1.25rem 0 0', display: 'grid', gap: '.8rem' }}>
              {project.lessonsLearned.map((l, i) => (
                <li key={l} className="lg-card" style={{ listStyle: 'none', display: 'flex', gap: '1rem' }}>
                  <span className="lg-mono" style={{ color: 'var(--lg-brass-text)' }}>
                    0{i + 1}
                  </span>
                  <span className="lg-p" style={{ margin: 0 }}>
                    {l}
                  </span>
                </li>
              ))}
            </ol>

            <CsStrip project="ledg_io" />

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', marginTop: '2rem', alignItems: 'center' }}>
              <Link to="/#projects" className="lg-btn">
                All projects
              </Link>
              <Link to="/projects/payrollph" className="lg-btn lg-btn--primary">
                Next: PayrollPH <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
