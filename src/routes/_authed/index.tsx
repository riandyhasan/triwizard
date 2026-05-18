import { createFileRoute } from '@tanstack/react-router'
import { LayoutDashboard } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/')({
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <EmptyState
        icon={LayoutDashboard}
        title="Dashboard coming in Phase 2"
        description="Summary cards and the interactive Sankey funnel land here once applications and stage transitions exist."
      />
    </div>
  )
}
