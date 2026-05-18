import { createFileRoute } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'

export const Route = createFileRoute('/_authed/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <EmptyState
        icon={Settings}
        title="Account settings coming in Phase 6"
        description="Change password, update email, GDPR export, delete account, theme."
      />
    </div>
  )
}
