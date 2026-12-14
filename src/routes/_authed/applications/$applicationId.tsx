import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeft, ExternalLink, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { StageBadge } from '@/components/applications/stage-badge'
import { ApplicationDialog } from '@/components/applications/application-dialog'
import {
  ALLOWED_TRANSITIONS,
  JOB_TYPE_LABEL,
  STAGE_LABEL,
  type Stage,
} from '@/lib/pipeline'
import { applicationQueryOptions } from '@/queries/applications'
import { documentsQueryOptions } from '@/queries/documents'
import { DocumentUpload } from '@/components/documents/document-upload'
import { DocumentCard } from '@/components/documents/document-card'
import { PrepPanel } from '@/components/learning/prep-panel'
import {
  useToggleFavorite,
  useTransitionStage,
} from '@/queries/application-mutations'

export const Route = createFileRoute('/_authed/applications/$applicationId')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      applicationQueryOptions(params.applicationId),
    ),
  component: ApplicationDetailPage,
  pendingComponent: () => <Skeleton className="h-96 w-full" />,
})

function fmt(d: string | Date) {
  return new Date(d).toLocaleString()
}

function ApplicationDetailPage() {
  const { applicationId } = Route.useParams()
  const { data: app } = useSuspenseQuery(
    applicationQueryOptions(applicationId),
  )
  const fav = useToggleFavorite()
  const transition = useTransitionStage()
  const [note, setNote] = useState('')
  const [pendingStage, setPendingStage] = useState<Stage | ''>('')

  const nextStages = ALLOWED_TRANSITIONS[app.currentStage as Stage]
  const salary =
    app.salaryMin != null || app.salaryMax != null
      ? `${app.salaryMin?.toLocaleString() ?? '—'} – ${
          app.salaryMax?.toLocaleString() ?? '—'
        }`
      : '—'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/applications">
            <ArrowLeft className="size-4" />
            Applications
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: details */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                {app.company}
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label="Toggle favorite"
                  onClick={() =>
                    fav.mutate({
                      id: app.id,
                      isFavorite: !app.isFavorite,
                    })
                  }
                >
                  <Star
                    className={
                      app.isFavorite
                        ? 'size-4 fill-yellow-400 text-yellow-400'
                        : 'size-4'
                    }
                  />
                </Button>
              </CardTitle>
              <p className="text-muted-foreground">{app.role}</p>
            </div>
            <ApplicationDialog
              application={{
                ...app,
                appliedAt: app.appliedAt,
                jobType: app.jobType,
              }}
              trigger={<Button variant="outline">Edit</Button>}
            />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Stage">
              <StageBadge stage={app.currentStage as Stage} />
            </Row>
            <Row label="Job type">{JOB_TYPE_LABEL[app.jobType]}</Row>
            <Row label="Location">{app.location ?? '—'}</Row>
            <Row label="Salary">{salary}</Row>
            <Row label="Applied">
              {new Date(app.appliedAt).toLocaleDateString()}
            </Row>
            <Row label="URL">
              {app.url ? (
                <a
                  href={app.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline"
                >
                  Link <ExternalLink className="size-3" />
                </a>
              ) : (
                '—'
              )}
            </Row>
            <Row label="Tags">
              {app.tags.length ? (
                <div className="flex flex-wrap gap-1">
                  {app.tags.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                </div>
              ) : (
                '—'
              )}
            </Row>
            {app.notes ? (
              <div>
                <p className="text-muted-foreground mb-1">Notes</p>
                <p className="whitespace-pre-wrap">{app.notes}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Right: stage control + timeline */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Advance stage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {nextStages.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  This application is in a terminal stage.
                </p>
              ) : (
                <>
                  <Select
                    value={pendingStage}
                    onValueChange={(v) => setPendingStage(v as Stage)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select next stage…" />
                    </SelectTrigger>
                    <SelectContent>
                      {nextStages.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STAGE_LABEL[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Textarea
                    rows={2}
                    placeholder="Optional note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <Button
                    disabled={!pendingStage || transition.isPending}
                    onClick={() => {
                      if (!pendingStage) return
                      transition.mutate({
                        applicationId: app.id,
                        toStage: pendingStage,
                        notes: note || undefined,
                      })
                      setNote('')
                      setPendingStage('')
                    }}
                  >
                    Move stage
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {app.transitions.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No stage changes yet.
                </p>
              ) : (
                <ol className="space-y-4">
                  {app.transitions.map((t) => (
                    <li key={t.id} className="flex gap-3">
                      <div className="bg-primary mt-1.5 size-2 shrink-0 rounded-full" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          {t.fromStage
                            ? STAGE_LABEL[t.fromStage as Stage]
                            : 'Custom'}{' '}
                          →{' '}
                          {t.toStage
                            ? STAGE_LABEL[t.toStage as Stage]
                            : 'Custom'}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {fmt(t.transitionedAt)}
                        </p>
                        {t.notes ? (
                          <p className="text-sm">{t.notes}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <DocumentUpload applicationId={app.id} />
              <ApplicationDocuments applicationId={app.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Prep</CardTitle>
            </CardHeader>
            <CardContent>
              <PrepPanel applicationId={app.id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  )
}

function ApplicationDocuments({ applicationId }: { applicationId: string }) {
  const { data } = useQuery(
    documentsQueryOptions({ scope: 'application', applicationId }),
  )
  const docs = data?.documents ?? []
  if (docs.length === 0)
    return (
      <p className="text-muted-foreground text-sm">
        No documents attached yet.
      </p>
    )
  return (
    <div className="space-y-2">
      {docs.map((d) => (
        <DocumentCard key={d.id} doc={d} />
      ))}
    </div>
  )
}