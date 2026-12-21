// Editor state, autosave, import/export and PDF printing for the website.
//
// The editor keeps a "draft": the v2 resume shape from core/schema.js, but
// with list fields that are typed as text kept as text (skills, technologies,
// letter body), and blank entries kept so the user can fill them in. The core
// normalizes it on every render, so the draft never has to be valid.

import { normalize, isV1, renderHTML, resolveOptions, pageContentHeight, fitDocument } from '@/core/index.js'
import sample from '@/skill/resume-builder/examples/sample-resume.json'

const KEY = 'resume-builder:v2'
const V1_KEY = 'resumeData'

export const DEFAULT_SETTINGS = { template: 'modern', accent: '', paper: 'a4', coverOn: false, fitOn: true }

/** Any supported JSON (v2, v1 export, JSON Resume) -> editor draft. */
export function toDraft(raw) {
  const d = normalize(raw)
  return {
    ...d,
    skills: d.skills.map((g) => ({ category: g.category, items: g.items.join(', ') })),
    projects: d.projects.map((p) => ({ ...p, technologies: p.technologies.join(', ') })),
    coverLetter: { ...d.coverLetter, body: d.coverLetter.body.join('\n\n') },
  }
}

export function sampleDraft() {
  return toDraft(sample)
}

export function blankDraft() {
  const d = toDraft({})
  d.experience = [blank.experience()]
  d.education = [blank.education()]
  d.skills = [blank.skills()]
  return d
}

/** Empty entries for "Add" buttons. */
export const blank = {
  experience: () => ({ position: '', company: '', location: '', start: '', end: '', current: false, bullets: [''] }),
  education: () => ({ institution: '', degree: '', field: '', location: '', start: '', end: '', gpa: '', details: [] }),
  skills: () => ({ category: '', items: '' }),
  projects: () => ({ name: '', link: '', start: '', end: '', current: false, technologies: '', bullets: [''] }),
  certifications: () => ({ name: '', issuer: '', date: '', link: '' }),
  languages: () => ({ language: '', level: '' }),
}

/** Settings from a file's meta block, falling back to the current ones. */
export function settingsFromMeta(meta, current = DEFAULT_SETTINGS) {
  return {
    ...current,
    template: meta?.template || current.template,
    accent: meta?.accent || '',
    paper: meta?.paper || current.paper,
    coverOn: meta?.parts?.length ? meta.parts.includes('cover') : current.coverOn,
  }
}

// ------------------------------------------------------------------ storage

/** { draft, settings, job, isSample } from localStorage, a v1 save, or the sample. */
export function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved?.draft) {
      return {
        draft: toDraft(saved.draft),
        settings: { ...DEFAULT_SETTINGS, ...saved.settings },
        job: saved.job || { text: '', keywords: '' },
        isSample: !!saved.isSample,
      }
    }
    const v1 = JSON.parse(localStorage.getItem(V1_KEY) || 'null')
    if (v1?.data) return { draft: toDraft(v1.data), settings: DEFAULT_SETTINGS, job: { text: '', keywords: '' }, isSample: false, fromV1: true }
  } catch {
    // Corrupt storage: start over rather than crash.
  }
  return { draft: sampleDraft(), settings: DEFAULT_SETTINGS, job: { text: '', keywords: '' }, isSample: true }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt: Date.now() }))
    return true
  } catch {
    return false // quota (large photo) or private mode
  }
}

// ----------------------------------------------------------- import/export

export async function readJsonFile(file) {
  const text = await file.text()
  let raw
  try {
    raw = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('That JSON file is not a resume.')
  return { draft: toDraft(raw), meta: raw.meta, wasV1: isV1(raw) }
}

/** Clean v2 JSON for download, with the current look saved in meta. */
export function exportJson(draft, settings) {
  const d = normalize(draft)
  d.meta = {
    template: settings.template,
    paper: settings.paper,
    accent: settings.accent,
    parts: settings.coverOn ? ['cover', 'resume'] : ['resume'],
  }
  return JSON.stringify(d, null, 2)
}

export function downloadText(text, filename, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function fileStem(draft) {
  const name = (draft.basics?.name || 'resume').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
  return name || 'resume'
}

// ------------------------------------------------------------------- print

/**
 * Print parts through the browser's print dialog ("Save as PDF"). The page is
 * laid out in a hidden iframe first so the resume can be fitted to one page
 * exactly as in the preview.
 */
export function printParts(draft, settings, parts, title) {
  const opts = { template: settings.template, paper: settings.paper, accent: settings.accent || undefined, parts }
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:900px;height:1200px;border:0;visibility:hidden'
  document.body.appendChild(frame)
  const doc = frame.contentDocument
  doc.open()
  doc.write(renderHTML(draft, opts))
  doc.close()
  if (title) doc.title = title
  if (settings.fitOn && parts.includes('resume')) {
    fitDocument(doc, pageContentHeight(draft, opts, 'resume'))
  }
  const cleanup = () => setTimeout(() => frame.remove(), 500)
  frame.contentWindow.addEventListener('afterprint', cleanup, { once: true })
  const images = [...doc.images].filter((img) => !img.complete)
  Promise.all(images.map((img) => new Promise((r) => ((img.onload = r), (img.onerror = r))))).then(() => {
    frame.contentWindow.focus()
    frame.contentWindow.print()
    // Some browsers never fire afterprint; remove the frame eventually.
    setTimeout(() => frame.isConnected && frame.remove(), 120_000)
  })
}

export { resolveOptions }
