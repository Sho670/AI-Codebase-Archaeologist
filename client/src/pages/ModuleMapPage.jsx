import { Boxes } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function ModuleMapPage() {
  usePageTitle('Module Map')

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <PageHeader
        title="Module Map"
        subtitle="High-level view of module boundaries and cross-module relationships"
      />
      <EmptyState
        icon={Boxes}
        title="Module map not available yet"
        message="Module boundary analysis will appear here after AST parsing is integrated in Phase 4."
        action={
          <Link to="/analyze">
            <Button size="sm">Analyze a Repository</Button>
          </Link>
        }
      />
    </div>
  )
}
