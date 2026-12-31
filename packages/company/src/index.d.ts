// SPDX-License-Identifier: MIT
export type Company = { code: string; venue?: string; name?: string; industry?: string }
/** SVG 字符串。`animated` 带循环动作，放进 <img> 也会动。 */
export function companyMark(company: Company, options?: { size?: number; animated?: boolean; title?: string }): string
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
