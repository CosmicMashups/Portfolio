import { useTechnicalView } from '@/app/providers/useTechnicalView'
import { cn } from '@/components/ui/cn'

export function ToggleTechnical({ className }: { className?: string }) {
  const { technical, toggleTechnical } = useTechnicalView()

  return (
    <button
      type="button"
      onClick={toggleTechnical}
      className={cn(
        'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-50 flex min-h-11 items-center gap-2 rounded-full border border-[var(--global-border)] px-3.5 py-2 text-xs sm:bottom-5 sm:right-5 sm:px-4 font-medium backdrop-blur-md transition-colors',
        technical
          ? 'border-[var(--accent-primary)] bg-[color:color-mix(in_oklab,var(--accent-primary)_18%,transparent)]'
          : 'bg-[var(--global-surface)]/90 hover:border-[var(--accent-primary)]',
        className,
      )}
      aria-pressed={technical}
      aria-label="Technical view"
    >
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          technical ? 'bg-[var(--accent-primary)]' : 'bg-[var(--global-text-muted)]',
        )}
      />
      <span className="sm:hidden">Tech</span>
      <span className="hidden sm:inline">Technical view</span>
    </button>
  )
}
