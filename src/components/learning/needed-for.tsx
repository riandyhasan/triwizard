// "Needed for" (FR-LRN-9, 11): linked Application chips plus a picker to link
// this Topic to another Application. Trashed Applications are never listed.
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  applicationOptionsQueryOptions,
  useLinkTopic,
  useUnlinkTopic,
} from '@/queries/learning'

export function NeededFor({
  topicId,
  topicTitle,
  applications,
}: {
  topicId: string
  topicTitle: string
  applications: Array<{ id: string; company: string; role: string }>
}) {
  const [picking, setPicking] = useState(false)
  const link = useLinkTopic()
  const unlink = useUnlinkTopic()
  const options = useQuery({
    ...applicationOptionsQueryOptions(),
    enabled: picking,
  })
  const linked = new Set(applications.map((a) => a.id))
  const available = (options.data ?? []).filter((a) => !linked.has(a.id))

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">Needed for:</span>
      {applications.length === 0 && !picking ? (
        <span className="text-muted-foreground">—</span>
      ) : null}
      {applications.map((a) => (
        <span
          key={a.id}
          className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2"
        >
          <Briefcase className="size-3" aria-hidden />
          <Link
            to="/applications/$applicationId"
            params={{ applicationId: a.id }}
            className="hover:underline"
          >
            {a.company} · {a.role}
          </Link>
          <button
            type="button"
            className="hover:bg-muted rounded-full p-0.5"
            aria-label={`Unlink ${topicTitle} from ${a.company} ${a.role}`}
            onClick={() => unlink.mutate({ topicId, applicationId: a.id })}
          >
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ))}
      {picking ? (
        <Select
          onValueChange={(applicationId) => {
            link.mutate({ topicId, applicationId })
            setPicking(false)
          }}
        >
          <SelectTrigger
            className="h-7 w-56 text-xs"
            aria-label={`Application to link ${topicTitle} to`}
          >
            <SelectValue
              placeholder={
                options.isLoading ? 'Loading…' : 'Choose an Application'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {available.length === 0 ? (
              <div className="text-muted-foreground p-2 text-xs">
                No other Applications to link.
              </div>
            ) : (
              available.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.company} · {a.role}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => setPicking(true)}
          aria-label={`Add ${topicTitle} to an Application`}
        >
          <Plus className="size-3" aria-hidden />
          Add to Application
        </Button>
      )}
    </div>
  )
}
