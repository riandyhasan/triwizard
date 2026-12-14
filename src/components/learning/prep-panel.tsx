// Prep panel on Application detail (FR-LRN-9, 10): linked Topics grouped by
// Roadmap with status and "n/m Done", plus a "Link Topic" search picker.
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  applicationPrepQueryOptions,
  topicSearchQueryOptions,
  useLinkTopic,
  useUnlinkTopic,
} from '@/queries/learning'
import { StatusBadge } from './topic-status-chip'

export function PrepPanel({ applicationId }: { applicationId: string }) {
  const { data: groups, isLoading } = useQuery(
    applicationPrepQueryOptions(applicationId),
  )
  const unlink = useUnlinkTopic()
  const [picking, setPicking] = useState(false)

  if (isLoading)
    return <p className="text-muted-foreground text-sm">Loading…</p>
  const linkedIds = new Set(
    (groups ?? []).flatMap((g) => g.topics.map((t) => t.id)),
  )

  return (
    <div className="space-y-4">
      {(groups ?? []).length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No Topics linked yet. Link what you need to study for this
          Application.
        </p>
      ) : (
        groups!.map((g) => (
          <div key={g.roadmapId} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <Link
                to="/learn/$roadmapId"
                params={{ roadmapId: g.roadmapId }}
                className="text-sm font-semibold hover:underline"
              >
                {g.roadmapTitle}
              </Link>
              <span className="text-muted-foreground text-xs">
                {g.done}/{g.total} Done
              </span>
            </div>
            <ul className="space-y-1">
              {g.topics.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <StatusBadge status={t.status} />
                  <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-6"
                    aria-label={`Unlink ${t.title}`}
                    onClick={() =>
                      unlink.mutate({ topicId: t.id, applicationId })
                    }
                  >
                    <X className="size-3.5" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
      {picking ? (
        <TopicPicker
          applicationId={applicationId}
          exclude={linkedIds}
          onClose={() => setPicking(false)}
        />
      ) : (
        <Button variant="outline" size="sm" onClick={() => setPicking(true)}>
          <Plus className="size-3.5" aria-hidden />
          Link Topic
        </Button>
      )}
    </div>
  )
}

function TopicPicker({
  applicationId,
  exclude,
  onClose,
}: {
  applicationId: string
  exclude: Set<string>
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 250)
    return () => clearTimeout(t)
  }, [text])
  const { data, isFetching } = useQuery(topicSearchQueryOptions(query))
  const link = useLinkTopic()
  const results = (data ?? []).filter((t) => !exclude.has(t.id))

  return (
    <div className="space-y-2 rounded-md border p-2">
      <div className="flex gap-2">
        <Input
          autoFocus
          aria-label="Search your Topics"
          placeholder="Search your Topics…"
          value={text}
          maxLength={200}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          className="h-8"
        />
        <Button size="sm" variant="ghost" onClick={onClose}>
          Done
        </Button>
      </div>
      <ul className="max-h-60 space-y-0.5 overflow-y-auto" aria-live="polite">
        {results.length === 0 ? (
          <li className="text-muted-foreground p-1 text-xs">
            {isFetching ? 'Searching…' : 'No matching Topics.'}
          </li>
        ) : (
          results.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className="hover:bg-muted focus-visible:ring-ring flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-sm focus-visible:ring-2 focus-visible:outline-none"
                onClick={() => link.mutate({ topicId: t.id, applicationId })}
              >
                <StatusBadge status={t.status} />
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {t.roadmapTitle}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
