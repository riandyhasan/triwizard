import { useEffect, useState, type ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

// Recharts/ResponsiveContainer needs the DOM; render a placeholder until
// mounted so SSR stays clean and there are no 0-width warnings.
export function ClientOnly({
  children,
  height = 256,
}: {
  children: ReactNode
  height?: number
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton style={{ height }} className="w-full" />
  return <>{children}</>
}
