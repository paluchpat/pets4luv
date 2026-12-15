import { getPayload } from 'payload'
import type { SQLiteAdapter } from '@payloadcms/db-sqlite'
import { allowAuthRequest, isAuthRequest } from '@/lib/auth-limits'
import config from '@payload-config'
import { REST_GET, REST_POST, REST_DELETE, REST_PATCH, REST_PUT, REST_OPTIONS } from '@payloadcms/next/routes'

export const GET = REST_GET(config)
const post = REST_POST(config)
export async function POST(request: Request, context: { params: Promise<{ slug: string[] }> }) {
  if (process.env.VERCEL === '1' && process.env.VERCEL_ENV !== 'development' && isAuthRequest((await context.params).slug)) {
    const payload = await getPayload({ config })
    const { client } = payload.db as unknown as SQLiteAdapter
    if (!await allowAuthRequest(client, payload.secret, request.headers)) {
      return Response.json({ errors: [{ message: 'Too many attempts. Please try again in a minute.' }] }, {
        status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' },
      })
    }
  }
  return post(request, context)
}

export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const OPTIONS = REST_OPTIONS(config)
