import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { StageBadge } from './stage-badge'
import { RowActions } from './row-actions'
import {
  JOB_TYPE_LABEL,
  STAGE_LABEL,
  STAGES,
  type Stage,
} from '@/lib/pipeline'
import type {
  AppsListSearch,
  ResolvedAppsList,
} from '@/lib/search-schemas'
import {
  useBulkUpdateStage,
  useDeleteApplication,
} from '@/queries/application-mutations'

type AppRow = {
  id: string
  company: string
  role: string
  url: string | null
  jobType: 'full_time' | 'part_time' | 'contract' | 'internship'
  location: string | null
  salaryMin: number | null
  salaryMax: number | null
  currentStage: Stage
  isFavorite: boolean
  tags: Array<string>
  notes: string | null
  appliedAt: string | Date
}

type SortKey = ResolvedAppsList['sortBy']

export function ApplicationsTable({
  items,
  total,
  pageCount,
  search,
  onSearchChange,
}: {
  items: Array<AppRow>
  total: number
  pageCount: number
  search: ResolvedAppsList
  onSearchChange: (patch: Partial<AppsListSearch>) => void
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const trashed = search.view === 'trash'
  const bulkStage = useBulkUpdateStage()
  const del = useDeleteApplication()

  const selectedIds = useMemo(
    () => Object.keys(selected).filter((k) => selected[k]),
    [selected],
  )

  function sortHeader(label: string, key: SortKey) {
    const active = search.sortBy === key
    const Icon = !active
      ? ChevronsUpDown
      : search.sortDir === 'asc'
        ? ArrowUp
        : ArrowDown
    return (
      <button
        className="hover:text-foreground inline-flex items-center gap-1"
        onClick={() =>
          onSearchChange({
            sortBy: key,
            sortDir:
              active && search.sortDir === 'asc' ? 'desc' : 'asc',
            page: 1,
          })
        }
      >
        {label}
        <Icon className="size-3.5" />
      </button>
    )
  }

  const columns = useMemo<Array<ColumnDef<AppRow>>>(
    () => [
      {
        id: 'select',
        header: () => null,
        cell: ({ row }) => (
          <Checkbox
            checked={!!selected[row.original.id]}
            onCheckedChange={(v) =>
              setSelected((s) => ({ ...s, [row.original.id]: !!v }))
            }
            aria-label="Select row"
          />
        ),
      },
      {
        id: 'company',
        header: () => sortHeader('Company', 'company'),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            {row.original.isFavorite ? (
              <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
            ) : null}
            <Link
              to="/applications/$applicationId"
              params={{ applicationId: row.original.id }}
              className="font-medium hover:underline"
            >
              {row.original.company}
            </Link>
          </div>
        ),
      },
      {
        id: 'role',
        header: () => sortHeader('Role', 'role'),
        cell: ({ row }) => row.original.role,
      },
      {
        id: 'stage',
        header: () => sortHeader('Stage', 'currentStage'),
        cell: ({ row }) => <StageBadge stage={row.original.currentStage} />,
      },
      {
        id: 'jobType',
        header: 'Type',
        cell: ({ row }) => JOB_TYPE_LABEL[row.original.jobType],
      },
      {
        id: 'appliedAt',
        header: () => sortHeader('Applied', 'appliedAt'),
        cell: ({ row }) =>
          new Date(row.original.appliedAt).toLocaleDateString(),
      },
      {
        id: 'actions',
        header: () => null,
        cell: ({ row }) => (
          <RowActions row={row.original} trashed={trashed} />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, trashed, search.sortBy, search.sortDir],
  )

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    pageCount,
  })

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 ? (
        <div className="bg-muted flex items-center gap-3 rounded-md border p-2">
          <span className="text-sm font-medium">
            {selectedIds.length} selected
          </span>
          {!trashed ? (
            <Select
              onValueChange={(v) => {
                bulkStage.mutate({
                  ids: selectedIds,
                  toStage: v as Stage,
                })
                setSelected({})
              }}
            >
              <SelectTrigger size="sm" className="w-44">
                <SelectValue placeholder="Move to stage…" />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STAGE_LABEL[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              selectedIds.forEach((id) => del.mutate(id))
              setSelected({})
            }}
          >
            Delete
          </Button>
        </div>
      ) : null}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder
                      ? null
                      : flexRender(
                          h.column.columnDef.header,
                          h.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-muted-foreground h-24 text-center"
                >
                  No applications.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {total} application{total === 1 ? '' : 's'}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={search.page <= 1}
            onClick={() => onSearchChange({ page: search.page - 1 })}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {search.page} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={search.page >= pageCount}
            onClick={() => onSearchChange({ page: search.page + 1 })}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
