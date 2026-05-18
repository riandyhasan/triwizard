import { useMemo } from 'react'
import { scaleQuantize } from 'd3-scale'
import { timeDay, timeDays, timeWeek } from 'd3-time'

const CELL = 12
const GAP = 3
const LEVELS = ['#dcfce7', '#86efac', '#4ade80', '#22c55e', '#15803d']
const EMPTY = 'var(--muted)'
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function key(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
}

export function ActivityHeatmap({
  data,
}: {
  data: Array<{ date: string; count: number }>
}) {
  const { days, start, max, counts } = useMemo(() => {
    const counts = new Map(data.map((d) => [d.date, d.count]))
    const end = timeDay.floor(new Date())
    const startRaw = timeDay.offset(end, -364)
    const start = timeWeek.floor(startRaw)
    const days = timeDays(start, timeDay.offset(end, 1))
    const max = Math.max(1, ...data.map((d) => d.count))
    return { days, start, max, counts }
  }, [data])

  const color = scaleQuantize<string>().domain([1, max]).range(LEVELS)
  const weeks = timeWeek.count(start, days[days.length - 1]) + 1
  const width = weeks * (CELL + GAP) + 30
  const height = 7 * (CELL + GAP) + 20

  // Month label positions: first week index where the month changes.
  const monthLabels: Array<{ x: number; label: string }> = []
  let lastMonth = -1
  for (const d of days) {
    if (d.getDay() !== 0) continue
    if (d.getMonth() !== lastMonth) {
      lastMonth = d.getMonth()
      monthLabels.push({
        x: 30 + timeWeek.count(start, d) * (CELL + GAP),
        label: MONTHS[d.getMonth()],
      })
    }
  }

  const total = data.reduce((s, d) => s + d.count, 0)

  return (
    <div className="overflow-x-auto">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Activity heatmap: ${total} events over the last year`}
      >
        {monthLabels.map((m, i) => (
          <text
            key={i}
            x={m.x}
            y={10}
            className="fill-muted-foreground text-[9px]"
          >
            {m.label}
          </text>
        ))}
        {['Mon', 'Wed', 'Fri'].map((d, i) => (
          <text
            key={d}
            x={0}
            y={20 + (i * 2 + 1) * (CELL + GAP) + CELL}
            className="fill-muted-foreground text-[9px]"
          >
            {d}
          </text>
        ))}
        {days.map((d) => {
          const c = counts.get(key(d)) ?? 0
          const wx = timeWeek.count(start, d)
          return (
            <rect
              key={d.getTime()}
              x={30 + wx * (CELL + GAP)}
              y={18 + d.getDay() * (CELL + GAP)}
              width={CELL}
              height={CELL}
              rx={2}
              fill={c === 0 ? EMPTY : color(c)}
            >
              <title>{`${d.toLocaleDateString()}: ${c} event${
                c === 1 ? '' : 's'
              }`}</title>
            </rect>
          )
        })}
      </svg>
    </div>
  )
}
