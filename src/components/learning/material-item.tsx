// One Material (FR-LRN-4, 5, 12): kind icon, done checkbox, source/meta,
// external link (new tab, noopener noreferrer) or an inline-expanding Note.
import { useState } from 'react'
import { ChevronDown, ChevronRight, ExternalLink, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { useDeleteMaterial, useToggleMaterialDone } from '@/queries/learning'
import type { MaterialRow } from '@/queries/learning'
import { MaterialKindIcon } from './material-kind-icon'
import { NoteMarkdown } from './note-markdown'

export function MaterialItem({
  material: m,
  controls,
}: {
  material: MaterialRow
  controls: ReactNode
}) {
  const toggle = useToggleMaterialDone()
  const del = useDeleteMaterial()
  const [open, setOpen] = useState(false)
  const checkboxId = `material-${m.id}`
  const meta = [m.source, m.meta].filter(Boolean).join(' · ')

  return (
    <div className="hover:bg-muted/40 rounded-md px-1 py-1">
      <div className="flex items-center gap-2">
        {controls}
        <Checkbox
          id={checkboxId}
          checked={m.isDone}
          onCheckedChange={() => toggle.mutate({ id: m.id })}
          aria-label={`Mark ${m.title} done`}
        />
        <MaterialKindIcon kind={m.kind} />
        {m.kind === 'note' ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className={cn(
              'flex min-w-0 items-center gap-1 text-left text-sm hover:underline',
              m.isDone && 'text-muted-foreground line-through',
            )}
          >
            {open ? (
              <ChevronDown className="size-3.5 shrink-0" aria-hidden />
            ) : (
              <ChevronRight className="size-3.5 shrink-0" aria-hidden />
            )}
            <span className="truncate">{m.title}</span>
          </button>
        ) : (
          <a
            href={m.url ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex min-w-0 items-center gap-1 text-sm hover:underline',
              m.isDone && 'text-muted-foreground line-through',
            )}
          >
            <span className="truncate">{m.title}</span>
            <ExternalLink className="size-3 shrink-0" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        {meta ? (
          <span className="text-muted-foreground hidden shrink-0 text-xs sm:inline">
            {meta}
          </span>
        ) : null}
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto size-7 shrink-0"
          onClick={() => del.mutate({ id: m.id })}
          aria-label={`Delete ${m.title}`}
        >
          <Trash2 className="size-3.5" aria-hidden />
        </Button>
      </div>
      {m.kind === 'note' && open && m.body ? (
        <div className="prose prose-sm dark:prose-invert text-foreground mt-2 ml-24 max-w-none space-y-2 text-sm [&_a]:underline [&_code]:font-mono [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
          <NoteMarkdown body={m.body} />
        </div>
      ) : null}
    </div>
  )
}
