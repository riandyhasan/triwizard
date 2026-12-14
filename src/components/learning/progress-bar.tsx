// Roadmap Progress bar (FR-LRN-6). percent === null renders "—".
export function RoadmapProgressBar({
  progress,
}: {
  progress: { done: number; counted: number; percent: number | null }
}) {
  const pct = progress.percent
  return (
    <div className="space-y-1">
      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct ?? undefined}
        aria-valuetext={pct === null ? 'No Topics counted' : `${pct}%`}
      >
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${pct ?? 0}%` }}
        />
      </div>
      <p className="text-muted-foreground text-xs">
        {pct === null
          ? '—'
          : `${progress.done} of ${progress.counted} Topics done · ${pct}%`}
      </p>
    </div>
  )
}
