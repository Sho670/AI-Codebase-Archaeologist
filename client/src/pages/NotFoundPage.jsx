import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('404 — Page Not Found')

  return (
    <div className="min-h-screen bg-[#0B1020] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <p className="text-8xl font-black text-[#1E2D45]">404</p>
      <h1 className="text-xl font-bold text-[#F1F5F9]">Page not found</h1>
      <p className="text-sm text-[#64748B] max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="text-sm font-semibold text-[#6366F1] hover:text-[#38BDF8] transition-colors"
      >
        ← Back to Home
      </Link>
    </div>
  )
}
