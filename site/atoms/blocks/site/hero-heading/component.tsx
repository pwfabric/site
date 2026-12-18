import type { CSSProperties, ReactElement, ReactNode } from 'react'

/**
 * site.hero-heading: a landing page's large heading, its closing words in the
 * primary colour. One h1 (or h2), no script. A "\n" in the text starts a line.
 */
export interface HeroHeadingProps {
  readonly text?: string
  readonly accent?: string
  readonly level?: number
  readonly size?: string
}

export interface HeroHeadingBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: HeroHeadingProps
}

const SIZES: Record<string, string> = {
  xl: 'clamp(2.25rem, 3.9vw, 3.5rem)',
  lg: 'clamp(2rem, 3.2vw, 2.9rem)',
  md: 'clamp(1.6rem, 2.2vw, 2rem)',
}

export default function HeroHeadingBlock({ block, props }: HeroHeadingBlockProps): ReactElement {
  const level = props.level === 2 ? 2 : 1
  const size = SIZES[props.size ?? ''] ?? (level === 1 ? SIZES.lg : SIZES.md)
  const style: CSSProperties = {
    margin: 0,
    fontSize: size,
    fontWeight: 800,
    lineHeight: 1.08,
    letterSpacing: '-0.03em',
    color: 'var(--pw-color-heading, var(--pw-color-text))',
    ...(block.style as CSSProperties | undefined),
  }
  const text = typeof props.text === 'string' ? props.text : ''
  const accent = typeof props.accent === 'string' ? props.accent : ''
  const lines: ReactNode[] = []
  text.split('\n').forEach((line, i) => {
    if (i > 0) lines.push(<br key={`br${i}`} />)
    lines.push(line)
  })
  const children = (
    <>
      {lines}
      {text && accent && !text.endsWith('\n') ? ' ' : null}
      {accent ? <span style={{ color: 'var(--pw-color-primary)' }}>{accent}</span> : null}
    </>
  )
  return level === 1 ? (
    <h1 id={block.id} data-block-id={block.id} data-block-type="hero-heading" style={style}>
      {children}
    </h1>
  ) : (
    <h2 id={block.id} data-block-id={block.id} data-block-type="hero-heading" style={style}>
      {children}
    </h2>
  )
}
