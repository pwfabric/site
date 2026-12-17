import type { CSSProperties, ReactElement } from 'react'

/**
 * site.doc-nav: a landing page's documentation menu, as a card. One icon per
 * section, a chevron, the open section's pages indented with the current one
 * marked. Plain links, no script.
 */
interface Page {
  readonly label: string
  readonly href: string
  readonly current?: boolean
}
interface Section {
  readonly label: string
  readonly href: string
  readonly glyph?: string
  readonly open?: boolean
  readonly pages?: readonly Page[]
}
export interface DocNavProps {
  readonly title?: string
  readonly sections?: readonly Section[]
}
export interface DocNavBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: DocNavProps
}

const PATHS: Record<string, string> = {
  rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
  cube: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  layers: 'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  package: 'M16.5 9.4 7.5 4.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7zM3.3 7 12 12l8.7-5M12 22V12',
  sparkles: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  cloud: 'M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
}

function Icon({ name, size = 20 }: { name: string; size?: number }): ReactElement {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--pw-color-primary, #0069FF)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: '0 0 auto' }}>
      <path d={PATHS[name] ?? PATHS.file} />
    </svg>
  )
}

const chevron = (open: boolean): ReactElement => (
  <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 'auto', opacity: 0.6, transform: open ? 'rotate(90deg)' : undefined }}>
    <path d="M9 18l6-6-6-6" />
  </svg>
)

const LINK: CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, padding: '9px 4px', color: 'var(--pw-color-text)', textDecoration: 'none', fontWeight: 600, fontSize: 14.5 }

export default function DocNavBlock({ block, props }: DocNavBlockProps): ReactElement {
  const title = typeof props.title === 'string' ? props.title : ''
  const sections = Array.isArray(props.sections) ? props.sections : []
  return (
    <nav
      id={block.id}
      data-block-id={block.id}
      data-block-type="doc-nav"
      aria-label={title || undefined}
      style={{
        background: 'var(--pw-color-card)',
        border: '1px solid var(--pw-color-border)',
        borderRadius: 'var(--pw-border-radius-xl, 16px)',
        boxShadow: 'var(--pw-shadow-md)',
        padding: '20px 20px 12px',
        ...(block.style as CSSProperties | undefined),
      }}
    >
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, marginBottom: 4, borderBottom: '1px solid var(--pw-color-border)' }}>
          <span style={{ display: 'inline-flex', padding: 8, borderRadius: 10, background: 'var(--pw-color-secondary)' }}>
            <Icon name="book" size={22} />
          </span>
          <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--pw-color-heading, var(--pw-color-text))' }}>{title}</span>
        </div>
      ) : null}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {sections.map((s, i) => (
          <li key={i} style={{ borderBottom: i < sections.length - 1 ? '1px solid var(--pw-color-border)' : undefined }}>
            <a href={s.href} style={LINK}>
              <Icon name={s.glyph ?? 'file'} />
              <span>{s.label}</span>
              {chevron(Boolean(s.open))}
            </a>
            {s.open && Array.isArray(s.pages) && s.pages.length ? (
              <ul style={{ listStyle: 'none', margin: '0 0 10px 32px', padding: 0, borderLeft: '1px solid var(--pw-color-border)' }}>
                {s.pages.map((p, k) => (
                  <li key={k}>
                    <a
                      href={p.href}
                      aria-current={p.current ? 'page' : undefined}
                      style={{
                        display: 'block',
                        padding: '5px 12px',
                        marginLeft: -1,
                        fontSize: 13.5,
                        textDecoration: 'none',
                        borderLeft: p.current ? '3px solid var(--pw-color-primary, #0069FF)' : '3px solid transparent',
                        borderRadius: '0 8px 8px 0',
                        color: p.current ? 'var(--pw-color-primary, #0069FF)' : 'var(--pw-color-text)',
                        background: p.current ? 'var(--pw-color-secondary)' : undefined,
                        fontWeight: p.current ? 600 : 400,
                      }}
                    >
                      {p.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  )
}
