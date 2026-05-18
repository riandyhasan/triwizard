import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  JOB_TYPE_LABEL,
  STAGE_COLOR,
  STAGE_LABEL,
  type JobType,
  type Stage,
} from '@/lib/pipeline'

const H = 256
const AXIS = { fontSize: 11 }

export function ConversionFunnel({
  data,
}: {
  data: Array<{ stage: Stage; count: number }>
}) {
  const rows = data.map((d) => ({
    label: STAGE_LABEL[d.stage],
    count: d.count,
    color: STAGE_COLOR[d.stage],
  }))
  return (
    <ResponsiveContainer width="100%" height={H}>
      <BarChart data={rows} layout="vertical" margin={{ left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={AXIS} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={110}
          tick={AXIS}
        />
        <Tooltip />
        <Bar dataKey="count" radius={3}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function AppsOverTime({
  data,
}: {
  data: Array<{ bucket: string; count: number }>
}) {
  return (
    <ResponsiveContainer width="100%" height={H}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="bucket" tick={AXIS} />
        <YAxis tick={AXIS} allowDecimals={false} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="count"
          stroke="var(--color-chart-1)"
          fill="var(--color-chart-1)"
          fillOpacity={0.25}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function AvgTimePerStage({
  data,
}: {
  data: Array<{ stage: Stage; avgDays: number }>
}) {
  const rows = data.map((d) => ({
    label: STAGE_LABEL[d.stage],
    avgDays: d.avgDays,
    color: STAGE_COLOR[d.stage],
  }))
  return (
    <ResponsiveContainer width="100%" height={H}>
      <BarChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={AXIS} interval={0} angle={-20} dy={10} />
        <YAxis tick={AXIS} unit="d" />
        <Tooltip />
        <Bar dataKey="avgDays" radius={3}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TopCompanies({
  data,
}: {
  data: Array<{ company: string; count: number }>
}) {
  return (
    <ResponsiveContainer width="100%" height={H}>
      <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={AXIS} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="company"
          width={120}
          tick={AXIS}
        />
        <Tooltip />
        <Bar dataKey="count" fill="var(--color-chart-2)" radius={3} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ResponseRateByType({
  data,
}: {
  data: Array<{ jobType: string; total: number; responded: number }>
}) {
  const rows = data.map((d) => ({
    label: JOB_TYPE_LABEL[d.jobType as JobType] ?? d.jobType,
    rate:
      d.total > 0 ? Math.round((d.responded / d.total) * 1000) / 10 : 0,
  }))
  return (
    <ResponsiveContainer width="100%" height={H}>
      <BarChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={AXIS} />
        <YAxis tick={AXIS} unit="%" domain={[0, 100]} />
        <Tooltip />
        <Bar dataKey="rate" fill="var(--color-chart-3)" radius={3} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function OfferRateTrend({
  data,
}: {
  data: Array<{ bucket: string; total: number; offers: number }>
}) {
  const rows = data.map((d) => ({
    bucket: d.bucket,
    rate:
      d.total > 0 ? Math.round((d.offers / d.total) * 1000) / 10 : 0,
  }))
  return (
    <ResponsiveContainer width="100%" height={H}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="bucket" tick={AXIS} />
        <YAxis tick={AXIS} unit="%" />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="rate"
          stroke="var(--color-chart-4)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
