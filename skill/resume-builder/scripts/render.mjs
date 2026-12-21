#!/usr/bin/env node
// Resume JSON -> HTML + PDF.
//
//   node render.mjs resume.json [--template modern] [--parts cover,resume,letter]
//                   [--paper a4|letter] [--accent #2563eb] [--out out.pdf]
//                   [--separate] [--html-only] [--no-measure] [--no-fit]
//   node render.mjs --list-templates
//
// The resume is kept to one page: if it runs over, it is scaled down just
// enough to fit (not below 85%). --no-fit allows more pages.

import { parseArgs } from 'node:util'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname, basename, extname, join } from 'node:path'
import { renderHTML, listTemplates, fitScale, MIN_FIT } from './core/index.js'
import { findChrome, printToPdf, NO_CHROME_HELP } from './lib/chrome.mjs'
import { loadResume, list, measure, describeFill, resolveOptions, fail } from './lib/io.mjs'

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    template: { type: 'string', short: 't' },
    parts: { type: 'string', short: 'p' },
    paper: { type: 'string' },
    accent: { type: 'string', short: 'a' },
    out: { type: 'string', short: 'o' },
    separate: { type: 'boolean' },
    'html-only': { type: 'boolean' },
    'no-measure': { type: 'boolean' },
    'no-fit': { type: 'boolean' },
    'list-templates': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (o.help) {
  console.log(`Usage: node render.mjs <resume.json> [options]
  --template, -t   classic | modern | minimal | elegant | creative (default: meta.template or classic)
  --parts, -p      comma list of cover,resume,letter (default: resume)
  --paper          a4 | letter (default: a4)
  --accent, -a     accent color, #rrggbb (default: the template's)
  --out, -o        output PDF path (default: <json name>-<template>.pdf next to the JSON)
  --separate       one PDF per part instead of one combined PDF
  --html-only      write HTML only, skip Chrome
  --no-measure     skip the page-fill report
  --no-fit         allow a multi-page resume instead of scaling it to one page
  --list-templates show templates and exit`)
  process.exit(0)
}

if (o['list-templates']) {
  for (const t of listTemplates()) {
    console.log(`${t.id.padEnd(9)} ${t.name.padEnd(9)} ${t.atsSafe ? 'ATS-safe ' : 'less ATS-safe'}  ${t.description}  (accent ${t.defaultAccent})`)
  }
  process.exit(0)
}

const { raw, path, dir } = loadResume(positionals[0])

let resolved
try {
  resolved = resolveOptions(raw, { template: o.template, parts: list(o.parts), paper: o.paper, accent: o.accent })
} catch (e) {
  fail(e.message)
}
const { tpl, paper, accent, parts } = resolved
if (parts.includes('letter') && !resolved.d.coverLetter.body.length) {
  console.error('Warning: coverLetter.body is empty; the letter will show a placeholder. Write the letter into the JSON first.')
}
if (o.accent && accent !== o.accent.toLowerCase()) console.error(`Warning: accent "${o.accent}" is not a #rgb or #rrggbb color; using ${accent}.`)

const outPdf = resolve(o.out || join(dir, `${basename(path, extname(path))}-${tpl.id}.pdf`))
mkdirSync(dirname(outPdf), { recursive: true })
const stem = outPdf.replace(/\.pdf$/i, '')

const jobs = o.separate ? parts.map((p) => ({ parts: [p], stem: `${stem}-${p}` })) : [{ parts, stem }]
const opts = { template: tpl.id, paper, accent }

const chrome = o['html-only'] ? '' : findChrome()
if (!o['html-only'] && !chrome) console.error(`Warning: ${NO_CHROME_HELP}`)

// Keep the resume on one page.
if (chrome && parts.includes('resume') && !o['no-fit']) {
  const at = (fit) => measure(raw, { ...opts, parts: ['resume'], fit })?.[0]
  const fits = (r) => r && r.pages <= 0.99 // small margin for print rounding
  let m = at(1)
  if (m && !fits(m)) {
    // Find the largest scale that fits: confirm the floor, then bisect.
    const full = m
    const floor = at(MIN_FIT)
    let lo = MIN_FIT
    let hi = 1
    m = floor
    if (fits(floor)) {
      const guess = fitScale(full.heightMm, full.pageMm) // linear estimate, conservative
      if (guess && guess > lo) {
        const g = at(guess)
        if (fits(g)) ((lo = guess), (m = g))
        else hi = guess
      }
      while (hi - lo > 0.01) {
        const mid = Math.round(((lo + hi) / 2) * 1000) / 1000
        const r = at(mid)
        if (fits(r)) ((lo = mid), (m = r))
        else hi = mid
      }
    }
    const scale = lo
    if (fits(m)) {
      opts.fit = scale
      console.log(`Fit: resume scaled to ${Math.round(scale * 100)}% to stay on one page.`)
    } else if (m) {
      const over = Math.max(1, Math.round((m.heightMm - m.pageMm) / (4.9 * MIN_FIT)))
      console.error(
        `Warning: the resume is too long for one page even at ${MIN_FIT * 100}% size (about ${over} lines over). ` +
          'Cut weaker bullets or older roles, or pass --no-fit to allow 2 pages.',
      )
    }
  }
}

console.log(`Template: ${tpl.name}${tpl.atsSafe ? '' : ' (less ATS-safe: two columns)'} · Paper: ${paper.toUpperCase()} · Accent: ${accent} · Parts: ${parts.join(', ')}`)
for (const job of jobs) {
  const html = `${job.stem}.html`
  writeFileSync(html, renderHTML(raw, { ...opts, parts: job.parts }))
  console.log(`HTML: ${html}`)
  if (chrome) {
    try {
      const pages = printToPdf(html, `${job.stem}.pdf`)
      console.log(`PDF:  ${job.stem}.pdf (${pages} page${pages === 1 ? '' : 's'})`)
    } catch (e) {
      fail(`PDF export failed: ${e.message}`)
    }
  }
}

if (chrome && !o['no-measure']) {
  const fill = measure(raw, { ...opts, parts })
  if (fill) for (const f of fill) console.log(describeFill(f))
}
if (parts.includes('cover')) {
  console.log('Note: leave the cover page off when uploading to online job portals; ATS software reads page one.')
}
