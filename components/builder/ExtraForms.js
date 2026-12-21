'use client'

import { useMemo, useRef } from 'react'
import { ImagePlus, X, Info, CheckCircle2, XCircle, Lightbulb } from 'lucide-react'
import { matchJob } from '@/core/index.js'
import { TextInput, TextArea, Section, Switch, Button, cx } from '@/components/ui'
import { setIn } from './ResumeForm'

// ------------------------------------------------------------------ photo

/** Downscale an image file to a JPEG data URL (keeps localStorage small). */
function readPhoto(file, max = 480) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file.'))
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s)
      c.height = Math.round(img.height * s)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.86))
    }
    img.onerror = () => reject(new Error('Could not read that image.'))
    img.src = url
  })
}

export function PhotoField({ value, onChange, onError, note }) {
  const input = useRef(null)
  return (
    <div className="flex items-center gap-3">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="size-14 rounded-full object-cover ring-1 ring-slate-200" />
      ) : (
        <div className="grid size-14 place-items-center rounded-full bg-slate-100 text-slate-400">
          <ImagePlus className="size-5" />
        </div>
      )}
      <div className="flex-1">
        <div className="flex gap-2">
          <Button size="sm" onClick={() => input.current?.click()}>
            {value ? 'Change photo' : 'Upload photo'}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" onClick={() => onChange('')}>
              <X className="size-3.5" /> Remove
            </Button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">{note}</p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          try {
            onChange(await readPhoto(f))
          } catch (err) {
            onError?.(err.message)
          }
        }}
      />
    </div>
  )
}

// -------------------------------------------------------------- cover page

export function CoverPageForm({ draft, onChange, settings, setSettings, onError }) {
  const c = draft.coverPage
  const hl = [0, 1, 2, 3].map((i) => c.highlights[i] ?? '')
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <Switch
          checked={settings.coverOn}
          onChange={(v) => setSettings({ ...settings, coverOn: v })}
          label="Add a cover page before the resume"
          description="Included in the full application PDF."
        />
        <div className="mt-3 flex gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 size-4 flex-none" />
          <span>
            Leave it <b>off for online job portals</b>: applicant tracking systems read page one, and a cover page hides your resume from them. Use it
            for emailed or printed applications.
          </span>
        </div>
      </div>
      <Section title="Cover page content">
        <TextInput
          label="Tagline"
          value={c.tagline}
          onChange={(v) => onChange(setIn(draft, ['coverPage', 'tagline'], v))}
          placeholder="I build fast, reliable web products and the teams that ship them."
        />
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-600">Highlights (up to 4 short achievements)</span>
          {hl.map((h, i) => (
            <TextInput
              key={i}
              value={h}
              aria-label={`Highlight ${i + 1}`}
              placeholder={['4 years of full-stack engineering', 'Cut API latency by 60%', 'Led a team of 4 from design to launch', 'Open-source maintainer'][i]}
              onChange={(v) => {
                const next = [...hl]
                next[i] = v
                onChange(setIn(draft, ['coverPage', 'highlights'], next))
              }}
            />
          ))}
        </div>
        <div>
          <span className="mb-2 block text-xs font-medium text-slate-600">Photo (optional)</span>
          <PhotoField
            value={draft.basics.photo}
            onChange={(v) => onChange(setIn(draft, ['basics', 'photo'], v))}
            onError={onError}
            note="Shown on cover pages and the Creative template. Many US and UK employers prefer resumes without photos."
          />
        </div>
      </Section>
    </div>
  )
}

// ------------------------------------------------------------ cover letter

export function CoverLetterForm({ draft, onChange }) {
  const L = draft.coverLetter
  const set = (field) => (v) => onChange(setIn(draft, ['coverLetter', field], v))
  const words = L.body.trim() ? L.body.trim().split(/\s+/).length : 0
  return (
    <div className="space-y-4">
      <Section title="Recipient">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Hiring manager" value={L.recipient} onChange={set('recipient')} placeholder="Jane Smith" />
          <TextInput label="Their title" value={L.recipientTitle} onChange={set('recipientTitle')} placeholder="Engineering Manager" />
          <TextInput label="Company" value={L.company} onChange={set('company')} placeholder="Example Corp" />
          <TextInput label="Role you're applying for" value={L.role} onChange={set('role')} placeholder="Senior Full-Stack Engineer" />
          <TextInput label="Company address" value={L.address} onChange={set('address')} placeholder="City (optional)" />
          <TextInput label="Date" type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(L.date) ? L.date : ''} onChange={set('date')} hint="Leave empty for today" />
        </div>
      </Section>
      <Section title="Letter">
        <TextInput label="Greeting" value={L.greeting} onChange={set('greeting')} placeholder={`Dear ${L.recipient || 'Hiring Manager'},`} />
        <TextArea
          label="Body"
          rows={14}
          value={L.body}
          onChange={set('body')}
          placeholder={'Opening: the role, and why this company.\n\nProof: two achievements that match the job, with numbers.\n\nFit: what you would do there.\n\nClose: ask for a conversation.'}
          hint={`${words} words · leave a blank line between paragraphs · aim for 250–350 words`}
        />
        <TextInput label="Closing" value={L.closing} onChange={set('closing')} placeholder="Sincerely," />
      </Section>
    </div>
  )
}

// -------------------------------------------------------------- job match

function ScoreRing({ score }) {
  const r = 34
  const c = 2 * Math.PI * r
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  return (
    <svg viewBox="0 0 80 80" className="size-24 flex-none" role="img" aria-label={`ATS score ${score} out of 100`}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform="rotate(-90 40 40)"
        style={{ transition: 'stroke-dasharray .4s' }}
      />
      <text x="40" y="45" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f172a">
        {score}
      </text>
    </svg>
  )
}

const SECTION_NAMES = { header: 'headline', summary: 'summary', experience: 'experience', projects: 'projects', skills: 'skills', education: 'education', certifications: 'certifications' }

export function JobMatch({ draft, job, setJob }) {
  const result = useMemo(() => {
    if (!job.text.trim()) return null
    const extra = job.keywords.split(',').map((s) => s.trim()).filter(Boolean)
    return matchJob(draft, job.text, { extra })
  }, [draft, job])

  return (
    <div className="space-y-4">
      <Section title="Job description" subtitle="Paste the full job post. Nothing leaves your browser.">
        <TextArea rows={10} value={job.text} onChange={(v) => setJob({ ...job, text: v })} placeholder="Paste the job post here…" />
        <TextInput
          label="Extra keywords to check"
          hint="Comma-separated: terms from the post that are not detected automatically"
          value={job.keywords}
          onChange={(v) => setJob({ ...job, keywords: v })}
          placeholder="Event sourcing, Payments"
        />
      </Section>

      {result && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-4">
            <ScoreRing score={result.score} />
            <div>
              <h3 className="text-base font-semibold text-slate-900">ATS keyword match</h3>
              <p className="text-sm text-slate-600">
                {result.matched.length} of {result.total} keywords from the job are in your resume.
              </p>
              <p className="mt-1 text-xs text-slate-500">About 70–85 is strong. Updates as you edit.</p>
            </div>
          </div>

          {result.missing.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <XCircle className="size-4 text-red-500" /> Missing
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((m) => (
                  <span key={m.keyword} className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-red-200 ring-inset">
                    {m.keyword}
                    {m.count > 1 && <span className="ml-1 text-red-500">×{m.count}</span>}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">Add a keyword only if it is true for you, ideally in a bullet that shows how you used it.</p>
            </div>
          )}

          {result.matched.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <CheckCircle2 className="size-4 text-green-600" /> Covered
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {result.matched.map((m) => (
                  <span
                    key={m.keyword}
                    title={m.implied ? 'Implied by a related skill' : `Found in: ${m.sections.map((s) => SECTION_NAMES[s] || s).join(', ')}`}
                    className={cx(
                      'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                      m.implied ? 'bg-green-50/50 text-green-700 ring-green-200 ring-dashed' : 'bg-green-50 text-green-800 ring-green-200',
                    )}
                  >
                    {m.keyword}
                    {m.implied && <span className="ml-1 text-green-600">(implied)</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.tips.length > 0 && (
            <ul className="space-y-1.5 rounded-lg bg-indigo-50 p-3 text-xs text-indigo-900">
              {result.tips.map((t) => (
                <li key={t} className="flex gap-2">
                  <Lightbulb className="mt-0.5 size-3.5 flex-none" />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
