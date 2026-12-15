import type { Client } from '@libsql/client'

/** Add the editor field to existing animals and versions without rewriting saved content. */
export async function prepareAnimalDescription(client: Pick<Client, 'transaction'>): Promise<void> {
  const transaction = await client.transaction('write')
  try {
    for (const [table, column] of [['animals', 'description_rich_text'], ['_animals_v', 'version_description_rich_text']]) {
      const { rows } = await transaction.execute(`PRAGMA table_info("${table}")`)
      if (rows.length && !rows.some(row => row.name === column)) {
        await transaction.execute(`ALTER TABLE "${table}" ADD COLUMN "${column}" text`)
      }
    }
    await transaction.commit()
  } finally {
    transaction.close()
  }
}
