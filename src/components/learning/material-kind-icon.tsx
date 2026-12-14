import { BookOpen, Dumbbell, PlayCircle, StickyNote } from 'lucide-react'
import type { MaterialKind } from '@/lib/learning'

export const MATERIAL_KIND_LABELS: Record<MaterialKind, string> = {
  read: 'Read',
  video: 'Video',
  exercise: 'Exercise',
  note: 'Note',
}

const ICON = {
  read: BookOpen,
  video: PlayCircle,
  exercise: Dumbbell,
  note: StickyNote,
} as const

export function MaterialKindIcon({ kind }: { kind: MaterialKind }) {
  const Icon = ICON[kind]
  return (
    <Icon
      className="text-muted-foreground size-4 shrink-0"
      aria-label={MATERIAL_KIND_LABELS[kind]}
      role="img"
    />
  )
}
