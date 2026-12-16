import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { sqliteAdapter, type SQLiteAdapter } from '@payloadcms/db-sqlite'
import { getPayload, handleEndpoints } from 'payload'
import { formatAdminURL } from 'payload/shared'
import { body, paragraph } from '../../scripts/rich-text-seeds'

test('the production Vercel URL supports CMS photos, featured edits and logout', async (t) => {
  const cmsOrigin = 'https://pets4luv.vercel.app'
  Object.assign(process.env, {
    NODE_ENV: 'test',
    DISABLE_PAYLOAD_HMR: 'true',
    PAYLOAD_SECRET: 'pets4luv-local-logout-test-secret-only',
    VERCEL: '1',
    VERCEL_ENV: 'production',
    VERCEL_URL: 'pets4luv-deployment.vercel.app',
    SITE_URL: 'https://www.pets4luv.org',
    TURSO_DATABASE_URL: 'libsql://unused.example.invalid',
    TURSO_AUTH_TOKEN: 'unused-test-token',
    BLOB_READ_WRITE_TOKEN: 'unused-test-token',
  })
  for (const key of ['VERCEL_BRANCH_URL', 'NEXT_PUBLIC_SERVER_URL', 'PAYLOAD_MIGRATING', 'CMS_SMTP_HOST', 'CMS_SMTP_PORT', 'CMS_SMTP_USER', 'CMS_SMTP_PASSWORD', 'CMS_EMAIL_FROM']) delete process.env[key]

  const { default: hostedConfig } = await import('../../src/payload.config')
  const config = await hostedConfig
  assert.ok(config.csrf.includes('https://www.pets4luv.org'))
  const directory = await mkdtemp(join(tmpdir(), 'pets4luv-logout-'))
  delete process.env.VERCEL
  delete process.env.VERCEL_ENV
  const localDatabase = sqliteAdapter({ client: { url: 'file:' + join(directory, 'cms.db') } })
  const payload = await getPayload({ config: {
    ...config,
    db: { ...config.db, init: localDatabase.init },
    typescript: { ...config.typescript, autoGenerate: false },
  } })
  t.after(async () => {
    const { client } = payload.db as unknown as SQLiteAdapter
    await payload.destroy()
    client.close()
    await rm(directory, { recursive: true, force: true })
  })

  const credentials = { email: 'logout-test@example.invalid', password: 'local-logout-fixture-password' }
  await payload.create({ collection: 'users', data: { ...credentials, name: 'Test admin', role: 'admin' } })
  const login = await payload.login({ collection: 'users', data: credentials })
  const headers = {
    Cookie: `${config.cookiePrefix}-token=${login.token}`,
    Origin: cmsOrigin,
    'Sec-Fetch-Site': 'same-origin',
  }
  const request = (path: string, method: string, data?: unknown) => handleEndpoints({
    config: payload.config,
    request: new Request(new URL(path, cmsOrigin), {
      method,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  })

  const filename = 'editor-photo.webp'
  const filePath = `/api/media/file/${filename}`
  const { id: mediaId } = await payload.db.create({
    collection: 'media',
    data: { filename, mimeType: 'image/webp', url: `${process.env.SITE_URL}${filePath}` },
  })
  const mediaPath = formatAdminURL({
    apiRoute: config.routes.api,
    path: `/media/${mediaId}`,
    serverURL: config.serverURL,
  })
  assert.equal(mediaPath, `/api/media/${mediaId}`)
  const metadata = await request(mediaPath, 'GET')
  assert.equal(metadata.status, 200)
  const image = await metadata.json()
  assert.equal(image.mimeType, 'image/webp')
  assert.equal(image.url, filePath)
  assert.equal(image.thumbnailURL, filePath)

  const intro = body(paragraph('Meet the adoptable animals.'))
  await payload.updateGlobal({ slug: 'homepage', data: { heading: 'Published heading', intro, _status: 'published' } })
  const draft = await request('/api/globals/homepage?draft=true', 'POST', { heading: 'Reviewed heading', intro, _status: 'draft' })
  assert.equal(draft.status, 200)
  assert.equal((await payload.findGlobal({ slug: 'homepage' })).heading, 'Published heading')
  assert.equal((await payload.findGlobal({ slug: 'homepage', draft: true })).heading, 'Reviewed heading')

  const publish = await request('/api/globals/homepage', 'POST', { heading: 'Reviewed heading', intro, _status: 'published' })
  assert.equal(publish.status, 200)
  assert.equal((await payload.findGlobal({ slug: 'homepage' })).heading, 'Reviewed heading')

  const logout = await request('/api/users/logout', 'POST')
  assert.equal(logout.status, 200)
  assert.match(logout.headers.get('set-cookie') ?? '', new RegExp(`^${config.cookiePrefix}-token=;`))
  const afterLogout = await request('/api/users/me', 'GET')
  assert.equal((await afterLogout.json()).user, null)
})
