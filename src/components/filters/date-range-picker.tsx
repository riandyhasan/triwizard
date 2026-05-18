import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { RangePreset } from '@/lib/search-schemas'

const LABELS: Record<RangePreset, string> = {
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '6mo': 'Last 6 months',
  '1yr': 'Last year',
  all: 'All time',
  custom: 'Custom range',
}

export function DateRangePicker({
  range,
  from,
  to,
  onChange,
}: {
  range: RangePreset
  from?: string
  to?: string
  onChange: (patch: {
    range?: RangePreset
    from?: string
    to?: string
  }) => void
}) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Select
        value={range}
        onValueChange={(v) => onChange({ range: v as RangePreset })}
      >
        <SelectTrigger className="w-44" aria-label="Date range">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(LABELS) as Array<RangePreset>).map((r) => (
            <SelectItem key={r} value={r}>
              {LABELS[r]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {range === 'custom' ? (
        <>
          <div className="space-y-1">
            <Label htmlFor="range-from" className="text-xs">
              From
            </Label>
            <Input
              id="range-from"
              type="date"
              value={from ?? ''}
              onChange={(e) =>
                onChange({ from: e.target.value || undefined })
              }
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="range-to" className="text-xs">
              To
            </Label>
            <Input
              id="range-to"
              type="date"
              value={to ?? ''}
              onChange={(e) => onChange({ to: e.target.value || undefined })}
            />
          </div>
        </>
      ) : null}
    </div>
  )
}
