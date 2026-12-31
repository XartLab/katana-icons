// SPDX-License-Identifier: MIT
/** 给了 `motif` 就用它，不按行业挑。 */
export type Company = { code: string; venue?: string; name?: string; industry?: string; motif?: string }
/** SVG 字符串。`animated` 一直循环；'live' 时地址带 #live 才动。放进 <img> 都有效。 */
export function companyMark(company: Company, options?: { size?: number; animated?: boolean | 'live'; title?: string }): string
export function companyTraits(company: Company): {
  motif: string
  hue: number
  tone: number
  ground: number
  shift: number
  accentTurn: number
}
/** 悬停播放用的样式：祖先带 data-kti-hover。 */
export const COMPANY_CSS: string
export const COMPANY_MOTIONS: Record<string, string>
export function oklch(l: number, c: number, h: number): string
