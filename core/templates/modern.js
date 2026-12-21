import * as S from './shared.js'

const header = (d) =>
  `<header class="hd"><h1 class="hd-name">${S.esc(d.basics.name || 'Your Name')}</h1>` +
  (d.basics.title ? `<div class="hd-title">${S.esc(d.basics.title)}</div>` : '') +
  `<div class="hd-contact">${S.contactLine(d.basics, '  ·  ')}</div></header>`

export default {
  id: 'modern',
  name: 'Modern',
  description: 'Sans-serif, color accent, skill tags',
  atsSafe: true,
  defaultAccent: '#2563eb',
  margins: { resume: [12, 15], letter: [16, 20] },

  resume: (d) =>
    header(d) +
    S.summary(d, 'Profile') +
    S.skills(d, { style: 'tags' }) +
    S.experience(d) +
    S.projects(d) +
    S.education(d) +
    S.certifications(d) +
    S.languages(d),

  cover: (d) =>
    `<div class="cv"><div class="cv-band"></div><div class="cv-body">${S.coverContent(d)}</div></div>`,

  letter: (d, o) => header(d) + S.letterBody(d, o),

  css: `
.tpl-modern{font-family:'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif;color:#1e293b;font-size:9.6pt}
.tpl-modern .hd{border-bottom:2.5pt solid var(--accent);padding-bottom:6pt;margin-bottom:2pt}
.tpl-modern .hd-name{font-size:22pt;font-weight:700;letter-spacing:-.01em;line-height:1.1;color:#0f172a}
.tpl-modern .hd-title{font-size:11.5pt;font-weight:600;color:var(--accent);margin-top:1pt}
.tpl-modern .hd-contact{font-size:8.6pt;color:#475569;margin-top:4pt}
.tpl-modern .hd-contact .ci{white-space:nowrap}
.tpl-modern .ci-sep{color:#94a3b8}
.tpl-modern .sec{margin-top:8pt}
.tpl-modern .sec-title{display:flex;align-items:center;gap:6pt;font-size:9.5pt;font-weight:700;text-transform:uppercase;letter-spacing:.09em;color:var(--accent);margin-bottom:3.5pt}
.tpl-modern .sec-title::after{content:'';flex:1;border-top:.75pt solid color-mix(in srgb,var(--accent) 35%,white)}
.tpl-modern .summary{color:#334155}
.tpl-modern .entry{margin-top:5pt}
.tpl-modern .entry:first-child{margin-top:0}
.tpl-modern .entry-title{font-weight:700;color:#0f172a}
.tpl-modern .entry-sub{font-weight:600;color:var(--accent)}
.tpl-modern .entry-sub::before{content:'  ·  ';white-space:pre;color:#94a3b8;font-weight:400}
.tpl-modern .entry-meta{font-size:8.6pt;color:#64748b}
.tpl-modern .entry-meta span{display:inline}
.tpl-modern .entry-meta span+span::before{content:'  ·  ';white-space:pre}
.tpl-modern .bullets{margin-top:1.5pt;color:#334155}
.tpl-modern .tech{font-size:8.6pt;color:#64748b;margin-top:1pt}
.tpl-modern .edu-gpa{font-size:8.8pt;color:#475569}
.tpl-modern .skill-group{display:flex;gap:6pt;align-items:baseline;margin-top:2.5pt}
.tpl-modern .skill-group:first-child{margin-top:0}
.tpl-modern .skill-cat{flex:none;width:27mm;font-weight:600;font-size:8.8pt;color:#334155}
.tpl-modern .tags{line-height:1.75}
.tpl-modern .tag{display:inline-block;background:color-mix(in srgb,var(--accent) 11%,white);color:color-mix(in srgb,var(--accent) 80%,black);border-radius:3pt;padding:0 5pt;font-size:8.5pt;line-height:1.55;font-weight:500}
.tpl-modern .cert-list li,.tpl-modern .lang-line{margin-top:1pt}
.tpl-modern .cert-name{font-weight:600}
.tpl-modern .cert-meta{color:#64748b}
/* letter */
.tpl-modern.part-letter{color:#1e293b}
.tpl-modern .letter-re{color:var(--accent)}
/* cover */
.tpl-modern .cv{height:100%;display:flex}
.tpl-modern .cv-band{flex:none;width:16mm;background:var(--accent)}
.tpl-modern .cv-body{flex:1;padding:34mm 24mm 22mm 20mm;display:flex;flex-direction:column;position:relative}
.tpl-modern .cover-photo{width:32mm;height:32mm;border-radius:8pt;object-fit:cover;margin-bottom:9mm}
.tpl-modern .cover-name{font-size:34pt;font-weight:800;letter-spacing:-.02em;line-height:1.05;color:#0f172a}
.tpl-modern .cover-title{font-size:15pt;font-weight:600;color:var(--accent);margin-top:5pt}
.tpl-modern .cover-rule{width:22mm;border-top:3pt solid var(--accent);margin:10mm 0 8mm}
.tpl-modern .cover-tagline{font-size:13pt;line-height:1.5;color:#334155;max-width:140mm}
.tpl-modern .cover-highlights{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-top:14mm}
.tpl-modern .cover-highlights li{border-top:2.5pt solid var(--accent);background:color-mix(in srgb,var(--accent) 6%,white);padding:5mm 5mm 6mm;font-size:10.5pt;line-height:1.45;color:#1e293b}
.tpl-modern .cover-contact{margin-top:auto;font-size:9.5pt;line-height:1.7;color:#475569;border-top:.75pt solid #cbd5e1;padding-top:5mm;display:grid;grid-template-columns:1fr 1fr;column-gap:8mm}
`,
}
