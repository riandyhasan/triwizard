import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { KanbanBoard } from '@/components/kanban/kanban-board'
import { QuickAddFab } from '@/components/kanban/quick-add-fab'
import { boardSearch } from '@/lib/search-schemas'
import type { Stage } from '@/lib/pipeline'
import {
  boardQueryOptions,
  type BoardFilter,
} from '@/queries/applications'

export const Route = createFileRoute('/_authed/board')({
  validateSearch: zodValidator(boardSearch),
  loaderDeps: ({ search }) => ({ q: search.q, tag: search.tag }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      boardQueryOptions({
        search: deps.q ?? null,
        tag: deps.tag ?? null,
      }),
    ),
  component: BoardPage,
  pendingComponent: () => (
    <div className="flex gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-[60vh] w-72" />
      ))}
    </div>
  ),
})

function BoardPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const filter: BoardFilter = useMemo(
    () => ({ search: search.q ?? null, tag: search.tag ?? null }),
    [search.q, search.tag],
  )
  const { data: cards } = useSuspenseQuery(boardQueryOptions(filter))

  const [q, setQ] = useState(search.q ?? '')
  useEffect(() => {
    const t = setTimeout(() => {
      if ((search.q ?? '') !== q) {
        navigate({ search: (p) => ({ ...p, q: q || undefined }) })
      }
    }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const collapsed = search.collapsed ?? []

  function toggleCollapse(stage: Stage) {
    const next = collapsed.includes(stage)
      ? collapsed.filter((s) => s !== stage)
      : [...collapsed, stage]
    navigate({ search: (p) => ({ ...p, collapsed: next }) })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Board</h1>
        <Input
          placeholder="Search company or role…"
          className="max-w-xs"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <KanbanBoard
        cards={cards}
        filter={filter}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />
      <QuickAddFab />
    </div>
  )
}
