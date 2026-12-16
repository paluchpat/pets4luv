import path from 'node:path'
import type { CollectionConfig } from 'payload'
import type { Media as MediaRecord } from '../payload-types'
import { isPublishedFile, readMedia } from '../access/media'
import { isStaff } from '../access'

const uploadRoot = process.env.LOCAL_UPLOAD_DIR || path.resolve(process.cwd(), 'uploads')

export const Media: CollectionConfig = {
  slug: 'media', labels: { singular: 'Approved public photo', plural: 'Approved public photos' },
  admin: {
    // Exclude Media from automatic navigation while keeping it available in upload pickers.
    useAsTitle: 'alt', group: false,
    description: 'Choose a photo, or upload a new one. Only upload photographs approved for public display.',
    defaultColumns: ['filename', 'alt', 'updatedAt'], listSearchableFields: ['alt', 'caption', 'filename'],
    pagination: { defaultLimit: 20, limits: [10, 20, 40] },
  },
  defaultSort: '-updatedAt',
  access: { read: readMedia, create: isStaff, update: isStaff, delete: isStaff },
  hooks: {
    afterRead: [({ doc, req }) => {
      // Serve Payload files from the host visitors are using, including a staged production URL.
      const { csrf, serverURL } = req.payload.config
      const origins = [serverURL, ...csrf].filter(Boolean)
      const filePath = (url?: string | null) => {
        const origin = origins.find(value => url?.startsWith(value + '/api/media/file/'))
        return origin ? url?.slice(origin.length) : url
      }
      const media = doc as MediaRecord
      media.url = filePath(media.url)
      media.thumbnailURL = filePath(media.thumbnailURL)
      if (media.sizes?.card) media.sizes.card.url = filePath(media.sizes.card.url)
      return media
    }],
  },
  upload: {
    pasteURL: false,
    // Payload runs this after file authorization and before either disk or private Blob delivery.
    handlers: [(req, { doc, params }) => {
      const headers = req.responseHeaders ??= new Headers()
      headers.set('Cache-Control', 'private, no-store')
      const updatedAt = (doc as MediaRecord | undefined)?.updatedAt
      if (!updatedAt || req.searchParams?.has('animalPreview') || req.headers.has('range')) return
      if (!isPublishedFile(req, doc.id)) return

      const version = Date.parse(updatedAt)
      if (!Number.isFinite(version)) return
      const current = req.searchParams?.get('v') === String(version)
      const etag = `W/"${doc.id}-${version}-${encodeURIComponent(params.filename)}"`
      headers.set('Cache-Control', `private, max-age=${current ? 3600 : 300}, must-revalidate`)
      headers.set('ETag', etag)
      if (req.headers.get('if-none-match')?.split(',').some(tag => tag.trim() === etag)) {
        return new Response(null, { status: 304 })
      }
    }],
    staticDir: path.resolve(uploadRoot, 'public'), mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    // Use the original image so portrait and landscape previews remain uncropped.
    adminThumbnail: ({ doc }) => typeof doc.url === 'string' && doc.url ? doc.url
      : typeof doc.filename === 'string' ? `/api/media/file/${encodeURIComponent(doc.filename)}` : null,
    imageSizes: [{ name: 'card', width: 800, height: 800, position: 'centre', formatOptions: { format: 'webp' } }],
    formatOptions: { format: 'webp' }, resizeOptions: { width: 1800, withoutEnlargement: true },
  },
  fields: [
    {
      name: 'alt', label: 'Photo description', type: 'text', defaultValue: '',
      admin: { description: 'Alt text is a short description of the photo for people who use screen readers. Example: Poppy resting in a basket.' },
    },
    { name: 'caption', type: 'text' },
    // Payload merges this label into its existing read-only filename field.
    { name: 'filename', label: 'Photo', type: 'text' },
  ],
}
