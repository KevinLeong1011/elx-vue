/** 轻量代码高亮：仅处理文档示例所需的 token，输出安全 HTML */

function escapeHtml(source: string): string {
  return source.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function highlight(code: string, lang: 'vue' | 'ts' | 'bash' = 'vue'): string {
  const escaped = escapeHtml(code.trim())

  if (lang === 'bash') {
    return escaped.replace(
      /(#[^\n]*)|(\b(?:pnpm|npm|yarn|add|install|dev|build)\b)/g,
      (m, comment, cmd) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`
        return `<span class="tok-keyword">${cmd}</span>`
      },
    )
  }

  if (lang === 'ts') {
    return escaped.replace(
      /(\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(import|from|export|default|const|let|function|return|new|type|interface|app)\b/g,
      (m, comment, str, keyword) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`
        if (str) return `<span class="tok-string">${str}</span>`
        return `<span class="tok-keyword">${keyword}</span>`
      },
    )
  }

  return escaped.replace(
    /(&lt;!--[\s\S]*?--&gt;)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\{\{[\s\S]*?\}\})|(&lt;\/?)([\w-]+)|([\w:@#.-]+)(?==)/g,
    (m, comment, str, interp, open, tag, attr) => {
      if (comment) return `<span class="tok-comment">${comment}</span>`
      if (str) return `<span class="tok-string">${str}</span>`
      if (interp) return `<span class="tok-interp">${interp}</span>`
      if (open) return `${open}<span class="tok-tag">${tag}</span>`
      return `<span class="tok-attr">${attr}</span>`
    },
  )
}

/** 复制文本到剪贴板，兼容非安全上下文 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 回退到 execCommand */
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let ok: boolean
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(textarea)
  return ok
}
