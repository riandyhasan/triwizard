import { Badge } from '@/components/ui/badge'
import { STAGE_COLOR, STAGE_LABEL, type Stage } from '@/lib/pipeline'

export function StageBadge({ stage }: { stage: Stage }) {
  const color = STAGE_COLOR[stage]
  return (
    <Badge
      variant="outline"
      className="border-transparent font-medium text-white"
      style={{ backgroundColor: color }}
    >
      {STAGE_LABEL[stage]}
    </Badge>
  )
}
