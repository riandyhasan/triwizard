import { createFileRoute } from '@tanstack/react-router'
import { BarChart3 } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/analytics')({
  component: AnalyticsPage,
})

function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <EmptyState
        icon={BarChart3}
        title="Analytics coming in Phase 4"
        description="Conversion funnel, time-in-stage, activity heatmap and more."
      />
    </div>
  )
}
