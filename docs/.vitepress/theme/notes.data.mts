import { createContentLoader } from 'vitepress'

export interface NoteItem {
  title: string
  url: string
  category: string
  section: string
}

export interface NotesData {
  total: number
  notes: NoteItem[]
  categories: { name: string; count: number }[]
}

declare const data: NotesData
export { data }

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export default createContentLoader(['学习笔记/**/*.md', '随笔/**/*.md'], {
  includeSrc: true,
  transform(raw): NotesData {
    const notes: NoteItem[] = raw
      .filter((p) => !/\/(index)?(\.html)?$/.test(p.url) && !p.url.endsWith('/'))
      .map((p) => {
        const url = safeDecode(p.url)
        const parts = url.replace(/^\//, '').replace(/\.html$/, '').split('/')
        const fileName = parts[parts.length - 1]
        const body = (p.src || '').replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
        const heading = body.match(/^#\s+(.+)$/m)?.[1]?.trim()
        const title = (p.frontmatter?.title as string) || heading || fileName
        const section = parts[0]
        const category = parts.length > 2 ? parts[1] : parts[0]
        return { title, url: p.url, category, section }
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))

    const map = new Map<string, number>()
    for (const n of notes) map.set(n.category, (map.get(n.category) || 0) + 1)
    const categories = [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    return { total: notes.length, notes, categories }
  }
})
