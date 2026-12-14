// Add a Material: Read/Video/Exercise need a URL, a Note needs text.
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MATERIAL_KINDS, isHttpUrl } from '@/lib/learning'
import type { MaterialKind } from '@/lib/learning'
import { useCreateMaterial } from '@/queries/learning'
import { MATERIAL_KIND_LABELS } from './material-kind-icon'

export function AddMaterialForm({
  topicId,
  onDone,
}: {
  topicId: string
  onDone: () => void
}) {
  const create = useCreateMaterial()
  const [kind, setKind] = useState<MaterialKind>('read')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [body, setBody] = useState('')
  const [source, setSource] = useState('')
  const [meta, setMeta] = useState('')
  const isNote = kind === 'note'
  const urlError = !isNote && url !== '' && !isHttpUrl(url)
  const valid =
    title.trim() !== '' && (isNote ? body.trim() !== '' : isHttpUrl(url))
  const id = (f: string) => `${topicId}-new-material-${f}`

  return (
    <form
      className="bg-muted/30 space-y-3 rounded-md border p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        create.mutate(
          {
            topicId,
            kind,
            title: title.trim(),
            url: isNote ? null : url,
            body: isNote ? body : null,
            source: source.trim() || null,
            meta: meta.trim() || null,
          },
          { onSuccess: onDone },
        )
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <div className="space-y-1">
          <Label htmlFor={id('kind')}>Kind</Label>
          <Select
            value={kind}
            onValueChange={(v) => setKind(v as MaterialKind)}
          >
            <SelectTrigger id={id('kind')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MATERIAL_KINDS.map((k) => (
                <SelectItem key={k} value={k}>
                  {MATERIAL_KIND_LABELS[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={id('title')}>Title</Label>
          <Input
            id={id('title')}
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>
      </div>
      {isNote ? (
        <div className="space-y-1">
          <Label htmlFor={id('body')}>Note (markdown)</Label>
          <Textarea
            id={id('body')}
            value={body}
            maxLength={20000}
            rows={5}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem_8rem]">
          <div className="space-y-1">
            <Label htmlFor={id('url')}>URL</Label>
            <Input
              id={id('url')}
              type="url"
              inputMode="url"
              placeholder="https://"
              value={url}
              maxLength={2048}
              aria-invalid={urlError}
              aria-describedby={urlError ? id('url-error') : undefined}
              onChange={(e) => setUrl(e.target.value)}
            />
            {urlError ? (
              <p id={id('url-error')} className="text-destructive text-xs">
                Enter a full http:// or https:// link.
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <Label htmlFor={id('source')}>Source</Label>
            <Input
              id={id('source')}
              value={source}
              maxLength={100}
              placeholder="LeetCode"
              onChange={(e) => setSource(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor={id('meta')}>Detail</Label>
            <Input
              id={id('meta')}
              value={meta}
              maxLength={100}
              placeholder="Medium"
              onChange={(e) => setMeta(e.target.value)}
            />
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!valid || create.isPending}>
          Add Material
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
