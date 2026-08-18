import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:gap-6">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-[2rem] lg:leading-tight">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-white/55 lg:text-base lg:leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function SectionHeading({
  children,
  step,
}: {
  children: React.ReactNode
  step?: number
}) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-base font-semibold text-white/90 lg:mb-5 lg:text-lg">
      {step != null && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#22c55e]/15 text-sm font-bold text-[#22c55e] lg:size-8 lg:text-base">
          {step}
        </span>
      )}
      {children}
    </h2>
  )
}

export function StatusChip({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-3 py-1 text-sm font-medium lg:px-3.5 lg:py-1.5',
        className,
      )}
    >
      {label}
    </span>
  )
}

export function SelectChip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 lg:px-5 lg:py-3 lg:text-base',
        selected
          ? 'border-[#22c55e] bg-[#22c55e] text-black shadow-md shadow-[#22c55e]/20'
          : 'border-white/10 bg-white/5 text-white/85 hover:border-[#22c55e]/40 hover:bg-white/8',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function ChoiceCard({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-2xl border p-5 text-left transition-all duration-300 lg:p-6',
        selected
          ? 'border-[#22c55e]/50 bg-[#22c55e]/10 ring-2 ring-[#22c55e]/20'
          : 'border-white/10 bg-white/[0.03] hover:border-[#22c55e]/25 hover:bg-[#22c55e]/4',
        className,
      )}
    >
      {children}
    </button>
  )
}
