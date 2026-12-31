// SPDX-License-Identifier: MIT
// 公司标记：按代码、行业算出一枚圆徽，给没有图标可用的股票用。同样的输入永远画出同一枚。
// 图形是按行业原创的，不描任何公司的商标。规则见 docs/company.md。
import { motifFor } from './industries.mjs'
import { MOTIFS } from './motifs.mjs'

/** FNV-1a 再搅一次，短代码（600519、600520）之间也散得开。 */
function hash(text) {
  let h = 0x811c9dc5
  for (const char of text) h = Math.imul(h ^ char.codePointAt(0), 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  return (h ^ (h >>> 16)) >>> 0
}

/** oklch → #rrggbb：直接写成十六进制，任何看图的地方颜色都一样。超出 sRGB 时降彩度。 */
export function oklch(l, c, h) {
  for (let chroma = c; ; chroma -= 0.01) {
    const a = chroma * Math.cos((h * Math.PI) / 180)
    const b = chroma * Math.sin((h * Math.PI) / 180)
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
    const rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ]
    if (chroma > 0.01 && rgb.some((v) => v < -0.001 || v > 1.001)) continue
    return `#${rgb
      .map((v) => {
        const x = Math.min(1, Math.max(0, v))
        const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
        return Math.round(s * 255).toString(16).padStart(2, '0')
      })
      .join('')}`
  }
}

/** 底的画法：在满圆底色上再加一块第二色。t 是 0–1 的小数，用来错开位置。 */
const GROUNDS = [
  () => '',
  (c, t) => `<path d="M-10 24H58V58H-10Z" fill="${c}" transform="rotate(${Math.round(t * 8) * 45} 24 24)"/>`,
  (c, t) => `<path d="M24 24V-10H58V24Z" fill="${c}" transform="rotate(${Math.floor(t * 4) * 90} 24 24)"/>`,
  (c, t) => `<path d="M-10 17H58V31H-10Z" fill="${c}" transform="rotate(${Math.floor(t * 4) * 45} 24 24)"/>`,
  (c) => `<circle cx="24" cy="24" r="21.5" fill="none" stroke="${c}" stroke-width="3"/>`,
  (c, t) => `<path d="M24 24V-10H58V24ZM24 24V58H-10V24Z" fill="${c}" transform="rotate(${Math.floor(t * 4) * 45} 24 24)"/>`,
  (c, t) => `<circle cx="${t < 0.5 ? 8 : 40}" cy="${(t * 4) % 1 < 0.5 ? 10 : 38}" r="20" fill="${c}"/>`,
]

/** 一枚标记用到的全部选择；画图和查重都看它。 */
export function companyTraits({ code, venue = '', name = '', industry = '', motif }) {
  const h = hash(`${venue}:${code}`)
  const g = hash(`${code}#${venue}`)
  return {
    motif: motif ?? motifFor(industry, name, h),
    hue: h % 360,
    tone: (h >>> 9) % 4,
    ground: g % GROUNDS.length,
    shift: ((g >>> 8) % 64) / 64,
    accentTurn: [35, 150, 180, 210, 325][(g >>> 16) % 5] + ((g >>> 19) % 25) - 12,
  }
}

/** 四种明暗：深底浅图、中底白图、浅底深图、近黑底亮图。前两个数是底色的亮度和彩度，其次是第二色，最后是图形。 */
const TONES = [
  { ground: [0.36, 0.09], second: [0.44, 0.1], main: [0.97, 0.02], accent: [0.8, 0.14] },
  { ground: [0.52, 0.15], second: [0.45, 0.14], main: [0.99, 0.01], accent: [0.88, 0.12] },
  { ground: [0.93, 0.04], second: [0.85, 0.07], main: [0.38, 0.12], accent: [0.58, 0.17] },
  { ground: [0.24, 0.03], second: [0.31, 0.05], main: [0.84, 0.13], accent: [0.95, 0.04] },
]

/** 动作：图形自己会做的事。`animated` 时一直循环，另外祖先带 data-kti-hover 时悬停播一次。 */
export const COMPANY_MOTIONS = {
  lift: '0%,100%{transform:none}50%{transform:translateY(-3px)}',
  sink: '0%,100%{transform:none}50%{transform:translateY(3px)}',
  drive: '0%,100%{transform:none}50%{transform:translateX(3px)}',
  spin: 'to{transform:rotate(360deg)}',
  turn: '0%,100%{transform:none}50%{transform:rotate(60deg)}',
  swing: '0%,100%{transform:none}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}',
  grow: '0%,100%{transform:none}50%{transform:scaleY(1.18)}',
  pulse: '0%,100%{transform:none}50%{transform:scale(1.12)}',
  blink: '0%,100%{opacity:1}50%{opacity:.35}',
}
const seconds = (motion) => (motion === 'spin' ? '6s linear' : '1.8s ease-in-out')
export const COMPANY_CSS = Object.entries(COMPANY_MOTIONS)
  .map(
    ([name, frames]) =>
      `@keyframes ktc-${name}{${frames}}.ktc-on [data-m="${name}"]{animation:ktc-${name} ${seconds(name)} infinite}[data-kti-hover]:hover .ktc [data-m="${name}"]{animation:ktc-${name} ${name === 'spin' ? '1.2s' : '.6s'} ease-in-out}`,
  )
  .join('')

/** 只在地址带 `#live` 时动：同一个文件，`mark.svg` 是静的，`mark.svg#live` 是动的，放进 <img> 也一样。 */
function liveCss(motif) {
  const name = motif.main.motion ?? motif.accent.motion
  if (!name) return ''
  const time = name === 'spin' ? '1.6s linear' : '.9s ease-in-out'
  return `@keyframes ktc-${name}{${COMPANY_MOTIONS[name]}}#live:target [data-m]{animation:ktc-${name} ${time} infinite}`
}

const part = (piece, fill) => {
  if (!piece) return ''
  const [x, y] = piece.origin ?? [24, 24]
  const motion = piece.motion ? ` data-m="${piece.motion}" style="transform-origin:${x}px ${y}px"` : ''
  return `<g${motion}><path d="${piece.d}" fill="${fill}" fill-rule="evenodd"/></g>`
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** 画成 SVG 字符串。`animated: true` 一直循环；`animated: 'live'` 平时不动，地址带 `#live` 才动。两种放进 <img> 都有效。 */
export function companyMark(company, { size, animated = false, title } = {}) {
  const t = companyTraits(company)
  const tone = TONES[t.tone]
  const accentHue = (t.hue + t.accentTurn + 360) % 360
  const motif = MOTIFS[t.motif]
  const box = size ? ` width="${size}" height="${size}"` : ''
  const label = title ? ` role="img" aria-label="${esc(title)}"` : ' aria-hidden="true"'
  // 同一页里 clipPath 的 id 不能撞，而形状都是同一个圆，撞了也一样；所以 id 固定。
  return (
    `<svg xmlns="http://www.w3.org/2000/svg"${animated === 'live' ? ' id="live"' : ''} class="ktc${animated === true ? ' ktc-on' : ''}" viewBox="0 0 48 48"${box}${label}>` +
    (animated ? `<style>${animated === 'live' ? liveCss(motif) : COMPANY_CSS}</style>` : '') +
    `<clipPath id="ktc"><circle cx="24" cy="24" r="24"/></clipPath><g clip-path="url(#ktc)">` +
    `<path d="M0 0H48V48H0Z" fill="${oklch(...tone.ground, t.hue)}"/>${GROUNDS[t.ground](oklch(...tone.second, t.hue), t.shift)}` +
    part(motif.main, oklch(...tone.main, t.hue)) +
    part(motif.accent, oklch(...tone.accent, accentHue)) +
    `</g></svg>`
  )
}
