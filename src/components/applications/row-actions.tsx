import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Eye,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ApplicationDialog } from './application-dialog'
import {
  ALLOWED_TRANSITIONS,
  STAGE_LABEL,
  type Stage,
} from '@/lib/pipeline'
import {
  useDeleteApplication,
  useRestoreApplication,
  useToggleFavorite,
  useTransitionStage,
} from '@/queries/application-mutations'

type Row = {
  id: string
  currentStage: Stage
  isFavorite: boolean
  company: string
  role: string
  url: string | null
  jobType: 'full_time' | 'part_time' | 'contract' | 'internship'
  location: string | null
  salaryMin: number | null
  salaryMax: number | null
  tags: Array<string>
  notes: string | null
  appliedAt: string | Date
}

export function RowActions({
  row,
  trashed,
}: {
  row: Row
  trashed?: boolean
}) {
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const del = useDeleteApplication()
  const restore = useRestoreApplication()
  const fav = useToggleFavorite()
  const transition = useTransitionStage()

  const nextStages = ALLOWED_TRANSITIONS[row.currentStage]

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Row actions"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {trashed ? (
            <DropdownMenuItem onClick={() => restore.mutate(row.id)}>
              <RotateCcw className="size-4" />
              Restore
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem
                onClick={() =>
                  navigate({
                    to: '/applications/$applicationId',
                    params: { applicationId: row.id },
                  })
                }
              >
                <Eye className="size-4" />
                Open
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Pencil className="size-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  fav.mutate({ id: row.id, isFavorite: !row.isFavorite })
                }
              >
                <Star className="size-4" />
                {row.isFavorite ? 'Unfavorite' : 'Favorite'}
              </DropdownMenuItem>
              {nextStages.length > 0 ? (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    Move to stage
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuLabel>Next stage</DropdownMenuLabel>
                    {nextStages.map((s) => (
                      <DropdownMenuItem
                        key={s}
                        onClick={() =>
                          transition.mutate({
                            applicationId: row.id,
                            toStage: s,
                          })
                        }
                      >
                        {STAGE_LABEL[s]}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {editOpen ? (
        <ApplicationDialog
          application={row}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      ) : null}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this application?</AlertDialogTitle>
            <AlertDialogDescription>
              {row.company} — {row.role}. It moves to trash and is
              recoverable for 30 days.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                del.mutate(row.id)
                setConfirmDelete(false)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
