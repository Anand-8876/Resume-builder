// Building blocks the five templates share. Every function takes a
// normalized resume (see schema.js) and returns an HTML string. All user text
// goes through esc(); all URLs through safeUrl().

import { esc, safeUrl } from '../util.js'
import { formatRange, formatMonth, formatLongDate } from '../dates.js'

export { esc }

export function linkText(url) {
  return String(url).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '')
}

function hrefFor(kind, value) {
  if (kind === 'email') return `mailto:${value}`
  if (kind === 'phone') return `tel:${value.replace(/[^\d+]/g, '')}`
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return safeUrl(value)
  return `https://${value}`
}

/** Contact items in display order: [{ kind, html }]. */
export function contacts(b) {
  const out = []
  for (const kind of ['email', 'phone', 'location', 'linkedin', 'github', 'website']) {
    const v = b[kind]
    if (!v) continue
    const text = kind === 'linkedin' || kind === 'github' || kind === 'website' ? linkText(v) : v
    const href = kind === 'location' ? '' : hrefFor(kind, v)
    out.push({ kind, html: href ? `<a href="${esc(href)}">${esc(text)}</a>` : esc(text) })
  }
  return out
}

/** Contacts on one line with real text separators (ATS parsers read them). */
export function contactLine(b, sep = ' | ') {
  // Non-breaking spaces before the symbol, one normal space after it, so a
  // wrapped line never starts with a separator.
  const core = sep.trim()
  const lead = sep.length - sep.trimStart().length
  const glue = '\u00a0'.repeat(Math.max(1, lead)) + esc(core) + '\u00a0'.repeat(Math.max(0, lead - 1)) + ' '
  return contacts(b)
    .map((c) => `<span class="ci ci-${c.kind}">${c.html}</span>`)
    .join(`<span class="ci-sep">${glue}</span>`)
}

export function photo(b, cls = 'photo') {
  const src = safeUrl(b.photo)
  return src ? `<img class="${cls}" src="${esc(src)}" alt="">` : ''
}

export function section(key, title, body) {
  if (!body) return ''
  return `<section class="sec sec-${key}"><h2 class="sec-title">${esc(title)}</h2><div class="sec-body">${body}</div></section>`
}

export function bullets(list, cls = 'bullets') {
  return list.length ? `<ul class="${cls}">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''
}

function entry({ title, sub, date, loc, body = '' }) {
  return (
    `<div class="entry"><div class="entry-head">` +
    `<div class="entry-main">${title ? `<span class="entry-title">${title}</span>` : ''}${sub ? `<span class="entry-sub">${sub}</span>` : ''}</div>` +
    `<div class="entry-meta">${date ? `<span class="entry-date">${esc(date)}</span>` : ''}${loc ? `<span class="entry-loc">${esc(loc)}</span>` : ''}</div>` +
    `</div>${body}</div>`
  )
}

export function summary(d, title = 'Summary') {
  return d.summary ? section('summary', title, `<p class="summary">${esc(d.summary)}</p>`) : ''
}

/** order 'position' = Position / Company; 'company' = Company / Position. */
export function experience(d, { title = 'Experience', order = 'position' } = {}) {
  const body = d.experience
    .map((x) => {
      const [a, b] = order === 'company' ? [x.company, x.position] : [x.position, x.company]
      return entry({
        title: esc(a || b),
        sub: a ? esc(b) : '',
        date: formatRange(x.start, x.end, x.current),
        loc: x.location,
        body: bullets(x.bullets),
      })
    })
    .join('')
  return section('experience', title, body)
}

function gpaLabel(v) {
  if (/^(gpa|cgpa|grade|score|percentage)/i.test(v)) return ''
  if (/%\s*$/.test(v)) return 'Grade: '
  return /^\d+(\.\d+)?\s*(\/\s*\d+(\.\d+)?)?$/.test(v) ? 'GPA: ' : ''
}

export function education(d, { title = 'Education', order = 'degree' } = {}) {
  const body = d.education
    .map((x) => {
      const degree = [x.degree, x.field].filter(Boolean).join(x.degree && x.field ? ' in ' : '')
      const [a, b] = order === 'institution' ? [x.institution, degree] : [degree, x.institution]
      const extra = [x.gpa ? `<div class="edu-gpa">${gpaLabel(x.gpa)}${esc(x.gpa)}</div>` : '', bullets(x.details)].join('')
      return entry({
        title: esc(a || b),
        sub: a ? esc(b) : '',
        date: x.start && x.end ? formatRange(x.start, x.end) : formatMonth(x.end || x.start),
        loc: x.location,
        body: extra,
      })
    })
    .join('')
  return section('education', title, body)
}

export function projects(d, { title = 'Projects', techLabel = '' } = {}) {
  const body = d.projects
    .map((x) => {
      const link = safeUrl(x.link)
      const tech = x.technologies.length
        ? `<div class="tech">${techLabel ? `<span class="tech-label">${esc(techLabel)}</span> ` : ''}${esc(x.technologies.join(', '))}</div>`
        : ''
      return entry({
        title: esc(x.name),
        sub: link ? `<a href="${esc(/^[a-z]+:/i.test(link) ? link : `https://${link}`)}">${esc(linkText(link))}</a>` : '',
        date: formatRange(x.start, x.end, x.current),
        body: tech + bullets(x.bullets),
      })
    })
    .join('')
  return section('projects', title, body)
}

/** style 'rows' = "Category: a, b, c"; 'tags' = chips; 'list' = one item per line. */
export function skills(d, { title = 'Skills', style = 'rows' } = {}) {
  if (!d.skills.length) return ''
  let body
  if (style === 'tags') {
    body = d.skills
      .map(
        (g) =>
          `<div class="skill-group">${g.category ? `<div class="skill-cat">${esc(g.category)}</div>` : ''}<div class="tags">${g.items
            .map((s) => `<span class="tag">${esc(s)}</span>`)
            .join(' ')}</div></div>`,
      )
      .join('')
  } else if (style === 'list') {
    body = d.skills
      .map(
        (g) =>
          `<div class="skill-group">${g.category ? `<div class="skill-cat">${esc(g.category)}</div>` : ''}<ul class="skill-list">${g.items
            .map((s) => `<li>${esc(s)}</li>`)
            .join('')}</ul></div>`,
      )
      .join('')
  } else {
    body = d.skills
      .map((g) => `<div class="skill-row">${g.category ? `<span class="skill-cat">${esc(g.category)}:</span> ` : ''}${esc(g.items.join(', '))}</div>`)
      .join('')
  }
  return section('skills', title, body)
}

export function certifications(d, { title = 'Certifications', style = 'rows' } = {}) {
  if (!d.certifications.length) return ''
  const line = (c) => {
    const name = c.link ? `<a href="${esc(/^[a-z]+:/i.test(c.link) ? safeUrl(c.link) : `https://${c.link}`)}">${esc(c.name)}</a>` : esc(c.name)
    const rest = [c.issuer, formatMonth(c.date)].filter(Boolean).join(', ')
    return `<span class="cert-name">${name}</span>${rest ? `<span class="cert-meta">${style === 'list' ? '' : ' — '}${esc(rest)}</span>` : ''}`
  }
  return section('certifications', title, `<ul class="cert-list">${d.certifications.map((c) => `<li>${line(c)}</li>`).join('')}</ul>`)
}

export function languages(d, { title = 'Languages', style = 'inline' } = {}) {
  if (!d.languages.length) return ''
  const fmt = (l) => (l.level ? `${esc(l.language)} <span class="lang-level">(${esc(l.level)})</span>` : esc(l.language))
  if (style === 'list') return section('languages', title, `<ul class="lang-list">${d.languages.map((l) => `<li>${fmt(l)}</li>`).join('')}</ul>`)
  return section('languages', title, `<p class="lang-line">${d.languages.map(fmt).join(', ')}</p>`)
}

// ---------------------------------------------------------------- cover page

/** Generic cover-page content; each template positions and styles it. */
export function coverContent(d, { withPhoto = true, numbered = false } = {}) {
  const b = d.basics
  const c = d.coverPage
  const hl = c.highlights.slice(0, 4)
  return [
    withPhoto ? photo(b, 'cover-photo') : '',
    `<div class="cover-id">`,
    `<div class="cover-name">${esc(b.name || 'Your Name')}</div>`,
    b.title ? `<div class="cover-title">${esc(b.title)}</div>` : '',
    `</div>`,
    `<div class="cover-rule"></div>`,
    c.tagline ? `<p class="cover-tagline">${esc(c.tagline)}</p>` : '',
    hl.length
      ? `<ul class="cover-highlights">${hl
          .map((h, i) => `<li>${numbered ? `<span class="cover-num">${String(i + 1).padStart(2, '0')}</span>` : ''}<span class="cover-hl">${esc(h)}</span></li>`)
          .join('')}</ul>`
      : '',
    `<div class="cover-contact">${contacts(b)
      .map((x) => `<div class="ci ci-${x.kind}">${x.html}</div>`)
      .join('')}</div>`,
  ].join('')
}

// -------------------------------------------------------------- cover letter

/** Letter body under a template-specific letterhead. */
export function letterBody(d, { today } = {}) {
  const b = d.basics
  const L = d.coverLetter
  const date = L.date ? formatLongDate(L.date) : formatLongDate(today instanceof Date ? today : today ? String(today) : new Date())
  const to = [
    L.recipient,
    L.recipientTitle,
    L.company,
    ...L.address.split(/\r?\n/).map((s) => s.trim()),
  ].filter(Boolean)
  const greeting = L.greeting || `Dear ${L.recipient || 'Hiring Manager'},`
  const body = L.body.length
    ? L.body
    : [`[Cover letter body. Add coverLetter.body to your resume JSON${L.role ? ` for the ${L.role} role` : ''}.]`]
  return (
    `<div class="letter-meta"><div class="letter-date">${esc(date)}</div>` +
    (to.length ? `<div class="letter-to">${to.map(esc).join('<br>')}</div>` : '') +
    `</div>` +
    (L.role ? `<p class="letter-re"><span class="letter-re-label">Re:</span> ${esc(L.role)}${L.company ? ` at ${esc(L.company)}` : ''}</p>` : '') +
    `<p class="letter-greeting">${esc(greeting)}</p>` +
    `<div class="letter-text">${body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>` +
    `<div class="letter-sign"><p class="letter-closing">${esc(L.closing)}</p><p class="letter-name">${esc(b.name)}</p></div>`
  )
}
