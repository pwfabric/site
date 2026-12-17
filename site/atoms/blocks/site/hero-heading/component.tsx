import type { CSSProperties, ReactElement } from 'react'

/**
 * site.hero-heading: a landing page's large heading, its closing words in the
 * accent colour. One h1 (or h2), no script.
 */
export interface HeroHeadingProps {
  readonly text?: string
  readonly accent?: string
  readonly level?: number
}

export interface HeroHeadingBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: HeroHeadingProps
}

export default function HeroHeadingBlock({ block, props }: HeroHeadingBlockProps): ReactElement {
  const level = props.level === 2 ? 2 : 1
  const style: CSSProperties = {
    margin: 0,
    fontSize: level === 1 ? 'clamp(2.25rem, 5vw, 4rem)' : 'clamp(1.75rem, 3.5vw, 2.5rem)',
    fontWeight: 800,
    lineHeight: 1.08,
    letterSpacing: '-0.03em',
    color: 'var(--pw-color-heading, var(--pw-color-text))',
    ...(block.style as CSSProperties | undefined),
  }
  const text = typeof props.text === 'string' ? props.text : ''
  const accent = typeof props.accent === 'string' ? props.accent : ''
  const children = (
    <>
      {text}
      {text && accent ? ' ' : null}
      {accent ? <span style={{ color: 'var(--pw-color-accent, var(--pw-color-primary))' }}>{accent}</span> : null}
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
