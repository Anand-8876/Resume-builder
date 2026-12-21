---
name: resume-builder
description: Build a polished, ATS-friendly resume as a PDF, optionally with a cover page and a matching cover letter, in one of 5 templates (Classic, Modern, Minimal, Elegant, Creative). Use when the user asks to make, write, update, redesign, tailor or export a resume or CV, write a cover letter, or check how well their resume matches a job post. Works from a conversation, an old resume, LinkedIn text or a JSON export.
---

# Resume Builder

Turns the user's details into strong resume content and a print-ready PDF.
Everything runs locally with Node.js (18+) and the Chrome, Edge or Chromium
already on the computer. There is nothing to install.

Scripts live in `scripts/` next to this file. Run them with `node`, using the
path to this skill folder, for example `node <skill>/scripts/render.mjs`.

| Script | What it does |
|---|---|
| `scripts/render.mjs <resume.json>` | Writes HTML and PDF. Keeps the resume to one page. |
| `scripts/check.mjs <resume.json>` | Flags weak bullets, missing numbers, bad dates and measures page length. Exits 1 on errors. |
| `scripts/ats.mjs <resume.json> <job.txt>` | ATS keyword score (0–100) with covered and missing keywords. |

The data format is in [references/data-format.md](references/data-format.md);
a complete example is [examples/sample-resume.json](examples/sample-resume.json).

## Workflow

### 1. Collect the details

Ask for, or read from what the user gives you (pasted old resume, LinkedIn
text, a file, or a JSON export from the Resume Builder website, which may be
in the older v1 format; it imports as is):

- Name, target title, email, phone, city, LinkedIn, GitHub, website
- Roles: title, company, location, start and end month, and what they did
- Education, skills, projects, certifications, languages
- The kind of role they are applying for

Ask for **numbers** behind each achievement: users, revenue, time saved,
percentages, team size, volume. Ask in one short list, not one question at a
time. If something is unknown, leave it out; never guess.

### 2. Write the content

Follow [references/writing-guide.md](references/writing-guide.md). In short:

- Summary: 2–3 lines, aimed at the target role, no pronouns, no buzzwords.
- Bullets: start with a strong past-tense action verb, show the result,
  use a real number where there is one, one or two lines each, 3–5 per role.
- Newest role first. Dates as `YYYY-MM`.
- **Never invent** employers, titles, dates, degrees, metrics or skills. If a
  bullet would be better with a number the user did not give, ask for it.

Save the result as `resume.json` in the user's working folder (or a path they
choose).

### 3. Check it

```bash
node <skill>/scripts/check.mjs resume.json
```

Fix every ERROR and WARN that you can fix truthfully, then run it again.
"No number" suggestions mean ask the user for a metric, not make one up.
The length line reports how full the page is, measured in Chrome.

### 4. Choose the look

Offer the options briefly (`node <skill>/scripts/render.mjs --list-templates`):

- **Classic**: centered serif header, ruled sections. ATS-safe.
- **Modern**: sans-serif, color accent, skill tags. ATS-safe.
- **Minimal**: lots of white space, section labels in a left column. ATS-safe.
- **Elegant**: spaced serif headings, fine rules. ATS-safe.
- **Creative**: two columns, colored sidebar, photo or initials. Less ATS-safe;
  best for emailed applications and design-minded companies.

Also ask: paper size (A4, or US Letter for the US and Canada), accent color
(optional), and which parts to include:

- **Resume** (always)
- **Cover page**: a title page with a tagline and up to 4 highlights. Advise
  leaving it off for online job portals, because ATS software reads page one;
  use it for emailed or printed applications.
- **Cover letter**: in the same style as the resume (see step 6).

Photos: many US and UK employers prefer resumes without photos. Only the
Creative template and the cover pages show one. Set `basics.photo` to an image
path relative to the JSON file; it is embedded in the HTML.

### 5. Render

```bash
node <skill>/scripts/render.mjs resume.json --template modern --paper a4 \
  --parts cover,resume,letter --accent "#2563eb"
```

- Output: `resume-modern.pdf` and `.html` next to the JSON (`--out` to change).
- `--separate` writes one PDF per part (for a portal that wants the resume and
  cover letter as separate uploads).
- The resume is kept to **one page**: if it runs a little over, it is scaled
  down just enough to fit (never below 85%) and the output says so. If it is
  still too long, the script says how many lines to cut; cut the weakest
  bullets or oldest roles with the user, or use `--no-fit` when they want two
  pages (common for 10+ years of experience).
- If no browser is found, the HTML is still written; tell the user to open it
  and print to PDF, or set `CHROME_PATH`.

Hand over the PDF path and a one-line summary (template, pages, parts).

### 6. Cover letter (when asked)

Fill `coverLetter` in the JSON: recipient, company, role, and 3–4 short
paragraphs in `body` (about 250–350 words). Follow the cover letter section of
the writing guide: why this company, two concrete achievements that match the
job, a short close. Render with `--parts letter` (or together with the resume).

### 7. Tailor to a job (when the user pastes a job post)

Follow [references/tailoring.md](references/tailoring.md):

1. Save the job post to `job.txt` and run
   `node <skill>/scripts/ats.mjs resume.json job.txt`.
2. Rewrite the summary, reorder bullets and skills around the job, and use the
   job's wording **for things the user really has done**. For each missing
   keyword, ask the user whether it is true for them; add only the ones that are.
3. Run `ats.mjs` again and show the before and after scores and what changed.
4. Offer a cover letter for this job.

Keep the untailored version: save the tailored one as `resume-<company>.json`.

## Rules

- Never fabricate experience, metrics, titles, dates, skills or credentials.
- Keep the user's facts; improve the wording.
- Do not put salary, age, marital status, religion or ID numbers on a resume
  unless the user asks and it is normal where they are applying.
- Keep the resume to one page unless the user wants more.
