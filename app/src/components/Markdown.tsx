import type { ReactNode } from 'react'

// Deliberately tiny markdown renderer for vault notes (headings, lists, bold,
// tables, checkboxes). The vault stays the editor of record — this is a viewer.
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  // strip wiki-link syntax, keep the label
  const clean = text.replace(/\[\[([^\]|]*\|)?([^\]]+)\]\]/g, '$2')
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  let last = 0
  let m: RegExpExecArray | null
  let key = 0
  while ((m = regex.exec(clean))) {
    if (m.index > last) parts.push(clean.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) parts.push(<strong key={key++} className="text-cream">{tok.slice(2, -2)}</strong>)
    else if (tok.startsWith('`')) parts.push(<code key={key++} className="rounded bg-ink/70 px-1 text-rosegold">{tok.slice(1, -1)}</code>)
    else parts.push(<em key={key++}>{tok.slice(1, -1)}</em>)
    last = m.index + tok.length
  }
  if (last < clean.length) parts.push(clean.slice(last))
  return parts
}

export function Markdown({ text }: { text: string }) {
  const lines = text.split('\n')
  const out: ReactNode[] = []
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]
    if (/^\s*$/.test(line)) {
      i++
      continue
    }
    if (line.startsWith('|')) {
      const tbl: string[] = []
      while (i < lines.length && lines[i].startsWith('|')) tbl.push(lines[i++])
      const rows = tbl.filter((r) => !/^\|[\s:|-]+\|$/.test(r)).map((r) => r.split('|').slice(1, -1).map((c) => c.trim()))
      out.push(
        <div key={key++} className="my-3 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>{rows[0]?.map((c, j) => <th key={j} className="border-b border-line px-2 py-1.5 text-left font-semibold text-rosegold">{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.slice(1).map((r, ri) => (
                <tr key={ri} className="border-b border-line/40">
                  {r.map((c, j) => <td key={j} className="px-2 py-1.5 text-cream/90">{inline(c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }
    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) {
      const level = h[1].length
      out.push(
        <div key={key++} className={level <= 2 ? 'h-display mt-4 mb-1.5 text-base font-semibold' : 'mt-3 mb-1 text-sm font-semibold text-rosegold'}>
          {inline(h[2])}
        </div>
      )
      i++
      continue
    }
    const li = line.match(/^\s*[-*]\s+(\[[ x]\]\s+)?(.*)/)
    if (li) {
      const items: ReactNode[] = []
      while (i < lines.length) {
        const im = lines[i].match(/^\s*[-*]\s+(\[([ x])\]\s+)?(.*)/)
        if (!im) break
        items.push(
          <li key={items.length} className="flex gap-2">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rosegold/70" />
            <span>
              {im[1] && <span className="mr-1">{im[2] === 'x' ? '✅' : '⬜'}</span>}
              {inline(im[3])}
            </span>
          </li>
        )
        i++
      }
      out.push(<ul key={key++} className="my-2 space-y-1 text-sm text-cream/85">{items}</ul>)
      continue
    }
    if (line.startsWith('>')) {
      out.push(<p key={key++} className="my-2 border-l-2 border-amber/60 pl-3 text-xs italic text-muted">{inline(line.replace(/^>\s?/, ''))}</p>)
      i++
      continue
    }
    if (line.startsWith('```')) {
      // skip fenced blocks' fences, show content as code
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++
      out.push(<pre key={key++} className="my-2 overflow-x-auto rounded-xl bg-ink/70 p-3 text-[11px] text-rosegold/90">{code.join('\n')}</pre>)
      continue
    }
    if (/^---\s*$/.test(line)) {
      i++
      continue
    }
    out.push(<p key={key++} className="my-2 text-sm leading-relaxed text-cream/85">{inline(line)}</p>)
    i++
  }
  return <div>{out}</div>
}
