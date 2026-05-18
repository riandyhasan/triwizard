import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  sankey as d3Sankey,
  sankeyJustify,
  sankeyLinkHorizontal,
} from 'd3-sankey'
import {
  STAGE_COLOR,
  STAGE_LABEL,
  isTerminal,
  type Stage,
} from '@/lib/pipeline'

export type SankeyData = {
  nodes: Array<{ stage: Stage }>
  links: Array<{
    source: number
    target: number
    value: number
    toStage: Stage
  }>
  total: number
}

type LayoutNode = {
  stage: Stage
  x0: number
  x1: number
  y0: number
  y1: number
  value: number
  index: number
}
type LayoutLink = {
  width: number
  value: number
  toStage: Stage
  source: LayoutNode
  target: LayoutNode
  y0: number
  y1: number
}

const HEIGHT = 460

export function SankeyChart({
  data,
  svgRef,
  onNodeClick,
}: {
  data: SankeyData
  svgRef: RefObject<SVGSVGElement | null>
  onNodeClick?: (stage: Stage) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [tip, setTip] = useState<{
    x: number
    y: number
    text: string
  } | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  if (data.links.length === 0) {
    return (
      <div
        ref={containerRef}
        className="text-muted-foreground flex h-[460px] items-center justify-center text-sm"
      >
        No stage transitions in this range yet. Move an application through a
        stage to see the funnel.
      </div>
    )
  }

  let layout: { nodes: Array<LayoutNode>; links: Array<LayoutLink> } | null =
    null
  if (width > 0) {
    const gen = d3Sankey<
      { stage: Stage },
      { source: number; target: number; value: number; toStage: Stage }
    >()
      .nodeWidth(16)
      .nodePadding(24)
      .nodeAlign(sankeyJustify)
      .extent([
        [8, 16],
        [Math.max(width - 190, 60), HEIGHT - 16],
      ])
    const result = gen({
      nodes: data.nodes.map((n) => ({ ...n })),
      links: data.links.map((l) => ({ ...l })),
    })
    layout = result as unknown as {
      nodes: Array<LayoutNode>
      links: Array<LayoutLink>
    }
  }

  const linkPath = sankeyLinkHorizontal()
  const pct = (v: number) =>
    data.total > 0 ? ((v / data.total) * 100).toFixed(1) : '0.0'

  return (
    <div ref={containerRef} className="relative w-full">
      <svg
        ref={svgRef}
        width="100%"
        height={HEIGHT}
        viewBox={`0 0 ${Math.max(width, 1)} ${HEIGHT}`}
        role="img"
        aria-label="Application pipeline Sankey diagram"
      >
        {layout
          ? layout.links.map((lk, i) => {
              const terminal = isTerminal(lk.toStage)
              const color = terminal
                ? STAGE_COLOR[lk.toStage]
                : STAGE_COLOR[lk.source.stage]
              return (
                <path
                  key={`l-${i}`}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  d={linkPath(lk as any) ?? undefined}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.4}
                  strokeWidth={Math.max(1, lk.width)}
                  onMouseEnter={(e) =>
                    setTip({
                      x: e.nativeEvent.offsetX,
                      y: e.nativeEvent.offsetY,
                      text: `${STAGE_LABEL[lk.source.stage]} → ${
                        STAGE_LABEL[lk.target.stage]
                      }: ${lk.value} (${pct(lk.value)}% of total)`,
                    })
                  }
                  onMouseLeave={() => setTip(null)}
                />
              )
            })
          : null}

        {layout
          ? layout.nodes.map((n) => {
              const label = `${n.value} ${STAGE_LABEL[n.stage]}`
              return (
                <g
                  key={n.stage}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${label}. ${pct(
                    n.value,
                  )} percent of total. Open list.`}
                  onClick={() => onNodeClick?.(n.stage)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onNodeClick?.(n.stage)
                    }
                  }}
                  onMouseEnter={(e) =>
                    setTip({
                      x: e.nativeEvent.offsetX,
                      y: e.nativeEvent.offsetY,
                      text: `${label} — ${pct(n.value)}% of total`,
                    })
                  }
                  onMouseLeave={() => setTip(null)}
                >
                  <rect
                    x={n.x0}
                    y={n.y0}
                    width={n.x1 - n.x0}
                    height={Math.max(1, n.y1 - n.y0)}
                    fill={STAGE_COLOR[n.stage]}
                    rx={2}
                  />
                  <text
                    x={n.x1 + 6}
                    y={(n.y0 + n.y1) / 2}
                    dy="0.35em"
                    className="fill-foreground text-xs font-medium"
                  >
                    {label}
                  </text>
                </g>
              )
            })
          : null}
      </svg>

      {tip ? (
        <div
          className="bg-popover text-popover-foreground pointer-events-none absolute z-10 rounded-md border px-2 py-1 text-xs shadow-md"
          style={{ left: tip.x + 12, top: tip.y + 12 }}
        >
          {tip.text}
        </div>
      ) : null}

      {/* Screen-reader / WCAG data table mirror */}
      <table className="sr-only">
        <caption>Pipeline flows</caption>
        <thead>
          <tr>
            <th>From</th>
            <th>To</th>
            <th>Count</th>
          </tr>
        </thead>
        <tbody>
          {data.links.map((l, i) => (
            <tr key={i}>
              <td>{STAGE_LABEL[data.nodes[l.source].stage]}</td>
              <td>{STAGE_LABEL[data.nodes[l.target].stage]}</td>
              <td>{l.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
