'use client'

import { TextInput, TextArea, MonthInput, Checkbox, Section, ItemControls, AddButton, BulletsEditor } from '@/components/ui'
import { blank } from '@/lib/resume-store'

/** Immutable set: setIn(obj, ['experience', 0, 'company'], 'Acme'). */
export function setIn(obj, [key, ...rest], value) {
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[key] = rest.length ? setIn(obj?.[key] ?? (typeof rest[0] === 'number' ? [] : {}), rest, value) : value
  return copy
}

function listOps(draft, key, onChange) {
  const list = draft[key] || []
  return {
    list,
    set: (i, field, v) => onChange(setIn(draft, [key, i, field], v)),
    add: () => onChange({ ...draft, [key]: [...list, blank[key]()] }),
    remove: (i) => onChange({ ...draft, [key]: list.filter((_, j) => j !== i) }),
    move: (i, d) => {
      const next = [...list]
      ;[next[i], next[i + d]] = [next[i + d], next[i]]
      onChange({ ...draft, [key]: next })
    },
  }
}

function EntryCard({ title, index, count, ops, label, children }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex-1 truncate text-sm font-medium text-slate-800">{title || <span className="text-slate-400">New {label}</span>}</span>
        <ItemControls index={index} count={count} onMove={ops.move} onRemove={ops.remove} label={label} />
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

const grid2 = 'grid grid-cols-1 gap-3 sm:grid-cols-2'

export function BasicsSection({ draft, onChange, onPhoto }) {
  const b = draft.basics
  const set = (field) => (v) => onChange(setIn(draft, ['basics', field], v))
  return (
    <Section title="Personal details" subtitle="Name, headline and contact links">
      <div className={grid2}>
        <TextInput label="Full name" value={b.name} onChange={set('name')} placeholder="John Doe" autoComplete="name" />
        <TextInput label="Headline / title" value={b.title} onChange={set('title')} placeholder="Full-Stack Engineer" />
        <TextInput label="Email" type="email" value={b.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
        <TextInput label="Phone" type="tel" value={b.phone} onChange={set('phone')} placeholder="+91 00000 00000" autoComplete="tel" />
        <TextInput label="Location" value={b.location} onChange={set('location')} placeholder="City, Country" />
        <TextInput label="LinkedIn" value={b.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/you" />
        <TextInput label="GitHub" value={b.github} onChange={set('github')} placeholder="github.com/you" />
        <TextInput label="Website" value={b.website} onChange={set('website')} placeholder="you.dev" />
      </div>
      {onPhoto}
    </Section>
  )
}

export function SummarySection({ draft, onChange }) {
  const words = draft.summary.trim() ? draft.summary.trim().split(/\s+/).length : 0
  return (
    <Section title="Summary" subtitle="2–3 lines aimed at the role you want">
      <TextArea
        value={draft.summary}
        onChange={(v) => onChange({ ...draft, summary: v })}
        rows={4}
        placeholder="Full-stack engineer with 4 years building React and Node.js products used by 200,000 people…"
        hint={`${words} words${words > 70 ? ' — try to keep it under 60' : ''}`}
      />
    </Section>
  )
}

export function ExperienceSection({ draft, onChange }) {
  const ops = listOps(draft, 'experience', onChange)
  return (
    <Section title="Experience" subtitle="Newest first. 3–5 bullets per role, each with a result.">
      {ops.list.map((x, i) => (
        <EntryCard key={i} index={i} count={ops.list.length} ops={ops} label="role" title={[x.position, x.company].filter(Boolean).join(' · ')}>
          <div className={grid2}>
            <TextInput label="Job title" value={x.position} onChange={(v) => ops.set(i, 'position', v)} />
            <TextInput label="Company" value={x.company} onChange={(v) => ops.set(i, 'company', v)} />
            <TextInput label="Location" value={x.location} onChange={(v) => ops.set(i, 'location', v)} />
            <div className="grid grid-cols-2 gap-3">
              <MonthInput label="Start" value={x.start} onChange={(v) => ops.set(i, 'start', v)} />
              <MonthInput label="End" value={x.end} disabled={x.current} onChange={(v) => ops.set(i, 'end', v)} />
            </div>
          </div>
          <Checkbox label="I currently work here" checked={x.current} onChange={(v) => ops.set(i, 'current', v)} />
          <BulletsEditor value={x.bullets} onChange={(v) => ops.set(i, 'bullets', v)} />
        </EntryCard>
      ))}
      <AddButton onClick={ops.add}>Add role</AddButton>
    </Section>
  )
}

export function ProjectsSection({ draft, onChange }) {
  const ops = listOps(draft, 'projects', onChange)
  return (
    <Section title="Projects" subtitle="Side projects, open source, academic work" defaultOpen={ops.list.length > 0}>
      {ops.list.map((x, i) => (
        <EntryCard key={i} index={i} count={ops.list.length} ops={ops} label="project" title={x.name}>
          <div className={grid2}>
            <TextInput label="Name" value={x.name} onChange={(v) => ops.set(i, 'name', v)} />
            <TextInput label="Link" value={x.link} onChange={(v) => ops.set(i, 'link', v)} placeholder="github.com/you/project" />
          </div>
          <TextInput label="Technologies" hint="Comma-separated" value={x.technologies} onChange={(v) => ops.set(i, 'technologies', v)} placeholder="Next.js, PostgreSQL" />
          <BulletsEditor value={x.bullets} onChange={(v) => ops.set(i, 'bullets', v)} placeholder="What it does and who uses it…" />
        </EntryCard>
      ))}
      <AddButton onClick={ops.add}>Add project</AddButton>
    </Section>
  )
}

export function EducationSection({ draft, onChange }) {
  const ops = listOps(draft, 'education', onChange)
  return (
    <Section title="Education">
      {ops.list.map((x, i) => (
        <EntryCard key={i} index={i} count={ops.list.length} ops={ops} label="school" title={x.institution}>
          <TextInput label="School / university" value={x.institution} onChange={(v) => ops.set(i, 'institution', v)} />
          <div className={grid2}>
            <TextInput label="Degree" value={x.degree} onChange={(v) => ops.set(i, 'degree', v)} placeholder="B.Tech" />
            <TextInput label="Field of study" value={x.field} onChange={(v) => ops.set(i, 'field', v)} placeholder="Computer Science" />
            <div className="grid grid-cols-2 gap-3">
              <MonthInput label="Start" value={x.start} onChange={(v) => ops.set(i, 'start', v)} />
              <MonthInput label="End" value={x.end} onChange={(v) => ops.set(i, 'end', v)} />
            </div>
            <TextInput label="GPA / grade" value={x.gpa} onChange={(v) => ops.set(i, 'gpa', v)} placeholder="8.7 / 10" />
          </div>
        </EntryCard>
      ))}
      <AddButton onClick={ops.add}>Add education</AddButton>
    </Section>
  )
}

export function SkillsSection({ draft, onChange }) {
  const ops = listOps(draft, 'skills', onChange)
  return (
    <Section title="Skills" subtitle="Group into a few categories, most relevant first">
      {ops.list.map((g, i) => (
        <div key={i} className="flex items-end gap-2">
          <TextInput className="w-36 flex-none" label={i === 0 ? 'Category' : undefined} value={g.category} onChange={(v) => ops.set(i, 'category', v)} placeholder="Languages" />
          <TextInput className="flex-1" label={i === 0 ? 'Skills (comma-separated)' : undefined} value={g.items} onChange={(v) => ops.set(i, 'items', v)} placeholder="TypeScript, Python, SQL" />
          <ItemControls index={i} count={ops.list.length} onMove={ops.move} onRemove={ops.remove} label="skill group" />
        </div>
      ))}
      <AddButton onClick={ops.add}>Add skill group</AddButton>
    </Section>
  )
}

export function CertificationsSection({ draft, onChange }) {
  const ops = listOps(draft, 'certifications', onChange)
  return (
    <Section title="Certifications" defaultOpen={ops.list.length > 0}>
      {ops.list.map((c, i) => (
        <div key={i} className="flex items-end gap-2">
          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-[1fr_9rem_8rem]">
            <TextInput label={i === 0 ? 'Name' : undefined} value={c.name} onChange={(v) => ops.set(i, 'name', v)} />
            <TextInput label={i === 0 ? 'Issuer' : undefined} value={c.issuer} onChange={(v) => ops.set(i, 'issuer', v)} />
            <MonthInput label={i === 0 ? 'Date' : undefined} value={c.date} onChange={(v) => ops.set(i, 'date', v)} />
          </div>
          <ItemControls index={i} count={ops.list.length} onMove={ops.move} onRemove={ops.remove} label="certification" />
        </div>
      ))}
      <AddButton onClick={ops.add}>Add certification</AddButton>
    </Section>
  )
}

export function LanguagesSection({ draft, onChange }) {
  const ops = listOps(draft, 'languages', onChange)
  return (
    <Section title="Languages" defaultOpen={ops.list.length > 0}>
      {ops.list.map((l, i) => (
        <div key={i} className="flex items-end gap-2">
          <TextInput className="flex-1" label={i === 0 ? 'Language' : undefined} value={l.language} onChange={(v) => ops.set(i, 'language', v)} />
          <TextInput className="flex-1" label={i === 0 ? 'Level' : undefined} value={l.level} onChange={(v) => ops.set(i, 'level', v)} placeholder="Fluent" />
          <ItemControls index={i} count={ops.list.length} onMove={ops.move} onRemove={ops.remove} label="language" />
        </div>
      ))}
      <AddButton onClick={ops.add}>Add language</AddButton>
    </Section>
  )
}
