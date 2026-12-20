/**
 * Dựng nội dung rich text (Lexical JSON) từ danh sách khối đơn giản.
 * Dùng cho seed nội dung khởi tạo; biên tập viên sửa tiếp trong admin.
 */
export type SimpleBlock = string | { h2: string } | { h3: string } | { ul: string[] }

const text = (t: string) => ({ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })
const base = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }

export function lexical(blocks: SimpleBlock[]) {
  const children = blocks.map((b) => {
    if (typeof b === 'string') return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(b)] }
    if ('h2' in b) return { ...base, type: 'heading', tag: 'h2', children: [text(b.h2)] }
    if ('h3' in b) return { ...base, type: 'heading', tag: 'h3', children: [text(b.h3)] }
    return {
      ...base,
      type: 'list',
      listType: 'bullet',
      start: 1,
      tag: 'ul',
      children: b.ul.map((li, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(li)] })),
    }
  })
  return { root: { ...base, type: 'root', children } }
}

/** Lấy văn bản thuần từ Lexical JSON (cho meta description, tìm kiếm) */
export function lexicalToText(data: unknown, max = 300): string {
  const out: string[] = []
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return
    const node = n as { text?: string; children?: unknown[] }
    if (typeof node.text === 'string') out.push(node.text)
    node.children?.forEach(walk)
  }
  walk((data as { root?: unknown })?.root)
  return out.join(' ').replace(/\s+/g, ' ').trim().slice(0, max)
}
