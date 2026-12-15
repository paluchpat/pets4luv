import { createHmac } from 'node:crypto'
import type { Client } from '@libsql/client'

export function isAuthRequest(slug: string[]) {
  return /^users\/(login|forgot-password|reset-password)$/i.test(slug.join('/'))
}

export async function prepareAuthLimits(client: Pick<Client, 'execute'>) {
  await client.execute(`CREATE TABLE IF NOT EXISTS cms_auth_limits (
    minute INTEGER NOT NULL, bucket TEXT NOT NULL, attempts INTEGER NOT NULL,
    PRIMARY KEY (minute, bucket)
  ) WITHOUT ROWID`)
}

// Shared by all Vercel instances. Never persist a raw IP address or email.
// Use a short-lived, keyed identifier and expire old buckets on the next request.
export async function allowAuthRequest(client: Pick<Client, 'batch'>, secret: string, headers: Headers, now = Date.now()) {
  const minute = Math.floor(now / 60_000)
  const address = headers.get('x-vercel-forwarded-for') || headers.get('x-real-ip') || 'unknown'
  const bucket = createHmac('sha256', secret).update(`cms-auth:${minute}:${address}`).digest('hex')
  const [, result] = await client.batch([
    { sql: 'DELETE FROM cms_auth_limits WHERE minute < ?', args: [minute - 1] },
    {
      sql: `INSERT INTO cms_auth_limits (minute, bucket, attempts) VALUES (?, ?, 1)
            ON CONFLICT(minute, bucket) DO UPDATE SET attempts = attempts + 1 WHERE attempts < 20`,
      args: [minute, bucket],
    },
  ], 'write')
  return result.rowsAffected === 1
}
