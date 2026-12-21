// Content checks for resume writing quality. Returns a list of issues; the
// skill's check.mjs prints them and adds a real page count from Chrome.

import { normalize } from './schema.js'
import { sortKey } from './dates.js'
import { wordCount } from './util.js'

const WEAK_OPENERS = [
  'responsible for', 'worked on', 'worked with', 'working on', 'helped', 'helping', 'assisted', 'assisting',
  'participated in', 'involved in', 'was involved', 'tasked with', 'duties included', 'in charge of',
  'handled', 'did', 'was', 'were', 'i', 'my', 'we', 'our', 'utilized', 'tried', 'learned', 'got',
]
const BUZZWORDS = [
  'hardworking', 'hard-working', 'team player', 'go-getter', 'detail-oriented', 'detail oriented', 'synergy',
  'results-driven', 'results driven', 'self-starter', 'self starter', 'think outside the box', 'dynamic',
  'passionate', 'motivated', 'proven track record', 'best of breed', 'rockstar', 'ninja', 'guru',
]
const HAS_NUMBER = /\d|%|[$₹€£]|\b(one|two|three|four|five|six|seven|eight|nine|ten|twice|double[sd]?|half|dozens?|hundreds?|thousands?|millions?)\b/i
const PRONOUN = /\b(I|me|my|mine|we|our)\b/

function opener(text) {
  const t = text.toLowerCase().replace(/^[^a-z]+/, '')
  return WEAK_OPENERS.find((w) => t === w || t.startsWith(w + ' ')) || ''
}

function firstWord(text) {
  return (text.toLowerCase().match(/[a-z][a-z-]*/) || [''])[0]
}

/**
 * Check resume content. Each issue: { level: 'error'|'warn'|'info', where, message }.
 * opts.parts: parts that will be rendered (cover letter checks run only when
 * 'letter' is included, cover page checks only when 'cover' is).
 */
export function checkResume(data, { parts = ['resume'] } = {}) {
  const d = normalize(data)
  const issues = []
  const add = (level, where, message) => issues.push({ level, where, message })

  // Header
  if (!d.basics.name) add('error', 'basics.name', 'Name is missing.')
  if (!d.basics.email) add('warn', 'basics.email', 'Email is missing.')
  if (!d.basics.phone) add('info', 'basics.phone', 'Phone number is missing.')
  if (!d.basics.title) add('info', 'basics.title', 'No headline title (for example "Backend Engineer").')
  if (d.basics.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.basics.email)) add('warn', 'basics.email', `Email "${d.basics.email}" does not look valid.`)

  // Summary
  if (!d.summary) add('info', 'summary', 'No summary. Two or three lines tailored to the target role help recruiters.')
  else {
    const wc = wordCount(d.summary)
    if (wc > 75) add('warn', 'summary', `Summary is ${wc} words; keep it under about 60.`)
    if (PRONOUN.test(d.summary)) add('info', 'summary', 'Summary uses first person ("I", "my"); resumes usually drop pronouns.')
  }

  if (!d.experience.length && !d.projects.length) add('warn', 'experience', 'No experience or projects.')
  if (!d.skills.length) add('warn', 'skills', 'No skills listed.')
  if (!d.education.length) add('info', 'education', 'No education listed.')

  // Bullets everywhere
  const allBullets = []
  d.experience.forEach((x, i) => x.bullets.forEach((b, j) => allBullets.push([`experience[${i}].bullets[${j}]`, b])))
  d.projects.forEach((x, i) => x.bullets.forEach((b, j) => allBullets.push([`projects[${i}].bullets[${j}]`, b])))

  let withNumbers = 0
  for (const [where, b] of allBullets) {
    const weak = opener(b)
    if (weak) add('warn', where, `Weak opener "${weak}": start with an action verb (Built, Led, Cut, Shipped). "${b.slice(0, 70)}"`)
    if (PRONOUN.test(b)) add('warn', where, `Uses a first-person pronoun: "${b.slice(0, 70)}"`)
    const wc = wordCount(b)
    if (wc > 32 || b.length > 230) add('warn', where, `Long bullet (${wc} words); aim for one or two lines.`)
    else if (wc < 5) add('info', where, `Very short bullet: "${b}"`)
    if (HAS_NUMBER.test(b)) withNumbers++
    else add('info', where, `No number. Add a real metric if there is one (users, %, time saved, size). "${b.slice(0, 70)}"`)
    const buzz = BUZZWORDS.find((w) => b.toLowerCase().includes(w))
    if (buzz) add('info', where, `Buzzword "${buzz}"; show it with a result instead.`)
  }
  if (allBullets.length >= 4 && withNumbers / allBullets.length < 0.4) {
    add('warn', 'bullets', `Only ${withNumbers} of ${allBullets.length} bullets have numbers. Aim for at least half.`)
  }

  // Repeated opening verbs
  const verbs = {}
  for (const [, b] of allBullets) {
    const w = firstWord(b)
    if (w) verbs[w] = (verbs[w] || 0) + 1
  }
  for (const [w, n] of Object.entries(verbs)) {
    if (n >= 3) add('info', 'bullets', `${n} bullets start with "${w}". Vary the verbs.`)
  }

  const summaryBuzz = BUZZWORDS.find((w) => d.summary.toLowerCase().includes(w))
  if (summaryBuzz) add('info', 'summary', `Buzzword "${summaryBuzz}"; replace it with evidence.`)

  // Dates
  d.experience.forEach((x, i) => {
    const label = x.position || x.company || `#${i + 1}`
    if (!x.start) add('warn', `experience[${i}].start`, `${label}: start date is missing.`)
    if (!x.end && !x.current) add('warn', `experience[${i}].end`, `${label}: end date is missing (or set "current": true).`)
    if (x.start && x.end && sortKey(x.end) && sortKey(x.start) > sortKey(x.end)) add('error', `experience[${i}]`, `${label}: end date is before start date.`)
    if (!x.bullets.length) add('warn', `experience[${i}].bullets`, `${label}: no bullets.`)
    if (x.bullets.length > 6) add('info', `experience[${i}].bullets`, `${label}: ${x.bullets.length} bullets; 3–5 of the strongest usually read better.`)
  })
  d.education.forEach((x, i) => {
    if (!x.end && !x.start) add('info', `education[${i}].end`, `${x.institution || x.degree}: no graduation date.`)
  })
  const keys = d.experience.map((x) => sortKey(x.current ? 'present' : x.end || x.start)).filter(Boolean)
  if (keys.some((k, i) => i > 0 && k > keys[i - 1])) add('info', 'experience', 'Experience is not in reverse-chronological order (newest first).')

  // Cover page
  if (parts.includes('cover')) {
    if (!d.coverPage.tagline) add('warn', 'coverPage.tagline', 'Cover page has no tagline.')
    if (!d.coverPage.highlights.length) add('info', 'coverPage.highlights', 'Cover page has no highlights (up to 4).')
    if (d.coverPage.highlights.length > 4) add('warn', 'coverPage.highlights', `Cover page shows 4 highlights; ${d.coverPage.highlights.length - 4} will be left out.`)
    add('info', 'coverPage', 'Leave the cover page off for online job portals: ATS software reads page one.')
  }

  // Cover letter
  if (parts.includes('letter')) {
    const L = d.coverLetter
    if (!L.body.length) add('error', 'coverLetter.body', 'Cover letter body is empty.')
    const wc = L.body.reduce((n, p) => n + wordCount(p), 0)
    if (wc > 400) add('warn', 'coverLetter.body', `Cover letter is ${wc} words; keep it under about 350.`)
    if (L.body.length && wc < 120) add('info', 'coverLetter.body', `Cover letter is only ${wc} words.`)
    if (!L.company) add('warn', 'coverLetter.company', 'Cover letter has no company name.')
    if (!L.role) add('info', 'coverLetter.role', 'Cover letter has no role.')
  }

  const order = { error: 0, warn: 1, info: 2 }
  return issues.sort((a, b) => order[a.level] - order[b.level])
}

/**
 * Rough page estimate without a browser, in pages (e.g. 1.15). Deliberately
 * errs high; the skill measures the real layout with Chrome when it can.
 */
export function estimatePages(data) {
  const d = normalize(data)
  const CPL = 95 // characters per full-width line at 10pt on A4
  const LPP = 54 // lines per page after margins
  const lines = (text, width = CPL) => Math.max(1, Math.ceil(String(text).length / width))
  let n = 4 // header
  const sections = [d.summary, d.experience.length, d.education.length, d.skills.length, d.projects.length, d.certifications.length, d.languages.length]
  n += sections.filter(Boolean).length * 1.8
  if (d.summary) n += lines(d.summary)
  for (const x of [...d.experience, ...d.projects]) {
    n += 1.6 + (x.technologies?.length ? 1 : 0)
    for (const b of x.bullets) n += lines(b, CPL - 4) + 0.1
  }
  for (const x of d.education) n += 1.8 + (x.gpa ? 1 : 0) + x.details.reduce((s, b) => s + lines(b, CPL - 4), 0)
  for (const g of d.skills) n += lines(`${g.category}: ${g.items.join(', ')}`)
  n += d.certifications.length
  if (d.languages.length) n += 1
  return Math.round((n / LPP) * 100) / 100
}
