import * as S from './shared.js'

// Two columns with a colored sidebar. Less ATS-safe: some parsers read the
// columns out of order. The DOM order puts the main column first so text
// extraction still reads name, summary and experience before the sidebar.

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

const avatar = (b) => S.photo(b, 'cr-photo') || (b.name ? `<div class="cr-initials">${S.esc(initials(b.name))}</div>` : '')

const sideContact = (b) =>
  `<section class="sec sec-contact"><h2 class="sec-title">Contact</h2><div class="sec-body">${S.contacts(b)
    .map((c) => `<div class="ci ci-${c.kind}">${c.html}</div>`)
    .join('')}</div></section>`

export default {
  id: 'creative',
  name: 'Creative',
  description: 'Two columns, colored sidebar, photo',
  atsSafe: false,
  defaultAccent: '#1e4d5c',
  margins: { resume: [0, 0], letter: [0, 0] },

  resume: (d) =>
    `<div class="cr">` +
    `<main class="cr-main"><header class="hd"><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
    (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
    `</header>` +
    S.summary(d, 'About Me') +
    S.experience(d) +
    S.projects(d) +
    S.education(d) +
    `</main>` +
    `<aside class="cr-side">${avatar(d.basics)}${sideContact(d.basics)}${S.skills(d)}${S.certifications(d, { style: 'list' })}${S.languages(d, { style: 'list' })}</aside>` +
    `</div>`,

  cover: (d) =>
    `<div class="cv"><div class="cv-top">${avatar(d.basics)}</div><div class="cv-body">${S.coverContent(d, { withPhoto: false })}</div></div>`,

  letter: (d, o) =>
    `<div class="lt"><header class="lt-hd"><div><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
    (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
    `</div><div class="lt-contact">${S.contacts(d.basics)
      .map((c) => `<div class="ci ci-${c.kind}">${c.html}</div>`)
      .join('')}</div></header><div class="lt-body">${S.letterBody(d, o)}</div></div>`,

  css: `
.tpl-creative{font-family:'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif;color:#1f2933;font-size:9.4pt}
.tpl-creative.part-resume .part-body{min-height:calc((var(--page-h) - .5mm) / var(--fit))}
.tpl-creative .cr{display:grid;grid-template-columns:1fr 64mm;min-height:calc((var(--page-h) - .5mm) / var(--fit, 1));background:linear-gradient(to left,var(--accent) 64mm,#fff 64mm)}
.tpl-creative .cr-main{padding:13mm 10mm 12mm 13mm;grid-column:1;grid-row:1;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.tpl-creative .cr-side{grid-column:2;grid-row:1;color:#fff;padding:13mm 8mm 12mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.tpl-creative .hd-name{font-size:24pt;font-weight:800;line-height:1.05;letter-spacing:-.01em;color:var(--accent)}
.tpl-creative .hd-title{font-size:11.5pt;font-weight:600;color:#52606d;margin-top:3pt;text-transform:uppercase;letter-spacing:.08em}
.tpl-creative .cr-main .sec{margin-top:9pt}
.tpl-creative .cr-main .sec-title{font-size:10pt;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:var(--accent);margin-bottom:4pt;padding-bottom:2pt;border-bottom:1.5pt solid color-mix(in srgb,var(--accent) 25%,white)}
.tpl-creative .summary{color:#3e4c59}
.tpl-creative .entry{margin-top:6pt}
.tpl-creative .entry:first-child{margin-top:0}
.tpl-creative .entry-head{display:block}
.tpl-creative .entry-title{font-weight:700;color:#1f2933;display:block}
.tpl-creative .entry-sub{font-weight:600;color:var(--accent)}
.tpl-creative .entry-meta{text-align:left;font-size:8.5pt;color:#7b8794}
.tpl-creative .entry-main,.tpl-creative .entry-meta{display:inline}
.tpl-creative .entry-meta span{display:inline}
.tpl-creative .entry-main:has(.entry-sub)+.entry-meta:not(:empty)::before{content:'  |  ';white-space:pre;color:#cbd2d9}
.tpl-creative .entry-meta span+span::before{content:' · '}
.tpl-creative .bullets{margin-top:1.5pt;color:#3e4c59}
.tpl-creative .tech{font-size:8.5pt;color:#7b8794}
.tpl-creative .edu-gpa{font-size:8.7pt;color:#52606d}
.tpl-creative .cr-photo,.tpl-creative .cr-initials{width:34mm;height:34mm;border-radius:50%;margin:0 auto 7mm;border:2.5pt solid rgba(255,255,255,.85)}
.tpl-creative .cr-photo{object-fit:cover}
.tpl-creative .cr-initials{display:flex;align-items:center;justify-content:center;font-size:26pt;font-weight:300;letter-spacing:.05em;color:#fff;background:rgba(255,255,255,.12)}
.tpl-creative .cr-side .sec{margin-top:8mm}
.tpl-creative .cr-side .sec:first-of-type{margin-top:0}
.tpl-creative .cr-side .sec-title{font-size:8.8pt;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:#fff;margin-bottom:5pt;padding-bottom:3pt;border-bottom:.75pt solid rgba(255,255,255,.35)}
.tpl-creative .cr-side{font-size:8.7pt;line-height:1.45}
.tpl-creative .cr-side .ci{word-break:break-word;margin-top:3pt;color:rgba(255,255,255,.92)}
.tpl-creative .cr-side .skill-row{color:rgba(255,255,255,.88)}
.tpl-creative .cr-side .skill-row+.skill-row{margin-top:5pt}
.tpl-creative .cr-side .skill-cat{display:block;font-weight:700;color:#fff;margin-bottom:1pt}
.tpl-creative .cr-side .cert-list li+li,.tpl-creative .cr-side .lang-list li+li{margin-top:4pt}
.tpl-creative .cr-side .cert-name{display:block;font-weight:600;color:#fff}
.tpl-creative .cr-side .cert-meta{display:block;color:rgba(255,255,255,.75)}
.tpl-creative .cr-side .lang-level{color:rgba(255,255,255,.7)}
.tpl-creative .cr-side a{color:inherit}
/* letter */
.tpl-creative .lt-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:10mm;background:var(--accent);color:#fff;padding:14mm 20mm 9mm}
.tpl-creative .lt-hd .hd-name{color:#fff;font-size:22pt}
.tpl-creative .lt-hd .hd-title{color:rgba(255,255,255,.8)}
.tpl-creative .lt-contact{font-size:8.6pt;line-height:1.55;text-align:right;color:rgba(255,255,255,.9)}
.tpl-creative .lt-body{padding:4mm 22mm 18mm}
.tpl-creative.part-letter{font-size:10.3pt}
.tpl-creative .letter-re{color:var(--accent)}
/* cover */
.tpl-creative .cv{height:100%;display:flex;flex-direction:column}
.tpl-creative .cv-top{height:38%;background:var(--accent);display:flex;align-items:flex-end;justify-content:center;flex:none}
.tpl-creative .cv-top .cr-photo,.tpl-creative .cv-top .cr-initials{width:48mm;height:48mm;margin:0 0 -24mm;border:4pt solid #fff;font-size:36pt}
.tpl-creative .cv-top .cr-initials{background:color-mix(in srgb,var(--accent) 80%,white)}
.tpl-creative .cv-body{flex:1;padding:32mm 26mm 18mm;text-align:center;display:flex;flex-direction:column;align-items:center}
.tpl-creative .cover-name{font-size:30pt;font-weight:800;color:var(--accent);line-height:1.1;letter-spacing:-.01em}
.tpl-creative .cover-title{font-size:12pt;font-weight:600;text-transform:uppercase;letter-spacing:.14em;color:#52606d;margin-top:5pt}
.tpl-creative .cover-rule{width:16mm;border-top:3pt solid var(--accent);margin:8mm auto 7mm}
.tpl-creative .cover-tagline{font-size:12.5pt;line-height:1.5;color:#3e4c59;max-width:135mm}
.tpl-creative .cover-highlights{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:10mm;text-align:left;width:100%}
.tpl-creative .cover-highlights li{background:color-mix(in srgb,var(--accent) 8%,white);border-left:3pt solid var(--accent);padding:4mm 5mm;font-size:10pt;line-height:1.45}
.tpl-creative .cover-contact{margin-top:auto;display:flex;flex-wrap:wrap;justify-content:center;column-gap:7mm;font-size:9pt;color:#52606d;line-height:1.7}
`,
}
