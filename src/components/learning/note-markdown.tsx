// Renders a Note's markdown safely (FR-LRN-12): raw HTML is never rendered,
// only http(s) links become links, and they open in a new tab with
// rel="noopener noreferrer". Anything else is shown as plain text.
import Markdown from 'react-markdown'
import { isHttpUrl } from '@/lib/learning'

export function NoteMarkdown({ body }: { body: string }) {
  return (
    <Markdown
      components={{
        a: ({ href, children }) =>
          href && isHttpUrl(href) ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ) : (
            <>{children}</>
          ),
      }}
    >
      {body}
    </Markdown>
  )
}
