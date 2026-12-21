// node --test core/test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  normalize, isV1, parseMonth, formatMonth, formatRange, formatLongDate,
  renderHTML, TEMPLATE_IDS, matchJob, extractKeywords, DICTIONARY_SIZE,
  checkResume, fitScale, normFit, MIN_FIT,
} from '../index.js'

const V1 = {
  personalInfo: { fullName: 'Ravi Kumar', email: 'ravi@example.com', phone: '123', address: 'Delhi', linkedin: 'linkedin.com/in/ravi', website: '' },
  summary: 'Engineer.',
  experience: [{ id: 1, company: 'Acme', position: 'Dev', startDate: '2022-04', endDate: '', current: true, description: 'Built X\n- Shipped Y' }],
  education: [{ id: 1, school: 'IIT', degree: 'B.Tech', field: 'CS', startDate: '2018-07-01', endDate: '2022-05-31', gpa: '8.1' }],
  skills: ['React', 'Node.js'],
  projects: [{ id: 1, name: 'P', description: 'Did a thing', technologies: 'React, Firebase', link: 'p.dev' }],
}

test('dates are parsed and formatted as text, never via Date', () => {
  assert.equal(parseMonth('2023-04'), '2023-04')
  assert.equal(parseMonth('2023-04-01'), '2023-04')
  assert.equal(parseMonth('04/2023'), '2023-04')
  assert.equal(parseMonth('April 2023'), '2023-04')
  assert.equal(parseMonth('Present'), 'present')
  assert.equal(parseMonth('2019'), '2019')
  assert.equal(parseMonth('Summer 2020'), 'Summer 2020')
  // v1 bug: new Date('2023-04') showed March in time zones behind UTC.
  assert.equal(formatMonth('2023-04'), 'Apr 2023')
  assert.equal(formatMonth('2023-01-01'), 'Jan 2023')
  assert.equal(formatRange('2021-07', '', true), 'Jul 2021 – Present')
  assert.equal(formatRange('2021-07', '2021-07'), 'Jul 2021')
  assert.equal(formatLongDate('2026-12-21'), '21 December 2026')
})

test('v1 exports import into the v2 shape', () => {
  assert.ok(isV1(V1))
  const d = normalize(V1)
  assert.equal(d.basics.name, 'Ravi Kumar')
  assert.equal(d.basics.location, 'Delhi')
  assert.deepEqual(d.experience[0].bullets, ['Built X', 'Shipped Y'])
  assert.equal(d.experience[0].start, '2022-04')
  assert.equal(d.experience[0].current, true)
  assert.equal(d.education[0].institution, 'IIT')
  assert.equal(d.education[0].end, '2022-05')
  assert.deepEqual(d.skills, [{ category: '', items: ['React', 'Node.js'] }])
  assert.deepEqual(d.projects[0].technologies, ['React', 'Firebase'])
})

test('comma-separated skills and JSON Resume shapes import', () => {
  assert.deepEqual(normalize({ skills: 'A, B; C' }).skills, [{ category: '', items: ['A', 'B', 'C'] }])
  const jr = normalize({
    basics: { name: 'J', label: 'Dev', location: { city: 'Pune', countryCode: 'IN' }, profiles: [{ network: 'GitHub', url: 'github.com/j' }] },
    work: [{ name: 'Co', position: 'Dev', startDate: '2020-01-15', highlights: ['Did'] }],
    skills: [{ name: 'Web', keywords: ['React'] }],
  })
  assert.equal(jr.basics.title, 'Dev')
  assert.equal(jr.basics.location, 'Pune, IN')
  assert.equal(jr.basics.github, 'github.com/j')
  assert.equal(jr.experience[0].company, 'Co')
  assert.deepEqual(jr.skills, [{ category: 'Web', items: ['React'] }])
})

test('normalize is idempotent and rejects non-objects', () => {
  const once = normalize(V1)
  assert.deepEqual(normalize(once), once)
  assert.throws(() => normalize([]))
  assert.throws(() => normalize(null))
})

test('every template renders every part and escapes user text', () => {
  const evil = normalize({ ...V1, summary: '<script>alert(1)</script>', personalInfo: { ...V1.personalInfo, website: 'javascript:alert(1)' } })
  for (const t of TEMPLATE_IDS) {
    const html = renderHTML(evil, { template: t, parts: 'cover,resume,letter', today: '2026-12-21' })
    assert.ok(html.includes('part-cover') && html.includes('part-resume') && html.includes('part-letter'), t)
    assert.ok(!html.includes('<script>alert'), `${t} escapes text`)
    assert.ok(!/href="javascript:/i.test(html), `${t} blocks javascript: URLs`)
    assert.ok(html.includes('Ravi Kumar'), t)
  }
})

test('render options: paper, accent, parts order, fit', () => {
  const html = renderHTML(V1, { template: 'modern', paper: 'letter', accent: '#FF0000', parts: ['letter', 'resume'] })
  assert.ok(html.includes('size:letter'))
  assert.ok(html.includes('--accent:#ff0000'))
  assert.ok(html.indexOf('part-resume') < html.indexOf('part-letter'))
  assert.ok(renderHTML(V1, { accent: 'red' }).includes('--accent:#1f2937'), 'invalid accent falls back')
  assert.throws(() => renderHTML(V1, { template: 'nope' }), /Unknown template/)
  assert.equal(normFit(0.5), MIN_FIT)
  assert.equal(normFit('x'), 1)
  assert.equal(fitScale(250, 273), 1)
  assert.ok(fitScale(300, 273) < 0.91)
  assert.equal(fitScale(400, 273), null)
})

test('ATS matcher: aliases, whole words, implied skills', () => {
  assert.ok(DICTIONARY_SIZE > 100)
  const kw = extractKeywords('We use k8s, Node.js and Java. Go above and beyond. CI/CD a must.').map((k) => k.keyword)
  assert.ok(kw.includes('Kubernetes'))
  assert.ok(kw.includes('Node.js'))
  assert.ok(kw.includes('Java'))
  assert.ok(kw.includes('CI/CD'))
  assert.ok(!kw.includes('JavaScript'), 'Java does not match JavaScript')
  assert.ok(!kw.includes('Go'), '"Go above" at a sentence start is not the language')
  assert.ok(extractKeywords('Services in Go and Rust').some((k) => k.keyword === 'Go'))
  const r = matchJob(
    { experience: [{ position: 'Dev', bullets: ['Built APIs on PostgreSQL'] }], skills: ['Kubernetes'] },
    'Need SQL, Kubernetes and GraphQL.',
  )
  assert.deepEqual(r.missing.map((m) => m.keyword), ['GraphQL'])
  assert.ok(r.matched.find((m) => m.keyword === 'SQL').implied)
  assert.ok(r.score > 50 && r.score < 100)
  assert.ok(r.tips.some((t) => t.includes('Kubernetes')), 'skills-only tip')
})

test('content checks flag weak bullets and bad dates', () => {
  const issues = checkResume({
    basics: { name: 'A' },
    experience: [{ position: 'Dev', company: 'X', start: '2023-05', end: '2022-01', bullets: ['Responsible for the website', 'I built things'] }],
  })
  const msgs = issues.map((i) => i.message).join('\n')
  assert.match(msgs, /Weak opener "responsible for"/)
  assert.match(msgs, /first-person/)
  assert.match(msgs, /end date is before start date/)
  assert.equal(issues[0].level, 'error')
})
