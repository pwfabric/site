import type { CSSProperties, ReactElement } from 'react'

/**
 * site.landing-style: the landing pages' decoration, as one stylesheet.
 * Glass panels behind the hero's right side, waves behind a band, the hero's
 * check points on one row. Placed once per landing page, it draws nothing.
 */
export interface LandingStyleBlockProps {
  readonly block: { readonly id: string; readonly style?: unknown }
}

const CSS = [
  '[data-block-id="hero"]>*{position:relative;overflow:hidden;isolation:isolate}',
  '@media (min-width:768px){',
  '[data-block-id="hero"]>*::before{content:"";position:absolute;z-index:-1;top:-6%;right:-6%;width:62%;height:118%;background:url("/pwpack/media/hero-glass.svg") center/contain no-repeat;pointer-events:none}',
  '[data-block-id="hero-checks"]>*{flex-wrap:nowrap!important;column-gap:26px!important}',
  '[data-block-id="hero-checks"]>*>*{flex:0 0 auto!important}',
  '}',
  '[data-block-id^="wave-band"]>*{position:relative;isolation:isolate}',
  '[data-block-id^="wave-band"]>*::before{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:-40px;height:60%;background:url("/pwpack/media/waves.svg") center bottom/100% 100% no-repeat;pointer-events:none;opacity:.9}',
  ':root[data-pw-theme="dark"] [data-block-id="hero"]>*::before,:root[data-pw-theme="dark"] [data-block-id^="wave-band"]>*::before{opacity:.25}',
  '@media (prefers-color-scheme:dark){:root:not([data-pw-theme="light"]) [data-block-id="hero"]>*::before,:root:not([data-pw-theme="light"]) [data-block-id^="wave-band"]>*::before{opacity:.25}}',
].join('\n')

export default function LandingStyleBlock({ block }: LandingStyleBlockProps): ReactElement {
  return (
    <div id={block.id} data-block-id={block.id} data-block-type="landing-style" hidden style={block.style as CSSProperties | undefined}>
      <style>{CSS}</style>
    </div>
  )
}
