# Resume Builder

A Next.js app for building a resume from a form and exporting it in one of five templates.

## Features

- **Guided form:** personal details, work experience, education, skills and projects
- **5 templates:** Classic, Modern, Minimal, Elegant and Creative, each with a live preview
- **Print / save as PDF** from the preview page (print-optimised styles)
- **Autosave** to `localStorage`, plus JSON export/import so you can back up or move your data
- **Demo login:** a simple client-side session (24-hour expiry) that gates the builder

> This is a frontend-only demo. The login and storage are client-side, with no backend or real authentication.

## Stack

Next.js (App Router), React, Tailwind CSS, Radix UI / shadcn components

## Run locally

```bash
npm install
npm run dev   # http://localhost:3000
```

## Structure

```
app/
  page.js            landing
  login/             demo sign-in
  builder/           resume form
  templates/         template picker
  preview/[template] live preview + print
components/
  ResumeForm.js
  templates/         Classic, Modern, Minimal, Elegant, Creative
lib/
  session.js  storage.js
```
