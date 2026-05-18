import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { JOB_TYPES, JOB_TYPE_LABEL, type JobType } from '@/lib/pipeline'

const ALL = '__all__'

export function JobTypeFilter({
  value,
  onChange,
}: {
  value?: JobType
  onChange: (jobType: JobType | undefined) => void
}) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(v) => onChange(v === ALL ? undefined : (v as JobType))}
    >
      <SelectTrigger className="w-40" aria-label="Job type">
        <SelectValue placeholder="All types" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All types</SelectItem>
        {JOB_TYPES.map((jt) => (
          <SelectItem key={jt} value={jt}>
            {JOB_TYPE_LABEL[jt]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
