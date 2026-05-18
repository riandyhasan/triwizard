import { useState, type ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ApplicationForm } from './application-form'
import {
  useCreateApplication,
  useUpdateApplication,
} from '@/queries/application-mutations'
import {
  toCreatePayload,
  type ApplicationFormValues,
} from '@/lib/validators'

type ExistingApplication = {
  id: string
  company: string
  role: string
  url: string | null
  jobType: ApplicationFormValues['jobType']
  location: string | null
  salaryMin: number | null
  salaryMax: number | null
  tags: Array<string>
  notes: string | null
  appliedAt: string | Date
}

function toFormValues(
  app: ExistingApplication,
): Partial<ApplicationFormValues> {
  return {
    company: app.company,
    role: app.role,
    url: app.url ?? '',
    jobType: app.jobType,
    location: app.location ?? '',
    salaryMin: app.salaryMin?.toString() ?? '',
    salaryMax: app.salaryMax?.toString() ?? '',
    tags: app.tags,
    notes: app.notes ?? '',
    appliedAt: new Date(app.appliedAt).toISOString().slice(0, 10),
  }
}

export function ApplicationDialog({
  trigger,
  application,
  open: controlledOpen,
  onOpenChange,
}: {
  trigger?: ReactNode
  application?: ExistingApplication
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolled, setUncontrolled] = useState(false)
  const open = controlledOpen ?? uncontrolled
  const setOpen = onOpenChange ?? setUncontrolled
  const isEdit = !!application

  const create = useCreateApplication()
  const update = useUpdateApplication()

  async function handleSubmit(values: ApplicationFormValues) {
    const payload = toCreatePayload(values)
    if (isEdit && application) {
      await update.mutateAsync({ id: application.id, patch: payload })
    } else {
      await create.mutateAsync(payload)
    }
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit application' : 'New application'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the details for this application.'
              : 'Track a new job application.'}
          </DialogDescription>
        </DialogHeader>
        <ApplicationForm
          key={application?.id ?? 'new'}
          defaultValues={
            application ? toFormValues(application) : undefined
          }
          submitLabel={isEdit ? 'Save changes' : 'Create application'}
          onSubmit={handleSubmit}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
