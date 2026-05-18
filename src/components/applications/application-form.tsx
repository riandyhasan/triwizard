import { useForm } from '@tanstack/react-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { JOB_TYPES, JOB_TYPE_LABEL } from '@/lib/pipeline'
import {
  applicationFormSchema,
  type ApplicationFormValues,
} from '@/lib/validators'
import { TagInput } from './tag-input'

const EMPTY: ApplicationFormValues = {
  company: '',
  role: '',
  url: '',
  jobType: 'full_time',
  location: '',
  salaryMin: '',
  salaryMax: '',
  tags: [],
  notes: '',
  appliedAt: new Date().toISOString().slice(0, 10),
}

function FieldError({ errors }: { errors: Array<unknown> }) {
  if (!errors.length) return null
  const msg = errors
    .map((e) =>
      typeof e === 'string'
        ? e
        : e && typeof e === 'object' && 'message' in e
          ? String((e as { message: unknown }).message)
          : '',
    )
    .filter(Boolean)
    .join(', ')
  if (!msg) return null
  return <p className="text-destructive text-xs">{msg}</p>
}

export function ApplicationForm({
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  defaultValues?: Partial<ApplicationFormValues>
  submitLabel: string
  onSubmit: (values: ApplicationFormValues) => Promise<void>
  onCancel?: () => void
}) {
  const form = useForm({
    defaultValues: { ...EMPTY, ...defaultValues },
    validators: { onChange: applicationFormSchema },
    onSubmit: async ({ value }) => {
      await onSubmit(value)
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
      className="space-y-4"
      noValidate
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <form.Field name="company">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Company</Label>
              <Input
                id={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="role">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Role</Label>
              <Input
                id={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="jobType">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Job type</Label>
              <Select
                value={field.state.value}
                onValueChange={(v) =>
                  field.handleChange(v as ApplicationFormValues['jobType'])
                }
              >
                <SelectTrigger id={field.name} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((jt) => (
                    <SelectItem key={jt} value={jt}>
                      {JOB_TYPE_LABEL[jt]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </form.Field>

        <form.Field name="appliedAt">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Date applied</Label>
              <Input
                id={field.name}
                type="date"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="location">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Location</Label>
              <Input
                id={field.name}
                placeholder="Remote, NYC, …"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="url">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Job posting URL</Label>
              <Input
                id={field.name}
                placeholder="https://…"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="salaryMin">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Salary min</Label>
              <Input
                id={field.name}
                type="number"
                inputMode="numeric"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="salaryMax">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={field.name}>Salary max</Label>
              <Input
                id={field.name}
                type="number"
                inputMode="numeric"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>
      </div>

      <form.Field name="tags">
        {(field) => (
          <div className="space-y-1.5">
            <Label>Tags</Label>
            <TagInput
              value={field.state.value}
              onChange={(tags) => field.handleChange(tags)}
            />
          </div>
        )}
      </form.Field>

      <form.Field name="notes">
        {(field) => (
          <div className="space-y-1.5">
            <Label htmlFor={field.name}>Notes</Label>
            <Textarea
              id={field.name}
              rows={3}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </div>
        )}
      </form.Field>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <form.Subscribe
          selector={(s) => ({
            canSubmit: s.canSubmit,
            isSubmitting: s.isSubmitting,
          })}
        >
          {({ canSubmit, isSubmitting }) => (
            <Button type="submit" disabled={!canSubmit || isSubmitting}>
              {isSubmitting ? 'Saving…' : submitLabel}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
