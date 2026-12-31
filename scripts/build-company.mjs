// SPDX-License-Identifier: MIT
// 把 88 个行业图形导成资产：packages/static/svg/company/<图形>.svg 和总览 preview/company.html。
// 每个文件静动合一：`car.svg` 不动，`car.svg#live` 会动。生成文件不手改。
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { companyMark } from '../packages/company/src/index.mjs'
import { MOTIFS } from '../packages/company/src/motifs.mjs'

const out = 'packages/static/svg/company'
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const cards = Object.values(MOTIFS).map(({ name, zh }) => {
  writeFileSync(`${out}/${name}.svg`, companyMark({ code: name, motif: name }, { animated: 'live', title: zh }) + '\n')
  const row = [1, 2, 3].map((n) => companyMark({ code: `${name}${n}`, motif: name }, { size: 28 })).join('')
  return `<figure><img src="../${out}/${name}.svg" width="72" height="72" alt="">${row}<figcaption>${zh} ${name}</figcaption></figure>`
})
writeFileSync(
  'preview/company.html',
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>公司标记</title><style>body{margin:32px;background:#0e0e0e;color:#bbb;font:13px system-ui;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:20px}h1{grid-column:1/-1;font-size:20px;margin:0}figure{margin:0;display:flex;flex-wrap:wrap;gap:6px;align-items:end}figcaption{width:100%}</style><h1>公司标记：88 个行业图形，移上去会动</h1>${cards.join('')}<script>for(const f of document.querySelectorAll('figure')){const i=f.querySelector('img'),s=i.getAttribute('src');f.onpointerenter=()=>{i.src=s+'#live'};f.onpointerleave=()=>{i.src=s}}</script></html>\n`,
)
console.log(`导出 ${cards.length} 个`)
