// One Topic (or Subtopic) on /learn/$roadmapId: collapsible, with status
// chip, Materials, Needed for, and (for top-level Topics) Subtopics.
import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ChevronDown,
  ChevronRight,
  ListPlus,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  useCreateTopic,
  useDeleteTopic,
  useReorderMaterials,
  useReorderTopics,
  useUpdateTopic,
} from '@/queries/learning'
import type { SubtopicNode, TopicNode } from '@/queries/learning'
import { AddMaterialForm } from './add-material-form'
import { ConfirmDelete } from './confirm-delete'
import { InlineTitleForm } from './inline-title-form'
import { MaterialItem } from './material-item'
import { NeededFor } from './needed-for'
import { SortableList } from './sortable-list'
import { TopicStatusChip } from './topic-status-chip'

export function TopicItem({
  topic,
  roadmapId,
  controls,
  isSubtopic = false,
}: {
  topic: TopicNode | SubtopicNode
  roadmapId: string
  controls: ReactNode
  isSubtopic?: boolean
}) {
  const [open, setOpen] = useState(!isSubtopic)
  const [renaming, setRenaming] = useState(false)
  const [adding, setAdding] = useState<null | 'material' | 'subtopic'>(null)
  const update = useUpdateTopic()
  const del = useDeleteTopic()
  const createTopic = useCreateTopic()
  const reorderMaterials = useReorderMaterials()
  const reorderTopics = useReorderTopics()
  const subtopics = 'subtopics' in topic ? topic.subtopics : []
  const doneMaterials = topic.materials.filter((m) => m.isDone).length
  const regionId = `topic-${topic.id}-body`

  return (
    <div
      className={cn(
        'rounded-lg border',
        isSubtopic ? 'bg-background' : 'bg-card',
      )}
    >
      <div className="flex items-center gap-2 p-2">
        {controls}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={regionId}
          className="hover:bg-muted rounded p-1"
          aria-label={`${open ? 'Collapse' : 'Expand'} ${topic.title}`}
        >
          {open ? (
            <ChevronDown className="size-4" aria-hidden />
          ) : (
            <ChevronRight className="size-4" aria-hidden />
          )}
        </button>
        {renaming ? (
          <div className="flex-1">
            <InlineTitleForm
              label={`Rename ${topic.title}`}
              initial={topic.title}
              submitLabel="Save"
              onSubmit={(title) =>
                update.mutate(
                  { id: topic.id, title },
                  { onSuccess: () => setRenaming(false) },
                )
              }
              onCancel={() => setRenaming(false)}
            />
          </div>
        ) : (
          <>
            {isSubtopic ? (
              <h4 className="min-w-0 truncate text-sm font-medium">
                {topic.title}
              </h4>
            ) : (
              <h3 className="min-w-0 truncate font-semibold">{topic.title}</h3>
            )}
            <TopicStatusChip
              status={topic.status}
              topicTitle={topic.title}
              onChange={(status) => update.mutate({ id: topic.id, status })}
            />
            {topic.materials.length > 0 ? (
              <span className="text-muted-foreground hidden text-xs sm:inline">
                {doneMaterials}/{topic.materials.length} Materials
              </span>
            ) : null}
            <div className="ml-auto flex shrink-0 items-center">
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setRenaming(true)}
                aria-label={`Rename ${topic.title}`}
              >
                <Pencil className="size-3.5" aria-hidden />
              </Button>
              <ConfirmDelete
                title={`Delete “${topic.title}”?`}
                description={
                  isSubtopic
                    ? 'This permanently deletes the Subtopic, its Materials and its links to Applications.'
                    : 'This permanently deletes the Topic, its Subtopics, Materials and links to Applications.'
                }
                onConfirm={() => del.mutate({ id: topic.id })}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Delete ${topic.title}`}
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </ConfirmDelete>
            </div>
          </>
        )}
      </div>

      {open ? (
        <div id={regionId} className="space-y-3 px-3 pb-3 sm:pl-12">
          <NeededFor
            topicId={topic.id}
            topicTitle={topic.title}
            applications={topic.neededFor}
          />

          {topic.materials.length > 0 ? (
            <SortableList
              items={topic.materials}
              label={`Materials for ${topic.title}`}
              itemLabel={(m) => m.title}
              onReorder={(ids) =>
                reorderMaterials.mutate({ topicId: topic.id, ids })
              }
              renderItem={(m, c) => <MaterialItem material={m} controls={c} />}
            />
          ) : null}

          {subtopics.length > 0 ? (
            <SortableList
              items={subtopics}
              label={`Subtopics of ${topic.title}`}
              itemLabel={(s) => s.title}
              className="space-y-2"
              onReorder={(ids) =>
                reorderTopics.mutate({
                  roadmapId,
                  parentTopicId: topic.id,
                  ids,
                })
              }
              renderItem={(s, c) => (
                <TopicItem
                  topic={s}
                  roadmapId={roadmapId}
                  controls={c}
                  isSubtopic
                />
              )}
            />
          ) : null}

          {adding === 'material' ? (
            <AddMaterialForm
              topicId={topic.id}
              onDone={() => setAdding(null)}
            />
          ) : adding === 'subtopic' ? (
            <InlineTitleForm
              label={`New Subtopic of ${topic.title}`}
              submitLabel="Add Subtopic"
              onSubmit={(title) =>
                createTopic.mutate(
                  { roadmapId, parentTopicId: topic.id, title },
                  { onSuccess: () => setAdding(null) },
                )
              }
              onCancel={() => setAdding(null)}
            />
          ) : (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAdding('material')}
              >
                <Plus className="size-3.5" aria-hidden />
                Material
              </Button>
              {!isSubtopic ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAdding('subtopic')}
                >
                  <ListPlus className="size-3.5" aria-hidden />
                  Subtopic
                </Button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
