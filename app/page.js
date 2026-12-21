import Link from 'next/link'
import { ArrowRight, FileText, Target, Mail, BookOpen, ShieldCheck, Download, Bot } from 'lucide-react'
import { listTemplates } from '@/core/index.js'
import TemplateThumb from '@/components/TemplateThumb'

const FEATURES = [
  { icon: FileText, title: 'Always one page', text: 'The preview measures your resume and scales it just enough to fit, never below 85%. What you see is what prints.' },
  { icon: Target, title: 'Job match score', text: 'Paste a job post to see an ATS keyword score, what you cover and what is missing, updating as you edit.' },
  { icon: Mail, title: 'Cover letter', text: 'Write the letter beside a live preview, styled to match your resume template.' },
  { icon: BookOpen, title: 'Cover page', text: 'An optional title page with a tagline and four highlights, for emailed or printed applications.' },
  { icon: ShieldCheck, title: 'Private', text: 'No account and no server. Your data stays in this browser; export it as JSON any time.' },
  { icon: Download, title: 'PDF in one click', text: 'Download the resume, the letter, or the full application as one PDF, in A4 or US Letter.' },
]

export default function Home() {
  const templates = listTemplates()
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-6xl items-center px-5">
        <span className="flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-indigo-600 text-white">
            <FileText className="size-4" />
          </span>
          Resume Builder
        </span>
        <Link href="/builder" className="ml-auto text-sm font-medium text-slate-700 hover:text-indigo-700">
          Open the builder →
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 text-center sm:pt-16">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          A one-page resume that gets past the filters and reads well to people
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          Five ATS-friendly templates, a matching cover letter and cover page, and a live job-match score. Free, and it runs entirely in your browser.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/builder" className="inline-flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 font-medium text-white shadow-sm hover:bg-indigo-700">
            Build my resume <ArrowRight className="size-4" />
          </Link>
          <a href="#templates" className="inline-flex h-11 items-center rounded-lg border border-slate-300 px-5 font-medium text-slate-700 hover:bg-slate-50">
            See templates
          </a>
        </div>
      </section>

      <section id="templates" className="border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-bold tracking-tight">Five templates</h2>
          <p className="mt-1 text-slate-600">Each comes with a matching cover page and cover letter, and any accent color.</p>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {templates.map((t) => (
              <Link key={t.id} href="/builder" className="group">
                <div className="overflow-hidden rounded-lg shadow-md ring-1 ring-slate-200 transition group-hover:-translate-y-1 group-hover:shadow-xl">
                  <TemplateThumb id={t.id} width={208} />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{t.name}</span>
                  <span
                    className={
                      t.atsSafe
                        ? 'rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-800'
                        : 'rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800'
                    }
                  >
                    {t.atsSafe ? 'ATS-safe' : 'Less ATS-safe'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{t.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-6 text-indigo-600" />
              <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-slate-900 p-8 text-white sm:flex-row sm:items-center">
          <Bot className="size-10 flex-none text-indigo-300" />
          <div className="flex-1">
            <h2 className="text-xl font-semibold">Prefer to ask an AI agent?</h2>
            <p className="mt-1 text-slate-300">
              The same templates are available as an agent skill for Claude Code, Codex and Cursor: tell your agent to make your resume and it writes the
              content, checks it and exports the PDF.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">Resume Builder · Your data never leaves your browser.</footer>
    </div>
  )
}
