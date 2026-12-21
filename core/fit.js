// Browser-side page fitting for a document made by renderHTML(). The website
// uses it on its preview iframe; it works on any live DOM with layout.

import { MIN_FIT } from './render.js'

const PX_TO_MM = 25.4 / 96
// Natural content height: ignore min-heights that fill a page (Creative).
const MEASURE_RULES = '.part:not(.part-cover) .part-body,.part:not(.part-cover) .part-body>*{min-height:0!important}'

function withMeasureCss(doc, fn) {
  const style = doc.createElement('style')
  style.textContent = MEASURE_RULES
  doc.head.appendChild(style)
  try {
    return fn()
  } finally {
    style.remove()
  }
}

/** Content height in mm of each part: { resume: 241.3, letter: 180.2 }. */
export function measureDocument(doc) {
  return withMeasureCss(doc, () => {
    const out = {}
    doc.querySelectorAll('.part').forEach((p) => {
      const body = p.querySelector('.part-body')
      if (body) out[p.dataset.part] = body.getBoundingClientRect().height * PX_TO_MM
    })
    return out
  })
}

/**
 * Scale the resume part so it fits on one page. pageMm is the usable page
 * height (pageContentHeight() in render.js). Leaves the best scale applied and
 * returns { fit, pages, tooLong, overMm }:
 *   fit      scale to pass to renderHTML({ fit }) for printing
 *   pages    pages the resume would take at full size
 *   tooLong  true when even MIN_FIT does not fit (fit is then 1)
 */
export function fitDocument(doc, pageMm, { min = MIN_FIT, margin = 0.99 } = {}) {
  const part = doc.querySelector('.part-resume')
  if (!part) return { fit: 1, pages: 0, tooLong: false, overMm: 0 }
  const body = part.querySelector('.part-body')
  const limit = pageMm * margin
  return withMeasureCss(doc, () => {
    const set = (f) => part.style.setProperty('--fit', String(f))
    const height = () => body.getBoundingClientRect().height * PX_TO_MM
    set(1)
    const natural = height()
    const pages = Math.round((natural / pageMm) * 100) / 100
    if (natural <= limit) return { fit: 1, pages, tooLong: false, overMm: 0 }
    set(min)
    const atMin = height()
    if (atMin > limit) {
      set(1)
      return { fit: 1, pages, tooLong: true, overMm: atMin - pageMm }
    }
    let lo = min
    let hi = 1
    while (hi - lo > 0.004) {
      const mid = (lo + hi) / 2
      set(mid)
      if (height() <= limit) lo = mid
      else hi = mid
    }
    const fit = Math.floor(lo * 1000) / 1000
    set(fit)
    return { fit, pages, tooLong: false, overMm: 0 }
  })
}
