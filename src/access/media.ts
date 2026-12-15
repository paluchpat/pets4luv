import type { SQLiteAdapter } from '@payloadcms/db-sqlite'
import type { Access, PayloadRequest } from 'payload'
import { isStaff } from './index'
import { animalPreviewPhotoIDs } from '../lib/catministrator/animal-review'

// Only the base tables hold what is live. Never include version rows or unpublished documents.
// Query IDs directly to avoid recursively populating Media and fetching page bodies on file requests.
async function publishedPhotos(req: PayloadRequest): Promise<number[]> {
  const { client } = req.payload.db as unknown as SQLiteAdapter
  const { rows } = await client.execute(`
    SELECT photo_id AS id FROM animals_photos
    JOIN animals ON animals.id = animals_photos._parent_id
    WHERE animals._status = 'published' AND photo_id IS NOT NULL
    UNION
    SELECT CASE
      WHEN json_extract(node.value, '$.type') = 'upload'
        AND json_extract(node.value, '$.relationTo') = 'media'
        THEN json_extract(node.value, '$.value')
      WHEN json_extract(node.value, '$.type') = 'block'
        AND json_extract(node.value, '$.fields.blockType') = 'tribute'
        THEN json_extract(node.value, '$.fields.photo')
    END AS id
    FROM pages, json_tree(pages.body) AS node
    WHERE pages._status = 'published' AND node.type = 'object'
  `)
  return rows.flatMap(({ id }) => typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? [id] : [])
}

// A gallery populates multiple relationships on the same request. Never cache across requests.
const publishedByRequest = new WeakMap<PayloadRequest, Promise<number[]>>()

// The file handler runs after authorization. Staff may also open unpublished uploads.
const publishedForFile = new WeakMap<PayloadRequest, number[]>()

export function isPublishedFile(req: PayloadRequest, id: number | string) {
  return publishedForFile.get(req)?.includes(Number(id)) ?? false
}

export const readMedia: Access = async args => {
  const { req, isReadingStaticFile } = args
  const staff = await isStaff(args)
  if (staff && (!isReadingStaticFile || !req.searchParams?.has('v'))) return true
  const token = isReadingStaticFile && req.searchParams?.get('animalPreview')
  if (token && process.env.VERCEL_ENV !== 'production') {
    const photos = await animalPreviewPhotoIDs(req.payload, token)
    return photos.length ? { id: { in: photos } } : false
  }
  const pending = publishedByRequest.get(req) ?? publishedPhotos(req)
  publishedByRequest.set(req, pending)
  const ids = await pending
  if (isReadingStaticFile) publishedForFile.set(req, ids)
  // A constraint makes Payload load the media row for cache validation even for staff.
  if (staff) return { id: { exists: true } }
  return ids.length ? { id: { in: ids } } : false
}
