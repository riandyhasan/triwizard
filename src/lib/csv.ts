// Minimal CSV export. Quotes fields containing comma/quote/newline.
function cell(v: unknown): string {
  const s = v == null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function downloadCsv(
  filename: string,
  rows: Array<Record<string, unknown>>,
) {
  if (rows.length === 0) {
    rows = [{ note: 'no data' }]
  }
  const headers = Object.keys(rows[0])
  const body = rows
    .map((r) => headers.map((h) => cell(r[h])).join(','))
    .join('\n')
  const csv = `${headers.join(',')}\n${body}`
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
