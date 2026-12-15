import { previewDestination } from '@/lib/cms-security'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || !['admin', 'editor'].includes(String(user.role))) return Response.json({ error: 'Staff login required for preview.' }, { status: 401 })
  const destination = previewDestination(request.url)
  if (!destination) return Response.json({ error: 'Invalid preview path.' }, { status: 400 })
  ;(await draftMode()).enable()
  return Response.redirect(destination, 307)
}
