'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  FileText, Download, Upload, ChevronDown, Check, AlertTriangle, Lightbulb, RotateCcw, FilePlus2, Sparkles, Eye, Pencil, Loader2, Info,
} from 'lucide-react'
import { renderHTML, listTemplates, pageContentHeight, checkResume, getTemplate } from '@/core/index.js'
import {
  loadSaved, save, readJsonFile, exportJson, downloadText, fileStem, printParts, sampleDraft, blankDraft, settingsFromMeta, DEFAULT_SETTINGS,
} from '@/lib/resume-store'
import { Button, Switch, cx } from '@/components/ui'
import {
  BasicsSection, SummarySection, ExperienceSection, ProjectsSection, EducationSection, SkillsSection, CertificationsSection, LanguagesSection,
} from './ResumeForm'
import { CoverPageForm, CoverLetterForm, JobMatch, PhotoField } from './ExtraForms'
import Preview from './Preview'

const TABS = [
  { id: 'resume', label: 'Resume' },
  { id: 'cover', label: 'Cover page' },
  { id: 'letter', label: 'Cover letter' },
  { id: 'job', label: 'Job match' },
]
const PREVIEW_PARTS = { resume: ['resume'], cover: ['cover'], letter: ['letter'], job: ['resume'] }
const SWATCHES = ['#1f2937', '#2563eb', '#0f766e', '#7c3aed', '#be123c', '#b45309', '#8a6a3f', '#1e4d5c']
const TEMPLATES = listTemplates()

function useDebounced(value, ms) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

function useClickOutside(ref, onOutside, active) {
  useEffect(() => {
    if (!active) return
    const h = (e) => ref.current && !ref.current.contains(e.target) && onOutside()
    const k = (e) => e.key === 'Escape' && onOutside()
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [ref, onOutside, active])
}

function Menu({ label, icon, children, variant = 'secondary' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)
  return (
    <div ref={ref} className="relative">
      <Button variant={variant} onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu">
        {icon}
        {label}
        <ChevronDown className="size-3.5 opacity-70" />
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1.5 w-72 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg" onClick={close}>
          {children}
        </div>
      )}
    </div>
  )
}

function MenuItem({ icon, title, description, onClick, disabled }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-start gap-3 px-3 py-2 text-left hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
    >
      <span className="mt-0.5 text-slate-500">{icon}</span>
      <span>
        <span className="block text-sm font-medium text-slate-900">{title}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </button>
  )
}

function Suggestions({ draft }) {
  const [open, setOpen] = useState(false)
  const issues = useMemo(() => checkResume(draft, { parts: ['resume'] }), [draft])
  const important = issues.filter((i) => i.level !== 'info')
  if (!issues.length) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <Check className="size-4" /> No writing issues found.
      </div>
    )
  }
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-4 py-3 text-left" aria-expanded={open}>
        <Lightbulb className="size-4 text-amber-500" />
        <span className="flex-1 text-sm font-semibold text-slate-900">
          Writing suggestions{' '}
          <span className="font-normal text-slate-500">
            ({important.length} to fix, {issues.length - important.length} ideas)
          </span>
        </span>
        <ChevronDown className={cx('size-4 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="max-h-72 space-y-1.5 overflow-y-auto border-t border-slate-100 px-4 py-3">
          {issues.map((i, n) => (
            <li key={n} className="flex gap-2 text-xs leading-relaxed text-slate-700">
              {i.level === 'info' ? (
                <Info className="mt-0.5 size-3.5 flex-none text-slate-400" />
              ) : (
                <AlertTriangle className={cx('mt-0.5 size-3.5 flex-none', i.level === 'error' ? 'text-red-500' : 'text-amber-500')} />
              )}
              <span>{i.message}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function FitStatus({ layout, fitOn, pageMm }) {
  if (!layout) return null
  if (fitOn && layout.fit) {
    const f = layout.fit
    if (f.tooLong) {
      const lines = Math.max(1, Math.round(f.overMm / 4.2))
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
          <AlertTriangle className="size-3.5" /> Too long for one page: cut about {lines} line{lines === 1 ? '' : 's'}
        </span>
      )
    }
    if (f.fit < 1)
      return (
        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
          <Check className="size-3.5 text-green-600" /> Scaled to {Math.round(f.fit * 100)}% to fit one page
        </span>
      )
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
        <Check className="size-3.5 text-green-600" /> Fits on one page
      </span>
    )
  }
  const h = layout.heights?.resume
  if (!h) return null
  const pages = Math.ceil(h / pageMm - 0.01)
  return <span className="text-xs text-slate-600">{pages} page{pages === 1 ? '' : 's'}</span>
}

export default function Builder() {
  const [ready, setReady] = useState(false)
  const [draft, setDraft] = useState(null)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [job, setJob] = useState({ text: '', keywords: '' })
  const [isSample, setIsSample] = useState(false)
  const [tab, setTab] = useState('resume')
  const [mobileView, setMobileView] = useState('edit')
  const [layout, setLayout] = useState(null)
  const [saveState, setSaveState] = useState('saved')
  const [toast, setToast] = useState(null)
  const fileInput = useRef(null)

  const notify = useCallback((text, kind = 'info') => {
    setToast({ text, kind, id: Date.now() })
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.kind === 'error' ? 7000 : 5000)
    return () => clearTimeout(t)
  }, [toast])

  // Load once on the client.
  useEffect(() => {
    const s = loadSaved()
    setDraft(s.draft)
    // /builder?template=elegant (from the home page's template cards) picks that template.
    const wanted = new URLSearchParams(window.location.search).get('template')
    const picked = TEMPLATES.some((t) => t.id === wanted) ? { ...s.settings, template: wanted } : s.settings
    setSettings(picked)
    setJob(s.job)
    setIsSample(s.isSample)
    setReady(true)
    if (s.fromV1) setToast({ text: 'Imported your resume from the previous version of this site.', kind: 'info', id: 1 })
  }, [])

  // Autosave.
  useEffect(() => {
    if (!ready) return
    setSaveState('saving')
    const t = setTimeout(() => setSaveState(save({ draft, settings, job, isSample }) ? 'saved' : 'failed'), 400)
    return () => clearTimeout(t)
  }, [draft, settings, job, isSample, ready])

  const edit = useCallback((next) => {
    setDraft(next)
    setIsSample(false)
  }, [])

  const tpl = getTemplate(settings.template)
  const renderOpts = useMemo(
    () => ({ template: settings.template, paper: settings.paper, accent: settings.accent || undefined }),
    [settings.template, settings.paper, settings.accent],
  )
  const previewDraft = useDebounced(draft, 120)
  const parts = PREVIEW_PARTS[tab]
  const html = useMemo(() => (previewDraft ? renderHTML(previewDraft, { ...renderOpts, parts }) : ''), [previewDraft, renderOpts, parts])
  const pageMm = useMemo(() => ({ resume: draft ? pageContentHeight(draft, renderOpts, 'resume') : 273 }), [draft, renderOpts])
  const onLayout = useCallback((l) => {
    if (l.heights?.resume || l.fit) setLayout(l)
  }, [])

  if (!ready || !draft) {
    return (
      <div className="grid h-dvh place-items-center text-slate-500">
        <Loader2 className="size-6 animate-spin" />
      </div>
    )
  }

  const hasLetter = draft.coverLetter.body.trim().length > 0
  const stem = fileStem(draft)
  const who = draft.basics.name.trim() || 'Resume'
  const doPrint = (p, title) => {
    printParts(draft, settings, p, title)
    notify('In the print dialog, choose "Save as PDF" and turn off "Headers and footers".')
  }
  const fullParts = [settings.coverOn && 'cover', 'resume', hasLetter && 'letter'].filter(Boolean)

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="z-20 flex h-14 flex-none items-center gap-3 border-b border-slate-200 bg-white px-3 sm:px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid size-7 place-items-center rounded-md bg-indigo-600 text-white">
            <FileText className="size-4" />
          </span>
          <span className="hidden sm:inline">Resume Builder</span>
        </Link>
        <span className="hidden text-xs text-slate-500 md:inline" aria-live="polite">
          {saveState === 'saving' ? 'Saving…' : saveState === 'failed' ? (
            <span className="text-red-600">Not saved: browser storage is full (try a smaller photo)</span>
          ) : (
            'Saved in this browser'
          )}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Menu label={<span className="hidden sm:inline">File</span>} icon={<FilePlus2 className="size-4" />}>
            <MenuItem icon={<Upload className="size-4" />} title="Import JSON" description="From this site (old or new), or a JSON Resume file" onClick={() => fileInput.current?.click()} />
            <MenuItem icon={<Download className="size-4" />} title="Export JSON" description="Back up your data or edit it elsewhere" onClick={() => downloadText(exportJson(draft, settings), `${stem}-resume.json`)} />
            <div className="my-1 border-t border-slate-100" />
            <MenuItem
              icon={<Sparkles className="size-4" />}
              title="Load sample resume"
              description="Replaces what you have"
              onClick={() => {
                if (isSample || window.confirm('Replace your resume with the sample? Export it first if you want to keep it.')) {
                  setDraft(sampleDraft())
                  setIsSample(true)
                }
              }}
            />
            <MenuItem
              icon={<RotateCcw className="size-4" />}
              title="Start blank"
              description="Clear everything"
              onClick={() => {
                if (isSample || window.confirm('Clear your resume and start blank? Export it first if you want to keep it.')) {
                  setDraft(blankDraft())
                  setJob({ text: '', keywords: '' })
                  setIsSample(false)
                }
              }}
            />
          </Menu>
          <Menu label="Download" icon={<Download className="size-4" />} variant="primary">
            <MenuItem icon={<FileText className="size-4" />} title="Resume PDF" description="One page, ready for job portals" onClick={() => doPrint(['resume'], `${who} - Resume`)} />
            <MenuItem
              icon={<FileText className="size-4" />}
              title="Cover letter PDF"
              description={hasLetter ? 'In the same style as your resume' : 'Write the letter first'}
              disabled={!hasLetter}
              onClick={() => doPrint(['letter'], `${who} - Cover Letter`)}
            />
            <MenuItem
              icon={<FileText className="size-4" />}
              title="Full application PDF"
              description={fullParts.map((p) => ({ cover: 'Cover page', resume: 'Resume', letter: 'Letter' })[p]).join(' + ')}
              onClick={() => doPrint(fullParts, `${who} - Application`)}
            />
          </Menu>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            try {
              const r = await readJsonFile(f)
              setDraft(r.draft)
              setSettings((s) => settingsFromMeta(r.meta, s))
              setIsSample(false)
              notify(r.wasV1 ? 'Imported and converted your v1 resume file.' : 'Resume imported.')
            } catch (err) {
              notify(err.message, 'error')
            }
          }}
        />
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Editor */}
        <div className={cx('flex min-w-0 flex-col border-r border-slate-200 bg-slate-50 lg:flex lg:w-[min(560px,46%)] lg:flex-none', mobileView === 'edit' ? 'flex w-full' : 'hidden')}>
          <nav className="flex flex-none gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3" role="tablist" aria-label="Sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cx(
                  'relative whitespace-nowrap px-3 py-3 text-sm font-medium transition-colors',
                  tab === t.id ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-800',
                )}
              >
                {t.label}
                {t.id === 'cover' && settings.coverOn && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-indigo-500 align-middle" />}
                {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-indigo-600" />}
              </button>
            ))}
          </nav>
          <div className="flex-1 space-y-4 overflow-y-auto p-3 pb-24 sm:p-5 lg:pb-5">
            {isSample && (
              <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
                <Sparkles className="size-4 flex-none" />
                <span className="flex-1">You are looking at a sample. Edit it, or start from scratch.</span>
                <Button size="sm" onClick={() => (setDraft(blankDraft()), setIsSample(false))}>
                  Start blank
                </Button>
              </div>
            )}
            {tab === 'resume' && (
              <>
                <Suggestions draft={draft} />
                <BasicsSection
                  draft={draft}
                  onChange={edit}
                  onPhoto={
                    settings.template === 'creative' ? (
                      <PhotoField
                        value={draft.basics.photo}
                        onChange={(v) => edit({ ...draft, basics: { ...draft.basics, photo: v } })}
                        onError={(m) => notify(m, 'error')}
                        note="Creative shows your photo, or your initials without one."
                      />
                    ) : null
                  }
                />
                <SummarySection draft={draft} onChange={edit} />
                <ExperienceSection draft={draft} onChange={edit} />
                <ProjectsSection draft={draft} onChange={edit} />
                <EducationSection draft={draft} onChange={edit} />
                <SkillsSection draft={draft} onChange={edit} />
                <CertificationsSection draft={draft} onChange={edit} />
                <LanguagesSection draft={draft} onChange={edit} />
              </>
            )}
            {tab === 'cover' && <CoverPageForm draft={draft} onChange={edit} settings={settings} setSettings={setSettings} onError={(m) => notify(m, 'error')} />}
            {tab === 'letter' && <CoverLetterForm draft={draft} onChange={edit} />}
            {tab === 'job' && <JobMatch draft={draft} job={job} setJob={setJob} />}
          </div>
        </div>

        {/* Preview */}
        <div className={cx('min-w-0 flex-1 flex-col bg-[#d4d7dd] lg:flex', mobileView === 'preview' ? 'flex' : 'hidden')}>
          <div className="z-10 flex flex-none flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-300/70 bg-white/90 px-3 py-2 backdrop-blur sm:px-5">
            <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Template">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={settings.template === t.id}
                  title={`${t.description}${t.atsSafe ? '' : ' (less ATS-safe)'}`}
                  onClick={() => setSettings({ ...settings, template: t.id })}
                  className={cx(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    settings.template === t.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100',
                  )}
                >
                  {t.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1" aria-label="Accent color">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  onClick={() => setSettings({ ...settings, accent: c })}
                  className={cx('size-5 rounded-full ring-offset-1', (settings.accent || tpl.defaultAccent) === c && 'ring-2 ring-slate-900')}
                  style={{ background: c }}
                  aria-label={`Accent ${c}`}
                />
              ))}
              <label className="relative size-5 cursor-pointer overflow-hidden rounded-full ring-1 ring-slate-300" title="Custom color">
                <span className="absolute inset-0" style={{ background: 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)' }} />
                <input
                  type="color"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  value={settings.accent || tpl.defaultAccent}
                  onChange={(e) => setSettings({ ...settings, accent: e.target.value })}
                  aria-label="Custom accent color"
                />
              </label>
              {settings.accent && (
                <button className="ml-1 text-xs text-slate-500 hover:text-slate-800" onClick={() => setSettings({ ...settings, accent: '' })}>
                  Reset
                </button>
              )}
            </div>
            <select
              value={settings.paper}
              onChange={(e) => setSettings({ ...settings, paper: e.target.value })}
              className="h-7 rounded-md border border-slate-300 bg-white px-2 text-xs"
              aria-label="Paper size"
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
            </select>
            <div className="ml-auto flex items-center gap-3">
              {PREVIEW_PARTS[tab].includes('resume') && <FitStatus layout={layout} fitOn={settings.fitOn} pageMm={pageMm.resume} />}
              <div className="w-36">
                <Switch checked={settings.fitOn} onChange={(v) => setSettings({ ...settings, fitOn: v })} label={<span className="text-xs">Keep to one page</span>} />
              </div>
            </div>
          </div>
          {!tpl.atsSafe && (
            <div className="flex flex-none items-center gap-2 bg-amber-50 px-5 py-1.5 text-xs text-amber-900">
              <AlertTriangle className="size-3.5" /> Two-column layouts can confuse some ATS parsers. Prefer another template for online portals.
            </div>
          )}
          <div className="flex-1 overflow-y-auto px-2 pb-24 sm:px-6 lg:pb-6">
            <Preview html={html} pageMm={pageMm} fitOn={settings.fitOn} onLayout={onLayout} />
          </div>
        </div>
      </div>

      {/* Mobile edit/preview switch */}
      <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center lg:hidden">
        <div className="flex rounded-full bg-slate-900 p-1 shadow-lg">
          {[
            ['edit', 'Edit', <Pencil key="e" className="size-4" />],
            ['preview', 'Preview', <Eye key="p" className="size-4" />],
          ].map(([id, label, icon]) => (
            <button
              key={id}
              onClick={() => setMobileView(id)}
              className={cx('flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium', mobileView === id ? 'bg-white text-slate-900' : 'text-white')}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className={cx(
            'fixed bottom-20 left-1/2 z-40 max-w-md -translate-x-1/2 rounded-lg px-4 py-3 text-sm shadow-lg lg:bottom-6',
            toast.kind === 'error' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white',
          )}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
