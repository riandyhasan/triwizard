// /learn (FR-LRN-14): the User's Roadmaps and the Roadmap Template gallery.
import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { GraduationCap, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/feedback/empty-state'
import { InlineTitleForm } from '@/components/learning/inline-title-form'
import { RoadmapProgressBar } from '@/components/learning/progress-bar'
import { SortableList } from '@/components/learning/sortable-list'
import {
  roadmapTemplatesQueryOptions,
  roadmapsQueryOptions,
  useCreateRoadmap,
  useReorderRoadmaps,
  useStartRoadmapTemplate,
} from '@/queries/learning'

export const Route = createFileRoute('/_authed/learn/')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(roadmapsQueryOptions()),
      context.queryClient.ensureQueryData(roadmapTemplatesQueryOptions()),
    ]),
  component: LearnPage,
  pendingComponent: () => <Skeleton className="h-96 w-full" />,
})

function LearnPage() {
  const { data: roadmaps } = useSuspenseQuery(roadmapsQueryOptions())
  const { data: templates } = useSuspenseQuery(roadmapTemplatesQueryOptions())
  const navigate = useNavigate()
  const create = useCreateRoadmap()
  const reorder = useReorderRoadmaps()
  const start = useStartRoadmapTemplate()
  const [creating, setCreating] = useState(false)

  const openRoadmap = (roadmapId: string) =>
    navigate({ to: '/learn/$roadmapId', params: { roadmapId } })

  return (
    <div className="space-y-10">
      <section className="space-y-4" aria-labelledby="your-roadmaps">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="your-roadmaps" className="text-2xl font-bold">
            Your Roadmaps
          </h1>
          {!creating ? (
            <Button onClick={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden />
              New Roadmap
            </Button>
          ) : null}
        </div>
        {creating ? (
          <div className="max-w-lg">
            <InlineTitleForm
              label="New Roadmap title"
              submitLabel="Create"
              onSubmit={(title) =>
                create.mutate(
                  { title },
                  {
                    onSuccess: (r) => {
                      setCreating(false)
                      openRoadmap(r.id)
                    },
                  },
                )
              }
              onCancel={() => setCreating(false)}
            />
          </div>
        ) : null}
        {roadmaps.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No Roadmaps yet"
            description="Start one of the Templates below, or create your own Roadmap from scratch."
          />
        ) : (
          <SortableList
            items={roadmaps}
            label="Your Roadmaps"
            itemLabel={(r) => r.title}
            className="grid gap-3"
            onReorder={(ids) => reorder.mutate({ ids })}
            renderItem={(r, controls) => (
              <Card className="py-4">
                <CardContent className="flex items-center gap-3">
                  {controls}
                  <div className="min-w-0 flex-1 space-y-2">
                    <Link
                      to="/learn/$roadmapId"
                      params={{ roadmapId: r.id }}
                      className="block truncate font-semibold hover:underline"
                    >
                      {r.title}
                    </Link>
                    <RoadmapProgressBar progress={r.progress} />
                  </div>
                </CardContent>
              </Card>
            )}
          />
        )}
      </section>

      <section className="space-y-4" aria-labelledby="templates">
        <div>
          <h2 id="templates" className="text-xl font-bold">
            Templates
          </h2>
          <p className="text-muted-foreground text-sm">
            Starting a Template gives you your own copy to edit freely.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardHeader>
                <CardTitle>{t.title}</CardTitle>
                <CardDescription>{t.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto space-y-3">
                <p className="text-muted-foreground text-xs">
                  {t.topicCount} Topics
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    disabled={start.isPending}
                    onClick={() =>
                      start.mutate(
                        { templateId: t.id },
                        { onSuccess: (r) => openRoadmap(r.id) },
                      )
                    }
                    aria-label={`Start ${t.title}${t.copies.length ? ' again' : ''}`}
                  >
                    {t.copies.length ? 'Start again' : 'Start'}
                  </Button>
                  {t.copies.map((c) => (
                    <Button key={c.id} size="sm" variant="outline" asChild>
                      <Link to="/learn/$roadmapId" params={{ roadmapId: c.id }}>
                        Started → open {t.copies.length > 1 ? c.title : ''}
                      </Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
