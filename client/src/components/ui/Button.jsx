import { cn } from '../../utils/cn'

const variants = {
  primary:   'bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-sm',
  secondary: 'bg-white border border-[#6366F1] text-[#6366F1] hover:bg-indigo-50 shadow-sm',
  ghost:     'bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100',
  danger:    'bg-red-600 hover:bg-red-700 text-white shadow-sm',
}

const sizes = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2 gap-2',
  lg: 'text-base px-6 py-3 gap-2.5',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...props
}) {
  return (
    <button
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-semibold rounded-lg transition-colors duration-150 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        disabled && 'opacity-50 cursor-not-allowed',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
