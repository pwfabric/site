import type { CSSProperties, ReactElement } from 'react'

/**
 * site.terminal: a terminal window for a landing page. A title bar with three
 * dots, then the session: commands after a prompt, results marked ✓ (ok) or
 * i (info). The window is dark in both colour modes. No script.
 */
interface Line {
  readonly text?: string
  readonly kind?: string
}

export interface TerminalProps {
  readonly title?: string
  readonly lines?: readonly Line[]
  readonly glow?: boolean
  readonly label?: string
}

export interface TerminalBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: TerminalProps
}

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'
const DOT = (color: string): CSSProperties => ({ width: 12, height: 12, borderRadius: 999, background: color, display: 'inline-block' })

function Row({ line }: { line: Line }): ReactElement {
  const text = typeof line.text === 'string' ? line.text : ''
  switch (line.kind) {
    case 'command':
      return (
        <div style={{ color: '#FFFFFF', fontWeight: 600, marginTop: 10 }}>
          <span style={{ color: '#9FB3D9', marginRight: 10 }}>$</span>
          {text}
        </div>
      )
    case 'ok':
      return (
        <div style={{ color: '#D6E2F5', paddingLeft: 4 }}>
          <span style={{ color: '#3DDC84', marginRight: 10 }}>✓</span>
          {text}
        </div>
      )
    case 'info':
      return (
        <div style={{ color: '#D6E2F5', paddingLeft: 4 }}>
          <span style={{ color: '#4FD8F0', marginRight: 12, fontWeight: 700 }}>i</span>
          {text}
        </div>
      )
    case 'blank':
      return <div style={{ height: 6 }} />
    default:
      return <div style={{ color: '#AFC0DE', paddingLeft: 26 }}>{text}</div>
  }
}

export default function TerminalBlock({ block, props }: TerminalBlockProps): ReactElement {
  const title = typeof props.title === 'string' ? props.title : ''
  const lines = Array.isArray(props.lines) ? props.lines : []
  const glow = props.glow !== false
  return (
    <figure
      id={block.id}
      data-block-id={block.id}
      data-block-type="terminal"
      aria-label={props.label || title || undefined}
      style={{ position: 'relative', margin: 0, padding: glow ? '28px 0 28px 28px' : 0, ...(block.style as CSSProperties | undefined) }}
    >
      {glow ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '0 -24px 0 0',
            borderRadius: 28,
            transform: 'rotate(-4deg)',
            background: 'linear-gradient(135deg, rgba(0,105,255,0.22), rgba(0,230,255,0.18) 55%, rgba(0,105,255,0.10))',
            boxShadow: '0 30px 80px rgba(0,105,255,0.25)',
            border: '1px solid rgba(255,255,255,0.6)',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'relative',
          borderRadius: 14,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #13204A 0%, #0B1534 100%)',
          border: '1px solid rgba(255,255,255,0.18)',
          boxShadow: '0 30px 60px rgba(10,27,93,0.35), 0 0 0 1px rgba(10,27,93,0.15)',
        }}
      >
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={DOT('#FF5F57')} />
          <span style={DOT('#FEBC2E')} />
          <span style={DOT('#28C840')} />
          <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#C9D6EE', fontSize: 13, fontFamily: 'inherit', pointerEvents: 'none' }}>{title}</span>
        </div>
        <pre style={{ margin: 0, padding: '8px 22px 20px', fontFamily: MONO, fontSize: 14.5, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'transparent' }}>
          {lines.map((line, i) => (
            <Row key={i} line={line} />
          ))}
        </pre>
      </div>
    </figure>
  )
}
