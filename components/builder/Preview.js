'use client'

// Live preview: the exact HTML the PDF is printed from, written into a
// same-origin iframe and scaled to the pane width. When "one page" is on, the
// resume is fitted in the iframe itself, so what you see is what prints.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fitDocument, measureDocument } from '@/core/index.js'

const FRAME_W = 880 // wider than a US Letter page (816px) plus shadow

export default function Preview({ html, pageMm, fitOn, onLayout }) {
  const frame = useRef(null)
  const wrap = useRef(null)
  const [scale, setScale] = useState(0.7)
  const [height, setHeight] = useState(1200)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / FRAME_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const win = frame.current?.contentWindow
    const doc = frame.current?.contentDocument
    if (!doc || !win) return
    doc.open()
    doc.write(html)
    doc.close()
    let cancelled = false
    const settle = () => {
      if (cancelled) return
      const fit = fitOn && doc.querySelector('.part-resume') ? fitDocument(doc, pageMm.resume) : null
      const heights = measureDocument(doc)
      setHeight(doc.documentElement.scrollHeight)
      onLayout?.({ fit, heights })
    }
    const pending = [...doc.images].filter((img) => !img.complete)
    if (pending.length) Promise.all(pending.map((img) => new Promise((r) => ((img.onload = r), (img.onerror = r))))).then(settle)
    else settle()
    return () => {
      cancelled = true
    }
    // onLayout is a callback from the parent; re-running on its identity would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, fitOn, pageMm.resume])

  return (
    <div ref={wrap} className="w-full">
      <div style={{ height: height * scale }} className="relative mx-auto overflow-hidden" aria-live="off">
        <iframe
          ref={frame}
          title="Document preview"
          className="absolute left-1/2 top-0 border-0"
          style={{ width: FRAME_W, height, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}
          tabIndex={-1}
        />
      </div>
    </div>
  )
}
