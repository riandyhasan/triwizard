import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ApplicationsTable } from '@/components/applications/applications-table'
import { ApplicationDialog } from '@/components/applications/application-dialog'
import {
  appsListSearch,
  resolveAppsList,
  type AppsListSearch,
} from '@/lib/search-schemas'
import {
  JOB_TYPES,
  JOB_TYPE_LABEL,
  STAGES,
  STAGE_LABEL,
} from '@/lib/pipeline'
import { applicationsQueryOptions } from '@/queries/applications'

export const Route = createFileRoute('/_authed/applications/')({
  validateSearch: zodValidator(appsListSearch),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      applicationsQueryOptions(resolveAppsList(deps)),
    ),
  component: ApplicationsPage,
  pendingComponent: () => (
    <div className="space-y-4">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  ),
})

const ALL = '__all__'

function ApplicationsPage() {
  const rawSearch = Route.useSearch()
  const search = resolveAppsList(rawSearch)
  const navigate = useNavigate({ from: Route.fullPath })
  const { data } = useSuspenseQuery(applicationsQueryOptions(search))

  const setSearch = (patch: Partial<AppsListSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }) })

  const [searchText, setSearchText] = useState(search.search ?? '')
  useEffect(() => {
    const t = setTimeout(() => {
      if ((search.search ?? '') !== searchText) {
        setSearch({ search: searchText || undefined, page: 1 })
      }
    }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Applications</h1>
        <ApplicationDialog
          trigger={
            <Button>
              <Plus className="size-4" />
              New application
            </Button>
          }
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search company or role…"
          className="max-w-xs"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Select
          value={search.stage ?? ALL}
          onValueChange={(v) =>
            setSearch({
              stage: v === ALL ? undefined : (v as AppsListSearch['stage']),
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All stages</SelectItem>
            {STAGES.map((s) => (
              <SelectItem key={s} value={s}>
                {STAGE_LABEL[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.jobType ?? ALL}
          onValueChange={(v) =>
            setSearch({
              jobType:
                v === ALL ? undefined : (v as AppsListSearch['jobType']),
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            {JOB_TYPES.map((jt) => (
              <SelectItem key={jt} value={jt}>
                {JOB_TYPE_LABEL[jt]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.view}
          onValueChange={(v) =>
            setSearch({ view: v as AppsListSearch['view'], page: 1 })
          }
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trash">Trash</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ApplicationsTable
        items={data.items}
        total={data.total}
        pageCount={data.pageCount}
        search={search}
        onSearchChange={setSearch}
      />
    </div>
  )
}
