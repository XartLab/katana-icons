// SPDX-License-Identifier: MIT
// 公司标记的检查与样张：node scripts/company-check.mjs [--only 文件] [--sheet out/company.html]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { COMPANY_MOTIONS, companyMark, oklch } from '../packages/company/src/index.mjs'
import { USED } from '../packages/company/src/industries.mjs'

const args = process.argv.slice(2)
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const only = flag('--only')
const files = only ? [only] : ['packages/company/src/motifs-business.mjs', 'packages/company/src/motifs-industry.mjs']
const motifs = (await Promise.all(files.map(async (f) => (await import(pathToFileURL(resolve(f)))).default))).flat()

/** 路径 → 采样点（圆弧按 SVG 的端点式换成圆心式取点）。 */
function points(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? []
  const out = []
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0
  const num = () => Number(tokens[i++])
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'Z') { x = sx; y = sy; continue }
    if (cmd === 'M') { x = sx = num(); y = sy = num(); cmd = 'L' }
    else if (cmd === 'L') { x = num(); y = num() }
    else if (cmd === 'H') x = num()
    else if (cmd === 'V') y = num()
    else if (cmd === 'A') {
      let r = num(); num(); num()
      const large = num(), sweep = num(), ex = num(), ey = num()
      const dx = (x - ex) / 2, dy = (y - ey) / 2, half = Math.hypot(dx, dy)
      if (half === 0) throw new Error('圆弧起点终点相同')
      r = Math.max(r, half)
      const k = Math.sqrt(Math.max(0, (r * r - half * half) / (half * half))) * (large === sweep ? -1 : 1)
      const cx = (x + ex) / 2 + k * dy, cy = (y + ey) / 2 - k * dx
      let a = Math.atan2(y - cy, x - cx), b = Math.atan2(ey - cy, ex - cx) - a
      if (sweep && b < 0) b += 2 * Math.PI
      if (!sweep && b > 0) b -= 2 * Math.PI
      for (let s = 1; s <= 12; s++) out.push([cx + r * Math.cos(a + (b * s) / 12), cy + r * Math.sin(a + (b * s) / 12)])
      x = ex; y = ey
      continue
    } else throw new Error(`不许用命令 ${cmd}`)
    out.push([x, y])
  }
  return out
}

const errors = []
const seen = new Set()
for (const motif of motifs) {
  const bad = (text) => errors.push(`${motif.name}: ${text}`)
  if (!/^[a-z][a-z0-9-]*$/.test(motif.name)) bad('名字要短横线小写')
  if (seen.has(motif.name)) bad('重名')
  seen.add(motif.name)
  if (!motif.zh) bad('缺中文名 zh')
  if (!motif.main?.d || !motif.accent?.d) { bad('main 和 accent 都要有'); continue }
  const all = []
  let subpaths = 0
  for (const piece of [motif.main, motif.accent]) {
    if (piece.motion && !COMPANY_MOTIONS[piece.motion]) bad(`没有动作 ${piece.motion}`)
    if (/[^MLHVAZ\d\s.,-]/.test(piece.d)) bad('只许 M L H V A Z 绝对命令')
    if ((piece.d.match(/-?\d*\.?\d+/g) ?? []).some((n) => (Number(n) * 2) % 1)) bad('坐标要取 0.5 的整数倍')
    const opens = (piece.d.match(/M/g) ?? []).length
    subpaths += opens
    if (opens !== (piece.d.match(/Z/g) ?? []).length) bad('每个子路径都要 Z 闭合')
    try { all.push(...points(piece.d)) } catch (error) { bad(error.message) }
  }
  if (Boolean(motif.main.motion) === Boolean(motif.accent.motion)) bad('要有而且只有一个部件会动')
  if (subpaths > 9) bad(`子路径 ${subpaths} 个，最多 9`)
  const far = Math.max(...all.map(([x, y]) => Math.hypot(x - 24, y - 24)))
  if (far > 17.6) bad(`离圆心 ${far.toFixed(1)}，最多 17.5`)
  const span = [0, 1].map((k) => Math.max(...all.map((p) => p[k])) - Math.min(...all.map((p) => p[k])))
  if (Math.max(...span) < 21.9) bad(`最长边 ${Math.max(...span).toFixed(1)}，至少 22`)
}

// 行业表里提到的图形都要有；短代码连号也不能画成一样。
if (!only) {
  for (const name of USED) if (!seen.has(name)) errors.push(`industries.mjs 用到没画的图形 ${name}`)
  const marks = new Set(Array.from({ length: 1000 }, (_, i) => companyMark({ code: String(600000 + i), venue: 'XSHG', industry: '医药制造业' })))
  if (marks.size < 998) errors.push(`一千个连号代码只画出 ${marks.size} 种`)
  if (companyMark({ code: '1' }) !== companyMark({ code: '1' })) errors.push('同样的输入画出了不同的图')
}

const sheet = flag('--sheet')
if (sheet) {
  const colors = [[oklch(0.36, 0.09, 250), oklch(0.97, 0.02, 250), oklch(0.8, 0.14, 60)], [oklch(0.93, 0.04, 150), oklch(0.38, 0.12, 150), oklch(0.58, 0.17, 30)]]
  const draw = (m, size, [ground, main, accent]) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${ground}"/><path d="${m.main.d}" fill="${main}" fill-rule="evenodd"/><path d="${m.accent.d}" fill="${accent}" fill-rule="evenodd"/></svg>`
  const html = motifs.map((m) => `<figure>${draw(m, 72, colors[0])}${draw(m, 40, colors[1])}${draw(m, 16, colors[0])}<figcaption>${m.name}</figcaption></figure>`).join('')
  mkdirSync(dirname(resolve(sheet)), { recursive: true })
  writeFileSync(sheet, `<!doctype html><meta charset="utf-8"><style>body{background:#111;color:#aaa;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:12px;width:1240px}figure{margin:0;width:142px}</style>${html}`)
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`${motifs.length} 个图形，全部合格`)
