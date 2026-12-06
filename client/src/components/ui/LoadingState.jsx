import { RefreshCw } from 'lucide-react'
import { cn } from '../../utils/cn'

/**
 * LoadingState — spinner with optional label, fills its container.
 */
export default function LoadingState({ label = 'Loading…', className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      <RefreshCw size={22} className="text-[#6366F1] animate-spin" />
      <p className="text-xs text-[#64748B]">{label}</p>
    </div>
  )
}

/**
 * SkeletonLine — single shimmer placeholder line.
 */
export function SkeletonLine({ width = '100%', className }) {
  return (
    <div
      className={cn('h-3 bg-[#1E2D45] rounded-md animate-pulse', className)}
      style={{ width }}
    />
  )
}

/**
 * SkeletonCard — card-shaped shimmer placeholder.
 */
export function SkeletonCard({ className }) {
  return (
    <div className={cn('bg-[#172033] border border-[#1E2D45] rounded-xl p-5 space-y-3 animate-pulse', className)}>
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 bg-[#1E2D45] rounded-lg" />
        <div className="w-12 h-5 bg-[#1E2D45] rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-6 w-20 bg-[#1E2D45] rounded" />
        <div className="h-3 w-28 bg-[#1E2D45] rounded" />
      </div>
    </div>
  )
}
