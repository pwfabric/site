import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'

/**
 * site.copy-page: copies the page's Markdown to the clipboard. The label turns to copiedLabel (or failedLabel) for
 * two seconds, announced to screen readers. The site's own block: pwfabric.com depends on no proprietary pack.
 */
export interface CopyPageProps {
  readonly value?: string
  readonly label?: string
  readonly copiedLabel?: string
  readonly failedLabel?: string
}

export interface CopyPageBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: CopyPageProps
}

const CSS = `
.pws-copy{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px;border:1px solid var(--pw-color-border,#d6e1f5);
  border-radius:var(--pw-border-radius-sm,8px);background:var(--pw-color-background,#fff);color:var(--pw-color-text,#0a1b5d);
  font:600 .875rem/1 var(--pw-font-family);cursor:pointer}
.pws-copy:hover{border-color:var(--pw-color-primary,#0055d9);color:var(--pw-color-primary,#0055d9)}
.pws-copy:focus-visible{outline:2px solid var(--pw-color-primary,#0055d9);outline-offset:2px}
.pws-copy svg{width:16px;height:16px;flex:none}
.pws-copy__live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`

export default function CopyPageBlock({ block, props }: CopyPageBlockProps): ReactElement {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const label = props.label ?? ''
  const shown = state === 'copied' ? props.copiedLabel || label : state === 'failed' ? props.failedLabel || label : label
  const copy = async (): Promise<void> => {
    let ok = false
    try {
      await navigator.clipboard.writeText(props.value ?? '')
      ok = true
    } catch {
      ok = false
    }
    setState(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }
  return (
    <span style={block.style as CSSProperties | undefined}>
      <style>{CSS}</style>
      <button type="button" className="pws-copy" onClick={() => void copy()}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
        </svg>
        {shown}
      </button>
      <span className="pws-copy__live" aria-live="polite">
        {state === 'idle' ? '' : shown}
      </span>
    </span>
  )
}
