import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApplicationDialog } from '@/components/applications/application-dialog'

export function QuickAddFab() {
  return (
    <ApplicationDialog
      trigger={
        <Button
          size="icon"
          className="fixed right-6 bottom-6 z-30 size-14 rounded-full shadow-lg"
          aria-label="Quick add application"
        >
          <Plus className="size-6" />
        </Button>
      }
    />
  )
}
