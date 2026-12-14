import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NoteMarkdown } from './note-markdown'

const html = (body: string) =>
  renderToStaticMarkup(<NoteMarkdown body={body} />)

describe('NoteMarkdown', () => {
  it('shows raw HTML in a Note as text and never renders it', () => {
    const out = html(
      'Hi <img src=x onerror="alert(1)"> <script>alert(2)</script>',
    )
    expect([out.includes('<img'), out.includes('<script')]).toEqual([
      false,
      false,
    ])
  })
  it('links open in a new tab with rel="noopener noreferrer"', () => {
    expect(html('[docs](https://example.com/a)')).toContain(
      '<a href="https://example.com/a" target="_blank" rel="noopener noreferrer">docs</a>',
    )
  })
  it('a non-http(s) link is rendered as plain text, with no <a>', () => {
    for (const md of [
      '[click](javascript:alert(1))',
      '[click](data:text/html,x)',
    ]) {
      expect(html(md)).toBe('<p>click</p>')
    }
  })
})
