import classic from './classic.js'
import modern from './modern.js'
import minimal from './minimal.js'
import elegant from './elegant.js'
import creative from './creative.js'

export const TEMPLATES = { classic, modern, minimal, elegant, creative }
export const TEMPLATE_IDS = Object.keys(TEMPLATES)

/** Template by id (case-insensitive). Unknown ids throw with the valid list. */
export function getTemplate(id) {
  const key = String(id || 'classic').toLowerCase()
  const t = TEMPLATES[key]
  if (!t) throw new Error(`Unknown template "${id}". Use one of: ${TEMPLATE_IDS.join(', ')}`)
  return t
}

/** Name, description, ATS safety and default accent for pickers. */
export function listTemplates() {
  return TEMPLATE_IDS.map((id) => {
    const t = TEMPLATES[id]
    return { id, name: t.name, description: t.description, atsSafe: t.atsSafe, defaultAccent: t.defaultAccent }
  })
}
