// Resume data format (v2) and import from v1 exports and JSON Resume.
//
// normalize() accepts any of those shapes and always returns a complete v2
// object, so templates never have to guard against missing fields. It is
// idempotent: normalize(normalize(x)) deep-equals normalize(x).

import { str, arr, pick, toLines, toItems, toParagraphs } from './util.js'
import { parseMonth } from './dates.js'

export const SCHEMA_VERSION = 2
export const PARTS = ['cover', 'resume', 'letter']
export const PAPERS = ['a4', 'letter']

/** An empty v2 resume, as the website form starts with. */
export function emptyResume() {
  return normalize({})
}

function location(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    // JSON Resume: { city, region, countryCode }
    return [value.city, value.region, value.country || value.countryCode].map(str).filter(Boolean).join(', ')
  }
  return str(value)
}

function profileUrl(profiles, network) {
  const p = arr(profiles).find((x) => x && str(x.network).toLowerCase() === network)
  return p ? pick(p, 'url', 'username') : ''
}

function basics(raw) {
  const v1 = raw.personalInfo && typeof raw.personalInfo === 'object' ? raw.personalInfo : null
  const b = raw.basics && typeof raw.basics === 'object' ? raw.basics : v1 || {}
  return {
    name: pick(b, 'name', 'fullName'),
    title: pick(b, 'title', 'label', 'headline', 'jobTitle'),
    email: pick(b, 'email'),
    phone: pick(b, 'phone'),
    location: location(b.location) || location(b.address),
    linkedin: pick(b, 'linkedin') || profileUrl(b.profiles, 'linkedin'),
    github: pick(b, 'github') || profileUrl(b.profiles, 'github'),
    website: pick(b, 'website', 'url', 'portfolio'),
    photo: pick(b, 'photo', 'image', 'picture'),
  }
}

function experience(list) {
  return arr(list)
    .filter((x) => x && typeof x === 'object')
    .map((x) => {
      const end = parseMonth(pick(x, 'end', 'endDate'))
      return {
        position: pick(x, 'position', 'title', 'role'),
        company: pick(x, 'company', 'organization', 'employer', 'name'),
        location: location(x.location),
        start: parseMonth(pick(x, 'start', 'startDate')),
        end: end === 'present' ? '' : end,
        current: x.current === true || end === 'present',
        bullets: toLines(x.bullets ?? x.highlights ?? x.description ?? x.summary),
      }
    })
    .filter((x) => x.position || x.company || x.bullets.length)
}

function education(list) {
  return arr(list)
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({
      institution: pick(x, 'institution', 'school', 'university', 'college'),
      degree: pick(x, 'degree', 'studyType'),
      field: pick(x, 'field', 'area', 'major'),
      location: location(x.location),
      start: parseMonth(pick(x, 'start', 'startDate')),
      end: parseMonth(pick(x, 'end', 'endDate')),
      gpa: pick(x, 'gpa', 'score', 'grade'),
      details: toLines(x.details ?? x.bullets ?? x.courses ?? x.highlights),
    }))
    .filter((x) => x.institution || x.degree)
}

function skills(value) {
  // v1: ["React", "Node"] or "React, Node"; v2: [{ category, items }];
  // JSON Resume: [{ name, keywords }]; also { Category: [items] }.
  if (typeof value === 'string') return value.trim() ? [{ category: '', items: toItems(value) }] : []
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value)
      .map(([category, items]) => ({ category: str(category), items: toItems(items) }))
      .filter((g) => g.items.length)
  }
  const list = arr(value)
  const loose = list.filter((x) => typeof x === 'string').flatMap(toItems)
  const groups = list
    .filter((x) => x && typeof x === 'object')
    .map((g) => ({
      category: pick(g, 'category', 'name', 'label'),
      items: toItems(g.items ?? g.keywords ?? g.skills),
    }))
    .filter((g) => g.items.length || g.category)
    .map((g) => (g.items.length ? g : { category: '', items: [g.category] }))
  return loose.length ? [{ category: '', items: loose }, ...groups] : groups
}

function projects(list) {
  return arr(list)
    .filter((x) => x && typeof x === 'object')
    .map((x) => {
      const end = parseMonth(pick(x, 'end', 'endDate'))
      return {
        name: pick(x, 'name', 'title'),
        link: pick(x, 'link', 'url'),
        start: parseMonth(pick(x, 'start', 'startDate')),
        end: end === 'present' ? '' : end,
        current: x.current === true || end === 'present',
        technologies: toItems(x.technologies ?? x.keywords ?? x.tech),
        bullets: toLines(x.bullets ?? x.highlights ?? x.description),
      }
    })
    .filter((x) => x.name || x.bullets.length)
}

function certifications(list) {
  return arr(list)
    .map((x) =>
      typeof x === 'string'
        ? { name: x.trim(), issuer: '', date: '', link: '' }
        : x && typeof x === 'object'
          ? { name: pick(x, 'name', 'title'), issuer: pick(x, 'issuer', 'authority', 'by'), date: parseMonth(pick(x, 'date')), link: pick(x, 'link', 'url') }
          : null,
    )
    .filter((x) => x && x.name)
}

function languages(list) {
  if (typeof list === 'string') list = toItems(list)
  return arr(list)
    .map((x) =>
      typeof x === 'string'
        ? { language: x.trim(), level: '' }
        : x && typeof x === 'object'
          ? { language: pick(x, 'language', 'name'), level: pick(x, 'level', 'fluency', 'proficiency') }
          : null,
    )
    .filter((x) => x && x.language)
}

function coverPage(raw) {
  const c = raw && typeof raw === 'object' ? raw : {}
  return {
    tagline: pick(c, 'tagline', 'headline'),
    highlights: toLines(c.highlights),
  }
}

function coverLetter(raw) {
  const c = raw && typeof raw === 'object' ? raw : {}
  return {
    recipient: pick(c, 'recipient', 'hiringManager', 'to'),
    recipientTitle: pick(c, 'recipientTitle'),
    company: pick(c, 'company'),
    address: pick(c, 'address'),
    role: pick(c, 'role', 'position', 'jobTitle'),
    date: pick(c, 'date'),
    greeting: pick(c, 'greeting', 'salutation'),
    body: toParagraphs(c.body ?? c.paragraphs),
    closing: pick(c, 'closing') || 'Sincerely,',
  }
}

function meta(raw) {
  const m = raw && typeof raw === 'object' ? raw : {}
  const paper = str(m.paper).toLowerCase()
  return {
    template: str(m.template).toLowerCase(),
    accent: str(m.accent),
    paper: PAPERS.includes(paper) ? paper : '',
    parts: arr(m.parts).map((p) => str(p).toLowerCase()).filter((p) => PARTS.includes(p)),
  }
}

/** Any supported input shape -> complete v2 resume object. */
export function normalize(raw) {
  if (typeof raw === 'string') raw = JSON.parse(raw)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Resume data must be a JSON object')
  const b = basics(raw)
  return {
    version: SCHEMA_VERSION,
    basics: b,
    summary: str(raw.summary) || str(raw.basics?.summary) || str(raw.personalInfo?.summary),
    experience: experience(raw.experience ?? raw.work),
    education: education(raw.education),
    skills: skills(raw.skills),
    projects: projects(raw.projects),
    certifications: certifications(raw.certifications ?? raw.certificates),
    languages: languages(raw.languages),
    coverPage: coverPage(raw.coverPage),
    coverLetter: coverLetter(raw.coverLetter),
    meta: meta(raw.meta),
  }
}

/** True when the input looks like a v1 Resume-builder export. */
export function isV1(raw) {
  return !!(raw && typeof raw === 'object' && raw.personalInfo && !raw.basics)
}
