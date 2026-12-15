import { createClient } from '@libsql/client'
import { allowAuthRequest, isAuthRequest, prepareAuthLimits } from '../../src/lib/auth-limits'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { previewDestination, smtpSettings } from '../../src/lib/cms-security'

test('preview redirects accept the CMS page paths and stay on the current site', () => {
  const origin = 'https://site.example'
  const destination = (path: string) => previewDestination(origin + '/api/preview?' + new URLSearchParams({ path }))
  for (const path of ['/', '/about', '/new-page', '/info/adoption', '/info/volunteering']) {
    assert.equal(destination(path)?.href, origin + path)
  }
  for (const path of ['https://elsewhere.example', '//elsewhere.example', '/with spaces', '/admin/login', '/page\n', '/a/../b']) {
    assert.equal(destination(path), null)
  }
})

test('email setup requires complete settings and encrypted delivery', () => {
  const env = { CMS_SMTP_HOST: 'smtp.example', CMS_SMTP_USER: 'sender', CMS_SMTP_PASSWORD: 'fixture', CMS_EMAIL_FROM: 'sender@example.invalid' }
  assert.equal(smtpSettings({}), undefined)
  assert.throws(() => smtpSettings({ CMS_SMTP_HOST: 'smtp.example' }))
  assert.throws(() => smtpSettings({ ...env, CMS_SMTP_PORT: '25' }))
  assert.equal(smtpSettings(env)?.transportOptions?.requireTLS, true)
  assert.equal(smtpSettings({ ...env, CMS_SMTP_PORT: '465' })?.transportOptions?.secure, true)
})

test('hosted sign-in and recovery share an atomic limit across instances without storing raw IPs', async () => {
  const client = createClient({ url: 'file::memory:' })
  try {
    await prepareAuthLimits(client)
    await prepareAuthLimits(client)
    for (const action of ['login', 'forgot-password', 'reset-password']) assert.ok(isAuthRequest(['users', action]))
    assert.equal(isAuthRequest(['users', 'refresh-token']), false)
    const ip = '192.0.2.1'
    const request = (address: string, now: number) => allowAuthRequest(client, 'test-key', new Headers({ 'x-vercel-forwarded-for': address }), now)
    for (let i = 0; i < 20; i++) assert.equal(await request(ip, 1000), true)
    assert.equal(await request(ip, 2000), false)
    assert.equal(await request('192.0.2.2', 2000), true)
    assert.equal(await request(ip, 60000), true)
    const { rows } = await client.execute('SELECT * FROM cms_auth_limits')
    assert.equal(rows.length, 3)
    assert.equal(JSON.stringify(rows).includes(ip), false)
    assert.equal(await request(ip, 180000), true)
    assert.equal((await client.execute('SELECT * FROM cms_auth_limits')).rows.length, 1)
  } finally {
    client.close()
  }
})
