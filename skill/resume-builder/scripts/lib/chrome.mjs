// Finds an installed Chrome, Edge or Chromium and drives it headless.
// No npm packages: the browser is already on the user's computer.

import { spawnSync, execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

function candidates() {
  const env = [process.env.CHROME_PATH, process.env.BROWSER_PATH].filter(Boolean)
  if (process.platform === 'win32') {
    const roots = [process.env['PROGRAMFILES'], process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
    const rel = [
      'Google\\Chrome\\Application\\chrome.exe',
      'Microsoft\\Edge\\Application\\msedge.exe',
      'Chromium\\Application\\chrome.exe',
      'BraveSoftware\\Brave-Browser\\Application\\brave.exe',
    ]
    return [...env, ...rel.flatMap((r) => roots.map((root) => join(root, r)))]
  }
  if (process.platform === 'darwin') {
    const apps = [
      'Google Chrome.app/Contents/MacOS/Google Chrome',
      'Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      'Chromium.app/Contents/MacOS/Chromium',
      'Brave Browser.app/Contents/MacOS/Brave Browser',
    ]
    const home = process.env.HOME || ''
    return [...env, ...apps.flatMap((a) => [`/Applications/${a}`, join(home, 'Applications', a)])]
  }
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser']
  const found = []
  for (const n of names) {
    try {
      const p = execFileSync('which', [n], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
      if (p) found.push(p)
    } catch {}
  }
  return [...env, ...found, '/usr/bin/google-chrome', '/usr/bin/chromium', '/snap/bin/chromium']
}

let cached
/** Path to a Chromium-based browser, or '' when none is installed. */
export function findChrome() {
  if (cached !== undefined) return cached
  cached = candidates().find((p) => p && existsSync(p)) || ''
  return cached
}

export const NO_CHROME_HELP =
  'No Chrome, Edge or Chromium found. Install one, or set CHROME_PATH to its executable. ' +
  'The HTML file was still written and can be opened in any browser and printed to PDF.'

function run(args, { capture = false } = {}) {
  const chrome = findChrome()
  if (!chrome) throw new Error(NO_CHROME_HELP)
  const profile = mkdtempSync(join(tmpdir(), 'resume-chrome-'))
  const base = [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--allow-file-access-from-files',
    `--user-data-dir=${profile}`,
  ]
  if (process.platform === 'linux' && process.getuid?.() === 0) base.push('--no-sandbox')
  try {
    const r = spawnSync(chrome, [...base, ...args], {
      encoding: capture ? 'utf8' : undefined,
      maxBuffer: 64 * 1024 * 1024,
      timeout: 90_000,
      windowsHide: true,
    })
    if (r.error) throw r.error
    return r
  } finally {
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 })
    } catch {}
  }
}

/** Print an HTML file to PDF. Page size and margins come from the page's CSS. */
export function printToPdf(htmlPath, pdfPath) {
  run([
    '--no-pdf-header-footer',
    '--print-to-pdf-no-header',
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=5000',
    `--print-to-pdf=${pdfPath}`,
    pathToFileURL(htmlPath).href,
  ])
  if (!existsSync(pdfPath)) throw new Error(`Chrome did not write ${pdfPath}`)
  return countPdfPages(readFileSync(pdfPath))
}

/** Load an HTML file and return the DOM after scripts ran. */
export function dumpDom(htmlPath) {
  const r = run(['--virtual-time-budget=5000', '--window-size=1400,2000', '--dump-dom', pathToFileURL(htmlPath).href], { capture: true })
  return r.stdout || ''
}

/** Page count of a PDF made by Chrome (Skia writes one /Type /Page per page). */
export function countPdfPages(buf) {
  const text = buf.toString('latin1')
  const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)
  if (pages) return pages.length
  const counts = [...text.matchAll(/\/Count\s+(\d+)/g)].map((m) => +m[1])
  return counts.length ? Math.max(...counts) : 0
}
