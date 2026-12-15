import path from 'node:path'
import type { CollectionConfig } from 'payload'
import { readMedia } from '../access/media'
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
  upload: {
    pasteURL: false,
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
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
