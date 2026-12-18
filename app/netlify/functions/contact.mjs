import contact from '../../api/contact.mjs'
import { createContactHandler } from '../../server/contact.mjs'
import { respond } from '../../server/netlify-http.mjs'

const draft = createContactHandler({ sendMail: null })
export const config = { path: '/api/contact' }
export default async function inquiry(request, context) {
  const production = context.deploy?.context === 'production'
  return respond(production ? contact : draft, request, context)
}
