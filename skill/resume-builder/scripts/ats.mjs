#!/usr/bin/env node
// ATS keyword score of a resume against a job description.
//
//   node ats.mjs resume.json job.txt [--keywords "Kafka,Event sourcing"] [--json]
//   node ats.mjs resume.json -        (job description on stdin)

import { parseArgs } from 'node:util'
import { matchJob } from './core/index.js'
import { loadResume, readText, list, fail } from './lib/io.mjs'

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    keywords: { type: 'string', short: 'k' },
    json: { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (o.help || positionals.length < 2) {
  console.log('Usage: node ats.mjs <resume.json> <job.txt | -> [--keywords "extra,terms"] [--json]')
  process.exit(o.help ? 0 : 1)
}

const { raw } = loadResume(positionals[0])
const job = readText(positionals[1])
if (!job.trim()) fail('The job description is empty.')

const r = matchJob(raw, job, { extra: list(o.keywords) })

if (o.json) {
  console.log(JSON.stringify(r, null, 2))
  process.exit(0)
}

const bar = (n) => '#'.repeat(Math.round(n / 5)).padEnd(20, '.')
console.log(`ATS keyword score: ${r.score}/100  [${bar(r.score)}]`)
console.log(`${r.matched.length} of ${r.total} job keywords covered\n`)
if (r.matched.length) {
  console.log('Covered:')
  for (const m of r.matched) {
    const where = m.implied ? 'implied by a related skill' : m.sections.join(', ')
    console.log(`  + ${m.keyword}${m.count > 1 ? ` (x${m.count} in job)` : ''}  [${where}]`)
  }
}
if (r.missing.length) {
  console.log('\nMissing (add only if true for you):')
  for (const m of r.missing) console.log(`  - ${m.keyword}${m.count > 1 ? ` (x${m.count} in job)` : ''}`)
}
if (r.tips.length) {
  console.log('\nTips:')
  for (const t of r.tips) console.log(`  * ${t}`)
}
