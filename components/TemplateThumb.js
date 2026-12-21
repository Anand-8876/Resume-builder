'use client'

// A live, scaled-down render of a template with the sample resume.

import { useMemo } from 'react'
import { renderHTML } from '@/core/index.js'
import sample from '@/skill/resume-builder/examples/sample-resume.json'

// Page width in CSS px at 96 dpi (A4) and the thumbnail width.
const PAGE_W = 794
const PAGE_H = 1123

export default function TemplateThumb({ id, part = 'resume', width = 260 }) {
  const html = useMemo(() => {
    const doc = renderHTML(sample, { template: id, parts: [part], paper: 'a4' })
    // Thumbnails show the page alone: no gray screen background or gaps.
    return doc.replace(
      '</style>',
      'html,body{background:#fff!important;padding:0!important;overflow:hidden}.part{margin:0!important;box-shadow:none!important}</style>',
    )
  }, [id, part])
  const scale = width / PAGE_W
  return (
    <div className="relative overflow-hidden bg-white" style={{ width, height: PAGE_H * scale }}>
      <iframe
        title={`${id} ${part} preview`}
        srcDoc={html}
        tabIndex={-1}
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})` }}
      />
    </div>
  )
}
