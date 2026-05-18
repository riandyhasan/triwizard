import type { ReactNode } from 'react'
import { Download } from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { downloadCsv } from '@/lib/csv'

export function ChartTile({
  title,
  csvName,
  csvRows,
  children,
}: {
  title: string
  csvName: string
  csvRows: Array<Record<string, unknown>>
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Export ${title} as CSV`}
          onClick={() => downloadCsv(csvName, csvRows)}
        >
          <Download className="size-4" />
          CSV
        </Button>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
