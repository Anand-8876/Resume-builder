import Link from 'next/link'
import { ArrowRight, FileText, Target, Mail, BookOpen, ShieldCheck, Download, Bot, Check, Star, PenLine, Palette, FileDown } from 'lucide-react'
import { listTemplates } from '@/core/index.js'
import TemplateThumb from '@/components/TemplateThumb'

// lucide-react no longer ships brand logos, so the GitHub mark is inlined.
function Github({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

const REPO = 'https://github.com/Anand-8876/Resume-builder'
const AUTHOR_GITHUB = 'https://github.com/Anand-8876'
const AUTHOR_SITE = 'https://anand-portfolio-cyan.vercel.app'

const FEATURES = [
  { icon: FileText, title: 'Always one page', text: 'The preview measures your resume and scales it just enough to fit, never below 85%. What you see is what prints.' },
  { icon: Target, title: 'Job match score', text: 'Paste a job post to see an ATS keyword score, what you cover and what is missing, updating as you edit.' },
  { icon: Mail, title: 'Cover letter', text: 'Write the letter beside a live preview, styled to match your resume template.' },
  { icon: BookOpen, title: 'Cover page', text: 'An optional title page with a tagline and four highlights, for emailed or printed applications.' },
  { icon: ShieldCheck, title: 'Private', text: 'No account and no server. Your data stays in this browser; export it as JSON any time.' },
  { icon: Download, title: 'PDF in one click', text: 'Download the resume, the letter, or the full application as one PDF, in A4 or US Letter.' },
]

const STEPS = [
  { icon: Palette, title: 'Pick a template', text: 'Five designs, any accent color. Switch at any time; your content stays.' },
  { icon: PenLine, title: 'Fill it in', text: 'Start from a sample or a blank page. Writing checks flag weak bullets and missing numbers.' },
  { icon: FileDown, title: 'Download the PDF', text: 'One page, fitted automatically. Add the matching cover letter in the same file.' },
]

const TRUST = ['No sign-up', 'ATS-friendly', 'A4 or US Letter', 'Runs in your browser']

export default function Home() {
  const templates = listTemplates()
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-indigo-600 text-white">
            <FileText className="size-4" />
          </span>
          Resume Builder
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm font-medium text-slate-700 sm:gap-4">
          <a href="#templates" className="hidden px-2 py-1 hover:text-indigo-700 sm:inline">Templates</a>
          <a href="#agent" className="hidden px-2 py-1 hover:text-indigo-700 sm:inline">AI agent skill</a>
          <a href={REPO} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 hover:text-indigo-700" aria-label="Source on GitHub">
            <Github className="size-4" /> <span className="hidden sm:inline">GitHub</span>
          </a>
          <Link href="/builder" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-white hover:bg-slate-700">
            Open builder <ArrowRight className="size-3.5" />
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_30%,#e0e7ff_0%,transparent_60%),linear-gradient(#eef2ff_1px,transparent_1px),linear-gradient(90deg,#eef2ff_1px,transparent_1px)] bg-[size:auto,32px_32px,32px_32px]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr]">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700">
              <Bot className="size-3.5" /> Also works as an AI agent skill
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              A one-page resume that gets past the filters and <span className="text-indigo-600">reads well to people</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600 lg:mx-0">
              Five ATS-friendly templates, a matching cover letter and cover page, and a live job-match score. Free, and it runs entirely in your browser.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="/builder" className="inline-flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 font-medium text-white shadow-sm hover:bg-indigo-700">
                Build my resume <ArrowRight className="size-4" />
              </Link>
              <a href="#templates" className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 font-medium text-slate-700 hover:bg-slate-50">
                See templates
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-600 lg:justify-start">
              {TRUST.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="size-4 text-green-600" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* A fan of real template renders */}
          <div className="relative mx-auto h-[380px] w-full max-w-[460px] sm:h-[440px]" aria-hidden="true">
            {[
              { id: 'elegant', className: 'left-0 top-10 -rotate-6' },
              { id: 'creative', className: 'right-0 top-10 rotate-6' },
              { id: 'modern', className: 'left-1/2 top-0 z-10 -translate-x-1/2' },
            ].map(({ id, className }) => (
              <div key={id} className={`absolute overflow-hidden rounded-lg shadow-2xl ring-1 ring-slate-200 ${className}`}>
                <TemplateThumb id={id} width={250} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-indigo-600 text-sm font-semibold text-white">{i + 1}</span>
                  <Icon className="size-5 text-indigo-600" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="scroll-mt-4 border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-bold tracking-tight">Five templates</h2>
          <p className="mt-1 text-slate-600">Each comes with a matching cover page and cover letter, and any accent color. Click one to start with it.</p>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {templates.map((t) => (
              <Link key={t.id} href={`/builder?template=${t.id}`} className="group">
                <div className="relative overflow-hidden rounded-lg shadow-md ring-1 ring-slate-200 transition group-hover:-translate-y-1 group-hover:shadow-xl group-hover:ring-indigo-300">
                  <TemplateThumb id={t.id} width={208} />
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-indigo-600 py-2 text-center text-xs font-semibold text-white transition group-hover:translate-y-0">
                    Use this template
                  </span>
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

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-bold tracking-tight">Everything a job application needs</h2>
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <span className="grid size-10 place-items-center rounded-lg bg-indigo-50">
                <Icon className="size-5 text-indigo-600" />
              </span>
              <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agent skill */}
      <section id="agent" className="mx-auto max-w-6xl scroll-mt-4 px-5 pb-16">
        <div className="grid gap-8 rounded-2xl bg-slate-900 p-8 text-white lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <Bot className="size-10 text-indigo-300" />
            <h2 className="mt-4 text-2xl font-semibold">Prefer to ask an AI agent?</h2>
            <p className="mt-2 text-slate-300">
              The same templates come as an agent skill for Claude Code, Codex and Cursor. Tell your agent to make your resume: it writes the content, runs
              the writing and ATS checks, and exports the PDF. No install, just Node.js and Chrome.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`${REPO}/tree/main/skill/resume-builder`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-200">
                <Github className="size-4" /> Get the skill
              </a>
              <a href={REPO} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-600 px-4 text-sm font-medium text-white hover:bg-slate-800">
                <Star className="size-4" /> Star on GitHub
              </a>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-black/40 p-5 text-[13px] leading-relaxed text-slate-200 ring-1 ring-white/10">
            <code>
              <span className="text-slate-500"># in Claude Code, Codex or Cursor</span>
              {'\n'}
              <span className="text-indigo-300">&gt;</span> Make my resume for this job post, Modern template
              {'\n\n'}
              <span className="text-slate-500"># or run the scripts yourself</span>
              {'\n'}node skill/resume-builder/scripts/render.mjs resume.json \{'\n'}  --template modern --parts cover,resume,letter{'\n'}node
              skill/resume-builder/scripts/ats.mjs resume.json job.txt
            </code>
          </pre>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-sm text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 sm:flex-row">
          <span>Resume Builder · Your data never leaves your browser.</span>
          <span className="flex items-center gap-4">
            <span>
              Made by{' '}
              <a href={AUTHOR_SITE} className="font-medium text-slate-700 hover:text-indigo-700">
                Anand
              </a>{' '}
              (<a href={AUTHOR_GITHUB} className="hover:text-indigo-700">Anand-8876</a>)
            </span>
            <a href={REPO} className="inline-flex items-center gap-1 hover:text-indigo-700">
              <Github className="size-4" /> Source
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
