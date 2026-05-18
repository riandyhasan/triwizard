import { Download } from 'lucide-react'
import type { RefObject } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Produce a standalone SVG string: explicit size, white background, and
// text recolored to a fixed dark (the on-screen text uses a CSS var that
// won't resolve once detached from the document).
function serialize(svg: SVGSVGElement): { xml: string; w: number; h: number } {
  const rect = svg.getBoundingClientRect()
  const w = Math.ceil(rect.width)
  const h = Math.ceil(rect.height)
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(w))
  clone.setAttribute('height', String(h))
  clone.setAttribute('viewBox', `0 0 ${w} ${h}`)
  clone.querySelectorAll('text').forEach((t) => {
    t.setAttribute('fill', '#0a0a0a')
    t.removeAttribute('class')
  })
  const bg = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'rect',
  )
  bg.setAttribute('width', String(w))
  bg.setAttribute('height', String(h))
  bg.setAttribute('fill', '#ffffff')
  clone.insertBefore(bg, clone.firstChild)
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    new XMLSerializer().serializeToString(clone)
  return { xml, w, h }
}

function triggerDownload(href: string, name: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
}

export function SankeyExport({
  svgRef,
}: {
  svgRef: RefObject<SVGSVGElement | null>
}) {
  function exportSvg() {
    const svg = svgRef.current
    if (!svg) return
    const { xml } = serialize(svg)
    const url = URL.createObjectURL(
      new Blob([xml], { type: 'image/svg+xml' }),
    )
    triggerDownload(url, 'sankey.svg')
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function exportPng() {
    const svg = svgRef.current
    if (!svg) return
    const { xml, w, h } = serialize(svg)
    const img = new Image()
    img.onload = () => {
      const scale = 2
      const canvas = document.createElement('canvas')
      canvas.width = w * scale
      canvas.height = h * scale
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((blob) => {
        if (!blob) {
          toast.error('PNG export failed')
          return
        }
        const url = URL.createObjectURL(blob)
        triggerDownload(url, 'sankey.png')
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }, 'image/png')
    }
    img.onerror = () => toast.error('PNG export failed')
    img.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="size-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportPng}>PNG</DropdownMenuItem>
        <DropdownMenuItem onClick={exportSvg}>SVG</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
