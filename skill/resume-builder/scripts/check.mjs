#!/usr/bin/env node
// Content and length checks for a resume JSON.
//
//   node check.mjs resume.json [--parts resume,letter] [--template modern]
//                  [--paper a4|letter] [--json] [--no-measure]
//
// Exit code 1 when there are errors, so agents can loop until it passes.

import { parseArgs } from 'node:util'
import { checkResume, estimatePages, fitScale } from './core/index.js'
import { findChrome } from './lib/chrome.mjs'
import { loadResume, list, measure, describeFill, resolveOptions, fail } from './lib/io.mjs'

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    parts: { type: 'string', short: 'p' },
    template: { type: 'string', short: 't' },
    paper: { type: 'string' },
    json: { type: 'boolean' },
    'no-measure': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (o.help) {
  console.log('Usage: node check.mjs <resume.json> [--parts resume,letter] [--template id] [--paper a4|letter] [--json] [--no-measure]')
  process.exit(0)
}

const { raw } = loadResume(positionals[0])
let resolved
try {
  resolved = resolveOptions(raw, { template: o.template, parts: list(o.parts), paper: o.paper })
} catch (e) {
  fail(e.message)
}
const { tpl, paper, parts } = resolved
const issues = checkResume(raw, { parts })

let fill = null
let method = 'estimate'
if (!o['no-measure'] && findChrome()) {
  fill = measure(raw, { template: tpl.id, paper, parts })
  if (fill) method = `measured in Chrome (${tpl.name}, ${paper.toUpperCase()})`
}
if (!fill) {
  const pages = estimatePages(raw)
  fill = [{ part: 'resume', heightMm: pages * 271, pageMm: 271, pages }]
}

const resumeFill = fill.find((f) => f.part === 'resume')
if (resumeFill && resumeFill.pages > 1) {
  const scale = fitScale(resumeFill.heightMm, resumeFill.pageMm)
  if (scale) {
    issues.push({
      level: 'info',
      where: 'length',
      message: `${describeFill(resumeFill)} render.mjs will scale it to about ${Math.round(scale * 100)}% to keep one page; cutting a weak bullet reads better.`,
    })
  } else {
    issues.push({
      level: 'warn',
      where: 'length',
      message: `Resume needs ${Math.ceil(resumeFill.pages)} pages (${Math.round(resumeFill.pages * 100)}% of a page). Shrinking may not be enough for one page: cut older roles and weaker bullets, or render with --no-fit for 2 pages.`,
    })
  }
}

if (o.json) {
  console.log(JSON.stringify({ issues, pages: fill, method }, null, 2))
} else {
  const icon = { error: 'ERROR', warn: 'WARN ', info: 'info ' }
  console.log(`Length (${method}):`)
  for (const f of fill) console.log(`  ${describeFill(f)}`)
  console.log('')
  if (!issues.length) console.log('No issues found.')
  for (const i of issues) console.log(`${icon[i.level]} ${i.where}: ${i.message}`)
  const n = (l) => issues.filter((i) => i.level === l).length
  console.log(`\n${n('error')} errors, ${n('warn')} warnings, ${n('info')} suggestions`)
}
process.exit(issues.some((i) => i.level === 'error') ? 1 : 0)
