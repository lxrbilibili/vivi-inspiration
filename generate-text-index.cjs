// Run from the repository root: node generate-text-index.cjs
// Commit text-index.html alongside every data.js change. No runtime JS required.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const source = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
const match = source.match(/^\s*window\.LIBRARY_DATA\s*=\s*([\s\S]*?);?\s*$/);
if (!match) throw new Error('Unexpected data.js format');
const data = JSON.parse(match[1].replace(/;\s*$/, ''));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const entries = [...data.entries].sort((a,b)=>Number(a.id)-Number(b.id));
const seen = new Set();
for (const e of entries) {
  if (!/^\d+$/.test(e.id) || seen.has(e.id)) throw new Error('Invalid or duplicate ID');
  seen.add(e.id);
  if (e.url && !/^https?:$/.test(new URL(e.url).protocol)) throw new Error('Unsafe URL');
}
const fields = [['visual','画面'],['use','参考'],['caution','边界']];
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VIVI Youth 灵感库 · 纯文字索引</title></head>
<body><header><h1>VIVI Youth 灵感库 · 纯文字索引</h1><p>共 ${entries.length} 条。按编号排列，可使用浏览器查找编号、分类或关键词。正文无需 JavaScript。</p><p><a href="index.html">返回视觉灵感库</a></p></header>
<nav aria-label="编号索引">${entries.map(e=>`<a href="#${esc(e.id)}">${esc(e.id)}</a>`).join(' · ')}</nav>
<main>${entries.map(e=>`<article id="${esc(e.id)}"><h2>${esc(e.id)} · ${esc(e.title)}</h2>
<p>分类：${esc((e.categories||[]).join(' / '))}</p>
<p>${e.url?`<a href="${esc(e.url)}">原帖：${esc(e.url)}</a> · `:''}<a href="index.html#${esc(e.id)}">查看现有卡片 ${esc(e.id)}</a></p>
${fields.filter(([key])=>e[key]!=null&&String(e[key]).trim()).map(([key,label])=>`<h3>${label}</h3><p>${esc(e[key]).replace(/\r?\n/g,'<br>')}</p>`).join('\n')}</article>`).join('\n')}</main>
</body></html>\n`;
const target = path.join(root, 'text-index.html');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target,'utf8') !== html) throw new Error('text-index.html is stale; run node generate-text-index.cjs');
} else fs.writeFileSync(target, html);
console.log(`${entries.length} entries; ${Buffer.byteLength(html)} bytes`);
