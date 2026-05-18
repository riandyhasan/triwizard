function mb(bytes: number) {
  return (bytes / (1024 * 1024)).toFixed(1)
}

export function StorageMeter({
  used,
  quota,
}: {
  used: number
  quota: number
}) {
  const pct = Math.min(100, Math.round((used / quota) * 100))
  const warn = pct >= 90
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">Storage</span>
        <span className={warn ? 'text-red-600 dark:text-red-400' : ''}>
          {mb(used)} / {mb(quota)} MB
        </span>
      </div>
      <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
        <div
          className={
            'h-full rounded-full ' +
            (warn ? 'bg-red-500' : 'bg-primary')
          }
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
