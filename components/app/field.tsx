import { cn } from '@/lib/utils'

export const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#22c55e]/50 focus:ring-2 focus:ring-[#22c55e]/20 lg:px-4 lg:py-3 lg:text-base'

const labelClass = 'mb-2 block text-sm font-medium text-white/75 lg:text-[0.9375rem]'

export function Field({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input className={cn(inputClass, className)} {...props} />
    </label>
  )
}

export function SelectField({
  label,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <select className={cn(inputClass, className)} {...props}>
        {children}
      </select>
    </label>
  )
}

export function Card({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-sm shadow-black/20 backdrop-blur-sm transition-colors duration-300 lg:p-6 xl:p-7',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function Textarea({
  label,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const area = <textarea className={cn(inputClass, 'resize-none', className)} {...props} />
  if (!label) return area
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {area}
    </label>
  )
}
