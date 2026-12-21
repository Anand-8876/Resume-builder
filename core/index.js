// Shared core for the Resume Builder skill and website.
// Plain JavaScript, no dependencies; runs in Node 18+ and modern browsers.

export { normalize, emptyResume, isV1, PARTS, PAPERS, SCHEMA_VERSION } from './schema.js'
export { parseMonth, formatMonth, formatRange, formatLongDate } from './dates.js'
export { renderHTML, resolveOptions, pageContentHeight, fitScale, normFit, MIN_FIT, PAPER_SIZES } from './render.js'
export { TEMPLATES, TEMPLATE_IDS, getTemplate, listTemplates } from './templates/index.js'
export { matchJob, extractKeywords, resumeSections, DICTIONARY_SIZE } from './ats.js'
export { checkResume, estimatePages } from './check.js'
export { measureDocument, fitDocument } from './fit.js'
