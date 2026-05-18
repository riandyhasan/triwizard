import { useState } from 'react'

function domainFrom(url: string | null): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

export function CompanyLogo({
  company,
  url,
}: {
  company: string
  url: string | null
}) {
  const domain = domainFrom(url)
  const [failed, setFailed] = useState(false)
  const initials = company.slice(0, 2).toUpperCase()

  if (domain && !failed) {
    return (
      <img
        src={`https://logo.clearbit.com/${domain}`}
        alt=""
        width={28}
        height={28}
        className="size-7 shrink-0 rounded bg-white object-contain"
        onError={() => setFailed(true)}
      />
    )
  }
  return (
    <div className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded text-xs font-semibold">
      {initials}
    </div>
  )
}
