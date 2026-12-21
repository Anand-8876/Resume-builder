# Resume Builder

Build a one-page, ATS-friendly resume in five templates, with an optional cover
page and a matching cover letter, and check it against a job post. It comes in
two forms that share one set of templates:

- **Website**: a form with a live preview that runs entirely in the browser.
- **Agent skill**: tell Claude Code, Codex or Cursor to make your resume; the
  agent writes the content, checks it and exports the PDF.

## Features

- **5 templates**: Classic, Modern, Minimal, Elegant (ATS-safe) and Creative (two columns, photo), each with a cover page and cover letter, any accent color, A4 or US Letter
- **Always one page**: the resume is measured and scaled just enough to fit (never below 85%)
- **Job match**: ATS keyword score (0–100) with covered and missing keywords, from 160+ skill phrases and aliases
- **Writing checks**: weak bullet openers, missing numbers, long bullets, bad dates
- **Private**: no account or server; autosave in the browser, JSON import/export (old v1 files and JSON Resume import too)

## Run the website

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/, deployable to any static host
```

## Use the skill

The skill is the self-contained folder `skill/resume-builder/`. It needs Node.js
18+ and an installed Chrome, Edge or Chromium; there is nothing to install.

```bash
node skill/resume-builder/scripts/render.mjs resume.json --template modern --parts cover,resume,letter
node skill/resume-builder/scripts/check.mjs resume.json
node skill/resume-builder/scripts/ats.mjs resume.json job.txt
```

See [SKILL.md](skill/resume-builder/SKILL.md) for the agent workflow and
[data-format.md](skill/resume-builder/references/data-format.md) for the JSON format.

## Structure

```
core/                 shared templates and logic (plain JS, no dependencies)
  schema.js           data format, v1 and JSON Resume import
  templates/          Classic, Modern, Minimal, Elegant, Creative
  render.js  fit.js   HTML rendering and one-page fitting
  ats.js  check.js    job matching and writing checks
app/  components/  lib/   the website (Next.js, React, Tailwind)
skill/resume-builder/ the agent skill; scripts/core/ is a generated copy of core/
scripts/sync-skill.mjs  copies core/ into the skill
```

After changing `core/`, run `npm run sync-skill` (`npm run check-skill` fails
if the copy is stale) and `npm test`.
