import { prepareAuthLimits } from '../src/lib/auth-limits'
import type { SQLiteAdapter } from '@payloadcms/db-sqlite'

// Suppress development schema push and HMR before loading Payload or the config.
process.env.PAYLOAD_MIGRATING = 'true'
process.env.DISABLE_PAYLOAD_HMR = 'true'

const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config')
const { prepareHomepageIntro } = await import('./homepage-intro-schema')
const { prepareWebsiteSettings } = await import('./website-settings-schema')
const { prepareInformationPages } = await import('./information-pages-schema')
const { cleanupRetiredSchema } = await import('./cleanup-retired-schema')
const { prepareOptionalFields } = await import('./optional-fields-schema')
const { prepareAnimalDescription } = await import('./animal-description-schema')
const { prepareMainMenuSchema } = await import('./main-menu-schema')
const { legacyTelegramEditors, prepareTelegramUsers } = await import('./telegram-users-schema')
const { seedMainMenu } = await import('./main-menu-seed')
const resolvedConfig = await config

// The build generates types next; avoid Payload's unawaited development child process.
const payload = await getPayload({
  config: { ...resolvedConfig, logger: 'sync', typescript: { ...resolvedConfig.typescript, autoGenerate: false } },
  disableOnInit: true,
})
const client = (payload.db as unknown as SQLiteAdapter).client
try {
  if (process.env.TURSO_DATABASE_URL) await prepareAuthLimits(client)
  await prepareTelegramUsers(client, process.env.TURSO_DATABASE_URL ? undefined : legacyTelegramEditors)
  await prepareWebsiteSettings(client)
  await prepareHomepageIntro(client)
  await prepareInformationPages(client)
  await prepareOptionalFields(client)
  await prepareAnimalDescription(client)
  await cleanupRetiredSchema(client)
  await prepareMainMenuSchema(client)
  await seedMainMenu(payload)
} finally {
  try {
    await payload.destroy()
  } finally {
    // Payload's SQLite adapter destroy clears its schema but does not close this client.
    client.close()
  }
}
console.log('CMS storage is ready. Existing content and drafts were preserved.')
