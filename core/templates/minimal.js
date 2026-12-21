import * as S from './shared.js'

const header = (d) =>
  `<header class="hd"><div class="hd-id"><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
  (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
  `</div><div class="hd-contact">${S.contactLine(d.basics, '  /  ')}</div></header>`

export default {
  id: 'minimal',
  name: 'Minimal',
  description: 'White space, section labels in a left column',
  atsSafe: true,
  defaultAccent: '#0f766e',
  margins: { resume: [13, 15], letter: [18, 22] },

  resume: (d) =>
    header(d) +
    S.summary(d, 'About') +
    S.experience(d) +
    S.projects(d) +
    S.education(d) +
    S.skills(d) +
    S.certifications(d) +
    S.languages(d),

  cover: (d) => `<div class="cv">${S.coverContent(d, { numbered: true })}</div>`,

  letter: (d, o) => header(d) + S.letterBody(d, o),

  css: `
.tpl-minimal{font-family:'Helvetica Neue',Helvetica,'Segoe UI',Arial,sans-serif;color:#262626;font-size:9.5pt;line-height:1.38}
.tpl-minimal .hd{margin-bottom:5pt}
.tpl-minimal .hd-name{font-size:21pt;font-weight:300;letter-spacing:.01em;color:#111;line-height:1.1}
.tpl-minimal .hd-title{font-size:10.5pt;color:var(--accent);margin-top:2pt}
.tpl-minimal .hd-contact{font-size:8.5pt;color:#666;margin-top:5pt}
.tpl-minimal .hd-contact .ci{white-space:nowrap}
.tpl-minimal .ci-sep{color:#bbb}
.tpl-minimal .sec{display:grid;grid-template-columns:27mm 1fr;column-gap:5mm;border-top:.5pt solid #e5e5e5;padding-top:6pt;margin-top:6pt}
.tpl-minimal .sec-title{font-size:7.6pt;font-weight:600;text-transform:uppercase;letter-spacing:.16em;color:var(--accent);padding-top:1.6pt}
.tpl-minimal .entry{margin-top:6pt}
.tpl-minimal .entry:first-child{margin-top:0}
.tpl-minimal .entry-title{font-weight:600;color:#111}
.tpl-minimal .entry-sub{color:#555}
.tpl-minimal .entry-sub::before{content:', '}
.tpl-minimal .entry-meta{font-size:8.5pt;color:#777}
.tpl-minimal .entry-meta span{display:inline}
.tpl-minimal .entry-meta span+span::before{content:' · '}
.tpl-minimal .bullets{margin-top:1.5pt;padding-left:1em}
.tpl-minimal .bullets li{list-style:'–  '}
.tpl-minimal .bullets li::marker{color:#999}
.tpl-minimal .tech{font-size:8.5pt;color:#777}
.tpl-minimal .edu-gpa{font-size:8.7pt;color:#555}
.tpl-minimal .skill-row{margin-top:1pt}
.tpl-minimal .skill-row:first-child{margin-top:0}
.tpl-minimal .skill-cat{font-weight:600;color:#111}
.tpl-minimal .cert-list li+li{margin-top:1pt}
.tpl-minimal .cert-meta{color:#777}
/* letter */
.tpl-minimal.part-letter .hd{padding-bottom:10pt;border-bottom:.5pt solid #e5e5e5}
.tpl-minimal .letter-re{font-weight:600;color:var(--accent)}
/* cover */
.tpl-minimal .cv{height:100%;padding:30mm 26mm 26mm;display:flex;flex-direction:column}
.tpl-minimal .cover-photo{width:28mm;height:28mm;object-fit:cover;filter:grayscale(.15);margin-bottom:auto}
.tpl-minimal .cover-id{margin-top:auto}
.tpl-minimal .cover-name{font-size:38pt;font-weight:200;letter-spacing:-.01em;line-height:1.05;color:#111}
.tpl-minimal .cover-title{font-size:13pt;color:var(--accent);margin-top:6pt;letter-spacing:.02em}
.tpl-minimal .cover-rule{width:12mm;border-top:1pt solid #111;margin:12mm 0 8mm}
.tpl-minimal .cover-tagline{font-size:12pt;line-height:1.55;color:#444;max-width:130mm;font-weight:300}
.tpl-minimal .cover-highlights{margin-top:12mm;max-width:140mm}
.tpl-minimal .cover-highlights li{display:grid;grid-template-columns:12mm 1fr;padding:3.2mm 0;border-top:.5pt solid #e5e5e5;font-size:10.5pt;line-height:1.45}
.tpl-minimal .cover-num{font-size:8.5pt;color:var(--accent);letter-spacing:.1em;padding-top:1.5pt}
.tpl-minimal .cover-contact{margin-top:16mm;font-size:9pt;line-height:1.7;color:#666;display:flex;flex-wrap:wrap;column-gap:8mm}
`,
}
