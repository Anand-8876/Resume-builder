import { readFileSync, existsSync, statSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, dirname, extname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { renderHTML, pageContentHeight, resolveOptions } from '../core/index.js'
import { dumpDom } from './chrome.mjs'

export function fail(message, code = 1) {
  console.error(`Error: ${message}`)
  process.exit(code)
}

/** Read and parse a resume JSON file. Returns { raw, path, dir }. */
export function loadResume(file) {
  if (!file) fail('Give the path to a resume JSON file.')
  const path = resolve(file)
  if (!existsSync(path)) fail(`File not found: ${path}`)
  let raw
  try {
    raw = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  } catch (e) {
    fail(`${path} is not valid JSON: ${e.message}`)
  }
  inlinePhoto(raw, dirname(path))
  return { raw, path, dir: dirname(path) }
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' }

/** A local photo path becomes a data: URL so the HTML is self-contained. */
function inlinePhoto(raw, baseDir) {
  const holder = raw?.basics || raw?.personalInfo
  const key = holder && ['photo', 'image', 'picture'].find((k) => typeof holder[k] === 'string' && holder[k].trim())
  if (!key) return
  const value = holder[key].trim()
  if (/^(data:|https?:)/i.test(value)) return
  const p = resolve(baseDir, value.replace(/^file:\/\/\/?/i, ''))
  const mime = MIME[extname(p).toLowerCase()]
  if (!mime || !existsSync(p)) {
    console.error(`Warning: photo "${value}" not found or not an image; leaving it out.`)
    holder[key] = ''
    return
  }
  if (statSync(p).size > 5 * 1024 * 1024) {
    console.error('Warning: photo is over 5 MB; leaving it out. Use a smaller image.')
    holder[key] = ''
    return
  }
  holder[key] = `data:${mime};base64,${readFileSync(p).toString('base64')}`
}

/** Read text from a file path, or stdin when the path is "-". */
export function readText(file) {
  if (!file) return ''
  if (file === '-') return readFileSync(0, 'utf8')
  const p = resolve(file)
  if (!existsSync(p)) fail(`File not found: ${p}`)
  return readFileSync(p, 'utf8')
}

/** Parse "--parts cover,resume" style option values. */
export function list(value) {
  return value ? String(value).split(',').map((s) => s.trim()).filter(Boolean) : undefined
}

/**
 * Measure how much page each part fills, using Chrome's real layout.
 * Returns [{ part, heightMm, pageMm, pages }] or null when Chrome is missing.
 */
export function measure(raw, opts) {
  const dir = mkdtempSync(join(tmpdir(), 'resume-measure-'))
  try {
    const html = join(dir, 'measure.html')
    writeFileSync(html, renderHTML(raw, { ...opts, measure: true }))
    const dom = dumpDom(html)
    const m = dom.match(/data-measure="([^"]*)"/)
    if (!m) return null
    return m[1]
      .split(';')
      .filter(Boolean)
      .map((pair) => {
        const [part, mm] = pair.split(':')
        const pageMm = pageContentHeight(raw, opts, part)
        return { part, heightMm: +mm, pageMm, pages: Math.round((+mm / pageMm) * 100) / 100 }
      })
  } catch {
    return null
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true })
    } catch {}
  }
}

/** Human summary of a measurement, with a hint when a part barely spills over. */
export function describeFill({ part, heightMm, pageMm, pages }, lineMm = 4.9) {
  const full = Math.floor(pages)
  const restMm = heightMm - full * pageMm
  const label = { cover: 'Cover page', resume: 'Resume', letter: 'Cover letter' }[part] || part
  if (part === 'cover') return `${label}: 1 page`
  if (pages <= 1) return `${label}: fits on 1 page (${Math.round(pages * 100)}% full)`
  const lines = Math.max(1, Math.round(restMm / lineMm))
  const count = Math.ceil(pages)
  if (restMm / pageMm < 0.25) {
    return `${label}: ${count} pages — only about ${lines} line${lines === 1 ? '' : 's'} on page ${count}. Cut or tighten to save a page.`
  }
  return `${label}: ${count} pages (last page ${Math.round((restMm / pageMm) * 100)}% full)`
}

export { resolveOptions }
