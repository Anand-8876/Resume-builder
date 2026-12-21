import * as S from './shared.js'

const header = (d) =>
  `<header class="hd"><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
  (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
  `<div class="hd-contact">${S.contactLine(d.basics, '  |  ')}</div></header>`

export default {
  id: 'classic',
  name: 'Classic',
  description: 'Centered serif header, ruled sections',
  atsSafe: true,
  defaultAccent: '#1f2937',
  margins: { resume: [12, 16], letter: [18, 24] },

  resume: (d) =>
    header(d) +
    S.summary(d, 'Professional Summary') +
    S.experience(d, { order: 'company' }) +
    S.projects(d) +
    S.education(d, { order: 'institution' }) +
    S.skills(d) +
    S.certifications(d) +
    S.languages(d),

  cover: (d) => `<div class="cv"><div class="cv-frame">${S.coverContent(d)}</div></div>`,

  letter: (d, o) => header(d) + S.letterBody(d, o),

  css: `
.tpl-classic{font-family:Cambria,Georgia,'Times New Roman',Times,serif;color:#1a1a1a}
.tpl-classic.part-resume{font-size:9.8pt;line-height:1.3}
.tpl-classic .hd{text-align:center;margin-bottom:5pt}
.tpl-classic .hd-name{font-size:21pt;font-weight:normal;letter-spacing:.06em;color:var(--accent);line-height:1.1}
.tpl-classic .hd-title{font-style:italic;font-size:11pt;margin-top:2pt;color:#333}
.tpl-classic .hd-contact{font-size:8.8pt;margin-top:4pt;color:#333}
.tpl-classic .hd-contact .ci{white-space:nowrap}
.tpl-classic .ci-sep{color:#777}
.tpl-classic .sec{margin-top:6.5pt}
.tpl-classic .sec-title{font-size:10pt;font-weight:bold;text-transform:uppercase;letter-spacing:.1em;color:var(--accent);border-bottom:.8pt solid var(--accent);padding-bottom:1pt;margin-bottom:3pt}
.tpl-classic .summary{text-align:justify}
.tpl-classic .entry{margin-top:4pt}
.tpl-classic .entry:first-child{margin-top:0}
.tpl-classic .entry-title{font-weight:bold}
.tpl-classic .entry-sub{display:block;font-style:italic}
.tpl-classic .entry-meta{font-size:9.3pt}
.tpl-classic .entry-loc{font-style:italic;color:#444}
.tpl-classic .bullets{margin-top:1pt}
.tpl-classic .bullets li{margin-top:.8pt}
.tpl-classic .tech{font-size:9.2pt;font-style:italic;color:#333}
.tpl-classic .edu-gpa{font-size:9.3pt}
.tpl-classic .skill-row{margin-top:1pt}
.tpl-classic .skill-cat{font-weight:bold}
.tpl-classic .cert-list li{margin-top:1pt}
.tpl-classic .entry-sub a{font-style:normal;font-size:9pt;color:#444}
/* projects show link next to the name */
.tpl-classic .sec-projects .entry-sub{display:inline;margin-left:6pt;font-style:normal;font-size:9pt;color:#444}
/* letter */
.tpl-classic.part-letter .hd{border-bottom:.8pt solid var(--accent);padding-bottom:8pt}
/* cover */
.tpl-classic .cv{height:100%;padding:22mm}
.tpl-classic .cv-frame{position:relative;height:100%;border:.8pt solid var(--accent);outline:.8pt solid var(--accent);outline-offset:3pt;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20mm 18mm}
.tpl-classic .cover-photo{width:34mm;height:34mm;border-radius:50%;object-fit:cover;margin-bottom:10mm;border:.8pt solid var(--accent)}
.tpl-classic .cover-name{font-size:30pt;letter-spacing:.08em;color:var(--accent);line-height:1.15}
.tpl-classic .cover-title{font-style:italic;font-size:14pt;margin-top:4pt;color:#333}
.tpl-classic .cover-rule{width:40mm;border-top:.8pt solid var(--accent);margin:9mm auto}
.tpl-classic .cover-tagline{font-size:12.5pt;line-height:1.5;max-width:125mm;font-style:italic;color:#222}
.tpl-classic .cover-highlights{margin-top:10mm;max-width:130mm}
.tpl-classic .cover-highlights li{font-size:11pt;line-height:1.45;margin-top:5pt}
.tpl-classic .cover-highlights li::before{content:'\\25C6';color:var(--accent);font-size:7pt;margin-right:7pt;vertical-align:2pt}
.tpl-classic .cover-contact{position:absolute;left:0;right:0;bottom:14mm;font-size:9.5pt;line-height:1.6;color:#333}
`,
}
