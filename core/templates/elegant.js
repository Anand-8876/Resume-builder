import * as S from './shared.js'

const header = (d) =>
  `<header class="hd"><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
  (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
  `<div class="hd-contact">${S.contactLine(d.basics, '   ◦   ')}</div></header>`

export default {
  id: 'elegant',
  name: 'Elegant',
  description: 'Spaced serif headings, fine rules',
  atsSafe: true,
  defaultAccent: '#8a6a3f',
  margins: { resume: [12, 17], letter: [18, 24] },

  resume: (d) =>
    header(d) +
    S.summary(d, 'Profile') +
    S.experience(d) +
    S.projects(d) +
    S.education(d) +
    S.skills(d, { title: 'Expertise' }) +
    S.certifications(d) +
    S.languages(d),

  cover: (d) => `<div class="cv"><div class="cv-frame">${S.coverContent(d)}</div></div>`,

  letter: (d, o) => header(d) + S.letterBody(d, o),

  css: `
.tpl-elegant{font-family:'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;color:#2b2622;font-size:9.9pt}
.tpl-elegant .hd{text-align:center;margin-bottom:4pt}
.tpl-elegant .hd-name{font-size:20pt;font-weight:normal;text-transform:uppercase;letter-spacing:.26em;color:#1d1a17;line-height:1.15;margin-right:-.26em}
.tpl-elegant .hd-title{font-size:9pt;text-transform:uppercase;letter-spacing:.22em;color:var(--accent);margin-top:3pt}
.tpl-elegant .hd-contact{font-size:8.6pt;margin-top:6pt;padding:3.5pt 0;border-top:.5pt solid var(--accent);border-bottom:.5pt solid var(--accent);color:#4a423b}
.tpl-elegant .hd-contact .ci{white-space:nowrap}
.tpl-elegant .ci-sep{color:var(--accent)}
.tpl-elegant .sec{margin-top:8pt}
.tpl-elegant .sec-title{display:flex;align-items:center;gap:8pt;font-size:8.8pt;font-weight:normal;text-transform:uppercase;letter-spacing:.3em;color:var(--accent);margin-bottom:4pt}
.tpl-elegant .sec-title::before,.tpl-elegant .sec-title::after{content:'';flex:1;border-top:.5pt solid color-mix(in srgb,var(--accent) 60%,white)}
.tpl-elegant .summary{text-align:justify;font-style:italic;color:#3d3630}
.tpl-elegant .entry{margin-top:5pt}
.tpl-elegant .entry:first-child{margin-top:0}
.tpl-elegant .entry-title{font-weight:bold;color:#1d1a17}
.tpl-elegant .entry-sub{font-style:italic}
.tpl-elegant .entry-sub::before{content:', ';font-style:normal}
.tpl-elegant .entry-meta{font-size:8.8pt;color:#5d544b;font-style:italic}
.tpl-elegant .entry-meta span{display:inline}
.tpl-elegant .entry-meta span+span::before{content:', '}
.tpl-elegant .bullets{margin-top:1.5pt}
.tpl-elegant .tech{font-size:8.8pt;font-style:italic;color:#5d544b}
.tpl-elegant .edu-gpa{font-size:9pt;color:#4a423b}
.tpl-elegant .skill-row{margin-top:1pt}
.tpl-elegant .skill-cat{font-variant:small-caps;letter-spacing:.06em;font-weight:bold;color:#1d1a17}
.tpl-elegant .cert-list li+li{margin-top:1pt}
.tpl-elegant .cert-meta{font-style:italic;color:#5d544b}
/* letter */
.tpl-elegant .letter-re{font-weight:normal;font-variant:small-caps;letter-spacing:.06em;color:var(--accent)}
/* cover */
.tpl-elegant .cv{height:100%;padding:16mm}
.tpl-elegant .cv-frame{position:relative;height:100%;border:.5pt solid var(--accent);padding:4mm}
.tpl-elegant .cv-frame::before{content:'';position:absolute;inset:3mm;border:.5pt solid var(--accent);pointer-events:none}
.tpl-elegant .cv-frame{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24mm 22mm}
.tpl-elegant .cover-photo{width:30mm;height:38mm;object-fit:cover;margin-bottom:12mm;border:.5pt solid var(--accent);padding:2pt;background:#fff}
.tpl-elegant .cover-name{font-size:28pt;text-transform:uppercase;letter-spacing:.28em;margin-right:-.28em;line-height:1.25;color:#1d1a17}
.tpl-elegant .cover-title{font-size:10.5pt;text-transform:uppercase;letter-spacing:.3em;color:var(--accent);margin-top:7pt}
.tpl-elegant .cover-rule{width:50mm;height:4pt;border-top:.5pt solid var(--accent);border-bottom:.5pt solid var(--accent);margin:11mm auto}
.tpl-elegant .cover-tagline{font-size:13pt;font-style:italic;line-height:1.55;max-width:120mm;color:#3d3630}
.tpl-elegant .cover-highlights{margin-top:11mm;max-width:125mm}
.tpl-elegant .cover-highlights li{font-size:10.8pt;line-height:1.5;padding:2.5mm 0}
.tpl-elegant .cover-highlights li+li{border-top:.5pt solid color-mix(in srgb,var(--accent) 45%,white)}
.tpl-elegant .cover-contact{position:absolute;left:0;right:0;bottom:15mm;font-size:9pt;line-height:1.7;color:#4a423b;letter-spacing:.04em}
`,
}
