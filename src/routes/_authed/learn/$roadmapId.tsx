// /learn/$roadmapId (FR-LRN-2…6, 9, 11, 14): one Roadmap's Topic tree.
import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeft, ListTree, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/feedback/empty-state'
import { ConfirmDelete } from '@/components/learning/confirm-delete'
import { InlineTitleForm } from '@/components/learning/inline-title-form'
import { RoadmapProgressBar } from '@/components/learning/progress-bar'
import { SortableList } from '@/components/learning/sortable-list'
import { TopicItem } from '@/components/learning/topic-item'
import {
  roadmapQueryOptions,
  useCreateTopic,
  useDeleteRoadmap,
  useReorderTopics,
  useUpdateRoadmap,
} from '@/queries/learning'

export const Route = createFileRoute('/_authed/learn/$roadmapId')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(roadmapQueryOptions(params.roadmapId)),
  component: RoadmapPage,
  pendingComponent: () => <Skeleton className="h-96 w-full" />,
  errorComponent: () => (
    <EmptyState
      icon={ListTree}
      title="Roadmap not found"
      action={
        <Button asChild variant="outline">
          <Link to="/learn">Back to Learn</Link>
        </Button>
      }
    />
  ),
})

function RoadmapPage() {
  const { roadmapId } = Route.useParams()
  const { data: rm } = useSuspenseQuery(roadmapQueryOptions(roadmapId))
  const navigate = useNavigate()
  const update = useUpdateRoadmap()
  const del = useDeleteRoadmap()
  const createTopic = useCreateTopic()
  const reorder = useReorderTopics()
  const [renaming, setRenaming] = useState(false)
  const [adding, setAdding] = useState(false)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/learn">
          <ArrowLeft className="size-4" aria-hidden />
          Learn
        </Link>
      </Button>

      <header className="space-y-3">
        {renaming ? (
          <div className="max-w-lg">
            <InlineTitleForm
              label="Roadmap title"
              initial={rm.title}
              submitLabel="Save"
              onSubmit={(title) =>
                update.mutate(
                  { id: rm.id, title },
                  { onSuccess: () => setRenaming(false) },
                )
              }
              onCancel={() => setRenaming(false)}
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{rm.title}</h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setRenaming(true)}
              aria-label="Rename Roadmap"
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
            <ConfirmDelete
              title={`Delete “${rm.title}”?`}
              description="This permanently deletes the Roadmap with all its Topics, Materials and links to Applications."
              onConfirm={() =>
                del.mutate(
                  { id: rm.id },
                  { onSuccess: () => navigate({ to: '/learn' }) },
                )
              }
            >
              <Button variant="ghost" size="icon" aria-label="Delete Roadmap">
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </ConfirmDelete>
          </div>
        )}
        {rm.description ? (
          <p className="text-muted-foreground max-w-2xl text-sm">
            {rm.description}
          </p>
        ) : null}
        <div className="max-w-md">
          <RoadmapProgressBar progress={rm.progress} />
        </div>
      </header>

      {rm.topics.length === 0 ? (
        <EmptyState
          icon={ListTree}
          title="No Topics yet"
          description="Add the first thing you want to learn."
        />
      ) : (
        <SortableList
          items={rm.topics}
          label={`Topics of ${rm.title}`}
          itemLabel={(t) => t.title}
          className="space-y-3"
          onReorder={(ids) =>
            reorder.mutate({ roadmapId: rm.id, parentTopicId: null, ids })
          }
          renderItem={(t, controls) => (
            <TopicItem topic={t} roadmapId={rm.id} controls={controls} />
          )}
        />
      )}

      {adding ? (
        <div className="max-w-lg">
          <InlineTitleForm
            label="New Topic title"
            submitLabel="Add Topic"
            onSubmit={(title) =>
              createTopic.mutate(
                { roadmapId: rm.id, title },
                { onSuccess: () => setAdding(false) },
              )
            }
            onCancel={() => setAdding(false)}
          />
        </div>
      ) : (
        <Button variant="outline" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          Topic
        </Button>
      )}
    </div>
  )
}
