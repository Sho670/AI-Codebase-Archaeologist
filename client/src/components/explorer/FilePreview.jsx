import { useState } from 'react'
import { Copy, Check, FileCode2, Maximize2 } from 'lucide-react'
import { getFileIcon } from './FileTree'

// ─── Minimal syntax token colouring ──────────────────────────────────────────
// Pure CSS-class approach — no external syntax lib needed.
function tokenizeLine(line, language) {
  // We return an array of {text, cls} spans
  const tokens = []

  if (['json'].includes(language)) {
    // Simple JSON: strings green, numbers cyan, keys sky
    const parts = line.split(/("(?:[^"\\]|\\.)*")/g)
    parts.forEach((p, i) => {
      if (i % 2 === 1) tokens.push({ text: p, cls: 'text-emerald-400' })
      else {
        const numMatch = p.match(/^(\s*)(-?\d+\.?\d*)(.*)/s)
        if (numMatch) {
          if (numMatch[1]) tokens.push({ text: numMatch[1], cls: '' })
          tokens.push({ text: numMatch[2], cls: 'text-sky-300' })
          if (numMatch[3]) tokens.push({ text: numMatch[3], cls: '' })
        } else tokens.push({ text: p, cls: '' })
      }
    })
    return tokens
  }

  if (['javascript', 'jsx', 'typescript', 'tsx'].includes(language)) {
    const keywords = /\b(import|export|from|default|const|let|var|function|return|if|else|async|await|class|extends|new|typeof|null|undefined|true|false|this|super)\b/g
    const strings = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g
    const comments = /(\/\/.*$)/
    const jsxTag = /(<\/?[\w.]+(?:\s[^>]*)?>)/g

    // Single-pass naive tokeniser
    let rest = line
    const push = (text, cls) => text && tokens.push({ text, cls })

    if (comments.test(rest)) {
      const idx = rest.indexOf('//')
      if (idx > 0) tokenizeLine(rest.slice(0, idx), language).forEach(t => tokens.push(t))
      push(rest.slice(idx), 'text-[#64748B] italic')
      return tokens
    }

    // Interleave strings + keywords
    const combined = new RegExp(`${strings.source}|${keywords.source}|${jsxTag.source}`, 'g')
    let last = 0
    let m
    while ((m = combined.exec(rest)) !== null) {
      if (m.index > last) push(rest.slice(last, m.index), '')
      if (m[0].startsWith('"') || m[0].startsWith("'") || m[0].startsWith('`')) {
        push(m[0], 'text-emerald-400')
      } else if (m[0].startsWith('<')) {
        push(m[0], 'text-sky-300')
      } else {
        push(m[0], 'text-[#C792EA]')
      }
      last = m.index + m[0].length
    }
    if (last < rest.length) push(rest.slice(last), '')
    return tokens
  }

  if (language === 'markdown') {
    if (/^#{1,6}\s/.test(line)) return [{ text: line, cls: 'text-[#6366F1] font-bold' }]
    if (/^```/.test(line)) return [{ text: line, cls: 'text-[#64748B]' }]
    return [{ text: line, cls: '' }]
  }

  return [{ text: line, cls: '' }]
}

function CodeLine({ number, line, language }) {
  const tokens = tokenizeLine(line, language)
  return (
    <div className="flex group hover:bg-white/[0.02]">
      <span className="select-none w-10 shrink-0 text-right pr-3 text-[#1E2D45] group-hover:text-[#334155] text-xs leading-6">
        {number}
      </span>
      <span className="flex-1 text-xs leading-6 whitespace-pre font-mono text-[#E2E8F0]">
        {tokens.map(({ text, cls }, i) => (
          <span key={i} className={cls}>{text}</span>
        ))}
      </span>
    </div>
  )
}

// ─── Empty/placeholder panel ─────────────────────────────────────────────────
function EmptyPreview() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
      <div className="w-12 h-12 rounded-xl bg-[#172033] border border-[#1E2D45] flex items-center justify-center">
        <FileCode2 size={22} className="text-[#64748B]" />
      </div>
      <div>
        <p className="text-sm font-medium text-[#94A3B8]">No file selected</p>
        <p className="text-xs text-[#64748B] mt-1 leading-relaxed max-w-xs">
          Select a file from the tree on the left to preview its source code here.
        </p>
      </div>
    </div>
  )
}

// ─── FilePreview ──────────────────────────────────────────────────────────────
export default function FilePreview({ file, content }) {
  const [copied, setCopied] = useState(false)

  if (!file || !content) return <EmptyPreview />

  const { icon: FileIcon, color } = getFileIcon(file.ext)
  const lines = content.code.split('\n')
  const lang = content.language ?? 'text'

  function handleCopy() {
    navigator.clipboard.writeText(content.code).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#1E2D45] shrink-0 bg-[#111827]">
        <FileIcon size={14} style={{ color }} className="shrink-0" />
        <span className="text-xs font-semibold text-[#F1F5F9] flex-1 truncate">{file.name}</span>
        <span className="text-[10px] text-[#64748B] font-mono bg-[#1E2D45] px-1.5 py-0.5 rounded">
          {lang}
        </span>
        <span className="text-[10px] text-[#64748B]">{lines.length} lines</span>
        <button
          onClick={handleCopy}
          title="Copy code"
          className="p-1 rounded text-[#64748B] hover:text-[#F1F5F9] hover:bg-white/5 transition-colors"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
        </button>
        <Maximize2 size={13} className="text-[#64748B]" />
      </div>

      {/* Code body */}
      <div className="flex-1 overflow-auto bg-[#0B1020]">
        <div className="py-2 min-w-0">
          {lines.map((line, i) => (
            <CodeLine key={i} number={i + 1} line={line} language={lang} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-4 px-4 py-1.5 border-t border-[#1E2D45] text-[10px] text-[#64748B] bg-[#111827] shrink-0">
        <span>Ln {lines.length}</span>
        <span>Size {file.size}</span>
        <span className="ml-auto">⚠ Sample Data</span>
      </div>
    </div>
  )
}
