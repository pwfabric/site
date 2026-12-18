import type { CSSProperties, ReactElement } from 'react'

/**
 * site.navbar-style: what the site's navbar needs beyond the foundation
 * navbar's props, as one stylesheet. Placed once in the app layout, it draws
 * nothing visible.
 *
 * - The logo picture is centred on the brand's line: the navbar aligns its
 *   brand on the text's baseline, which sits a picture on the line like a
 *   letter.
 * - darkLogoSrc: on a dark ground (the visitor's choice, `data-pw-theme="dark"`,
 *   or the system's when the visitor has not chosen light) the logo's own
 *   picture is moved out of its box and this one is painted in the same box.
 *   Same size, same place, nothing shifts, no script.
 * - searchWidth: the navbar's search field is 120px wide, too narrow for a
 *   placeholder longer than a word.
 */
export interface NavbarStyleProps {
  readonly darkLogoSrc?: string
  readonly searchWidth?: number
  readonly brandSize?: number
  readonly searchCollapsed?: boolean
  readonly linksCentered?: boolean
}

export interface NavbarStyleBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
  readonly props: NavbarStyleProps
}

/** A same-origin path of plain characters: nothing that could end the CSS url() or the rule. */
const SAFE_PATH = /^\/?[A-Za-z0-9][A-Za-z0-9/._-]*$/

function navbarCss(props: NavbarStyleProps): string {
  let css = '[data-pw-nav-brand] img{align-self:center}\n'
  const src = typeof props.darkLogoSrc === 'string' ? props.darkLogoSrc : ''
  if (SAFE_PATH.test(src) && !src.includes('..')) {
    const swap = `[data-pw-nav-brand] img{object-position:-9999px 0;background:url("${src}") 0 50%/contain no-repeat}`
    css += `:root[data-pw-theme="dark"] ${swap}\n@media (prefers-color-scheme:dark){:root:not([data-pw-theme="light"]) ${swap}}\n`
  }
  const width = props.searchWidth
  if (typeof width === 'number' && Number.isFinite(width) && width >= 80 && width <= 480) {
    css += `[data-block-type="navbar"] input[type="search"]{width:${Math.round(width)}px!important}\n`
  }
  const brand = props.brandSize
  if (typeof brand === 'number' && Number.isFinite(brand) && brand >= 14 && brand <= 40) {
    css += `[data-pw-nav-brand]{font-size:${Math.round(brand)}px!important;font-weight:800!important;letter-spacing:-0.02em}\n`
  }
  if (props.linksCentered === true) {
    css += `nav[data-pw-nav-wide]{justify-content:center!important;column-gap:36px!important}\nnav[data-pw-nav-wide] a{font-size:15px!important}\n`
  }
  if (props.searchCollapsed === true) {
    const open = typeof width === 'number' && Number.isFinite(width) && width >= 80 && width <= 480 ? Math.round(width) : 240
    const form = '[data-block-type="navbar"] form[role="search"]'
    css +=
      `${form}{position:relative;width:40px;height:40px;box-sizing:border-box;justify-content:center;padding:0!important;border-radius:999px!important;transition:width .2s ease}\n` +
      `${form} svg{pointer-events:none}\n` +
      `${form} input[type="search"]{position:absolute;inset:0;width:100%!important;opacity:0;cursor:pointer}\n` +
      `${form}:focus-within{width:${open}px;justify-content:flex-start;padding:0 12px!important}\n` +
      `${form}:focus-within input[type="search"]{position:static;opacity:1;cursor:text}\n`
  }
  return css
}

export default function NavbarStyleBlock({ block, props }: NavbarStyleBlockProps): ReactElement {
  return (
    <div id={block.id} data-block-id={block.id} data-block-type="navbar-style" hidden style={block.style as CSSProperties | undefined}>
      <style>{navbarCss(props)}</style>
    </div>
  )
}
