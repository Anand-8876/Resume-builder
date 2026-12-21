// Turns resume data into one self-contained HTML document. The same HTML is
// printed to PDF by the skill (headless Chrome) and shown in the website's
// preview iframe, so the preview matches the PDF.

import { normalize, PARTS } from './schema.js'
import { normAccent, esc } from './util.js'
import { getTemplate } from './templates/index.js'

export const PAPER_SIZES = {
  a4: { w: 210, h: 297, css: 'A4' },
  letter: { w: 215.9, h: 279.4, css: 'letter' },
}

function baseCss(paper, tpl, fit = 1) {
  const P = PAPER_SIZES[paper]
  const [rt, rs] = tpl.margins?.resume ?? [13, 15]
  const [lt, ls] = tpl.margins?.letter ?? [18, 22]
  return `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{font-size:10pt;line-height:1.35;color:#1f2328;background:#fff}
a{color:inherit;text-decoration:none}
img{display:block}
ul{list-style:none}
.bullets{padding-left:1.15em}
.bullets li{list-style:disc;margin-top:1.5pt;break-inside:avoid}
.bullets li::marker{color:var(--accent)}
.sec-title,.entry-head{break-after:avoid}
.entry-head{display:flex;justify-content:space-between;gap:10pt;align-items:baseline}
.entry-main{min-width:0}
.entry-meta{text-align:right;white-space:nowrap;flex:none}
.entry-meta span{display:block}
.part{--page-w:${P.w}mm;--page-h:${P.h}mm;position:relative}
.part-resume{page:resume;--m-top:${rt}mm;--m-side:${rs}mm;--fit:${fit}}
.part-resume .part-body{zoom:var(--fit)}
.part-letter{page:letter;--m-top:${lt}mm;--m-side:${ls}mm}
.part-cover{page:cover;--m-top:0mm;--m-side:0mm;height:var(--page-h);overflow:hidden}
.part-cover .part-body{height:100%}
.part+.part{break-before:page}
@page{size:${P.css};margin:0}
@page resume{size:${P.css};margin:${rt}mm ${rs}mm}
@page letter{size:${P.css};margin:${lt}mm ${ls}mm}
@page cover{size:${P.css};margin:0}
.letter-meta{margin:18pt 0 14pt}
.letter-date{margin-bottom:12pt}
.letter-re{font-weight:600;margin-bottom:12pt}
.letter-greeting{margin-bottom:9pt}
.letter-text p{margin-bottom:9pt;text-align:left}
.letter-sign{margin-top:16pt;break-inside:avoid}
.letter-name{margin-top:22pt;font-weight:600}
.part-letter{font-size:10.5pt;line-height:1.5}
@media screen{
  html{background:#d4d7dd}
  body{background:transparent;padding:24px 0}
  .part{width:var(--page-w);min-height:var(--page-h);margin:0 auto 24px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18),0 8px 24px rgba(0,0,0,.08);padding:var(--m-top) var(--m-side)}
}
`
}

function normParts(parts) {
  const list = (Array.isArray(parts) ? parts : String(parts || '').split(','))
    .map((p) => String(p).trim().toLowerCase())
    .filter((p) => PARTS.includes(p))
  // Keep the canonical order: cover page, resume, letter.
  const set = new Set(list)
  const out = PARTS.filter((p) => set.has(p))
  return out.length ? out : ['resume']
}

/** Smallest scale auto-fit may use: 10pt body text stays at 8.5pt or larger. */
export const MIN_FIT = 0.85

/** Resume scale factor in [MIN_FIT, 1]; anything else means 1. */
export function normFit(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n >= 1) return 1
  return Math.max(MIN_FIT, Math.round(n * 1000) / 1000)
}

/** Resolve options against the data's meta block and template defaults. */
export function resolveOptions(data, opts = {}) {
  const d = normalize(data)
  const tpl = getTemplate(opts.template || d.meta.template || 'classic')
  const paperIn = String(opts.paper || d.meta.paper || 'a4').toLowerCase().replace(/^us-?/, '')
  const paper = PAPER_SIZES[paperIn] ? paperIn : 'a4'
  const accent = normAccent(opts.accent) || normAccent(d.meta.accent) || tpl.defaultAccent
  const parts = normParts(opts.parts || (d.meta.parts.length ? d.meta.parts : ['resume']))
  return { d, tpl, paper, accent, parts }
}

// Script used by the skill's page check: writes each part's content height
// (in mm) to <html data-measure="resume:241.3;letter:180.0">.
const MEASURE_CSS = `<style>.part:not(.part-cover) .part-body,.part:not(.part-cover) .part-body>*{min-height:0!important}</style>`
const MEASURE_SCRIPT = `<script>(function(){function run(){var out=[];document.querySelectorAll('.part').forEach(function(p){var b=p.querySelector('.part-body');var px=b?b.getBoundingClientRect().height:0;out.push(p.dataset.part+':'+(px*25.4/96).toFixed(1));});document.documentElement.setAttribute('data-measure',out.join(';'));}if(document.readyState==='complete')run();else window.addEventListener('load',run);})();</script>`

/**
 * Render a complete HTML document.
 * opts: { template, parts: ['cover','resume','letter'] | 'cover,resume', paper: 'a4'|'letter',
 *         accent: '#rrggbb', today: Date|'YYYY-MM-DD', measure: bool,
 *         fit: 0.85-1 (scales the resume part down to fit one page; see fitScale) }
 */
export function renderHTML(data, opts = {}) {
  const { d, tpl, paper, accent, parts } = resolveOptions(data, opts)
  const body = parts
    .map((p) => {
      const inner = p === 'letter' ? tpl.letter(d, { today: opts.today }) : tpl[p](d)
      return `<div class="part part-${p} tpl-${tpl.id}" data-part="${p}"><div class="part-body">${inner}</div></div>`
    })
    .join('\n')
  const title = [d.basics.name || 'Resume', parts.includes('resume') ? 'Resume' : parts.includes('letter') ? 'Cover Letter' : 'Cover Page'].join(' – ')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>:root{--accent:${accent}}${baseCss(paper, tpl, normFit(opts.fit))}${tpl.css}</style>
</head>
<body>
${body}
${opts.measure ? MEASURE_CSS + MEASURE_SCRIPT : ''}
</body>
</html>`
}

/** Usable page content height in mm for a part, for page-fill estimates. */
export function pageContentHeight(data, opts, part) {
  const { tpl, paper } = resolveOptions(data, opts)
  const h = PAPER_SIZES[paper].h
  if (part === 'cover') return h
  const [top] = tpl.margins?.[part] ?? (part === 'letter' ? [18] : [13])
  return h - 2 * top
}

/**
 * Scale needed to bring a measured resume onto one page, or null when even
 * MIN_FIT is not enough. heightMm is the content height at scale `current`.
 * Shrinking also widens lines, so the real height drops a bit faster than the
 * scale: this estimate is conservative.
 */
export function fitScale(heightMm, pageMm, current = 1) {
  const natural = heightMm / current
  if (natural <= pageMm) return 1
  const need = Math.floor((pageMm / natural) * 0.995 * 1000) / 1000
  return need >= MIN_FIT ? need : null
}
