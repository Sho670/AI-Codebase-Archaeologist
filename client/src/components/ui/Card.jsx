import { cn } from '../../utils/cn'

export default function Card({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200 rounded-xl shadow-sm',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
