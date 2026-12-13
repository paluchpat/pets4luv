import { sharedContentHooks } from '../hooks/shared-content'
import { BlocksFeature, lexicalEditor, UploadFeature } from '@payloadcms/richtext-lexical'
import type { Block, CollectionConfig } from 'payload'
import { isStaff, publishedOrStaff, slugField, slugSourceAdmin } from '../access'
import { draftEditorControls } from '../lib/draft-editor-controls'
import { publicPageHref } from '../lib/main-menu'

const reservedSlugs = new Set(['admin', 'api', 'animals', 'applications', 'info', 'pages', 'media', 'intake-files', 'intakes', 'users', 'knowledge', 'homepage', 'images', 'fonts', 'assets', 'public', 'favicon', 'robots', 'sitemap', 'manifest', 'health'])

const tributeBlock: Block = {
  slug: 'tribute',
  labels: { singular: 'Tribute', plural: 'Tributes' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'story', type: 'richText', required: true },
  ],
}

export function validatePageSlug(value: unknown): true | string {
  const valid = slugField.validate(value)
  if (valid !== true) return valid
  return reservedSlugs.has(value as string) ? 'This address is reserved by the website. Choose another slug.' : true
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    group: false,
    description: 'Edit public pages, including adoption and volunteering information. Save a draft before publishing changes.',
    preview: ({ slug }) => typeof slug === 'string' && validatePageSlug(slug) === true
      ? '/api/preview?' + new URLSearchParams({ path: publicPageHref(slug) }) : null,
    components: { edit: draftEditorControls('Publish page') },
  },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff, readVersions: isStaff },
  versions: { drafts: { autosave: false }, maxPerDoc: 30 },
  fields: [
    { name: 'title', type: 'text', required: true, admin: slugSourceAdmin },
    { ...slugField, validate: validatePageSlug, admin: { ...slugField.admin, description: 'Filled from the title when blank. Existing slugs stay unchanged. Website route names such as animals and info are reserved.' } },
    {
      name: 'body', type: 'richText', required: true, hooks: sharedContentHooks,
      editor: lexicalEditor({ features: ({ rootFeatures }) => [
        ...rootFeatures,
        UploadFeature({ enabledCollections: ['media'] }),
        BlocksFeature({ blocks: [tributeBlock] }),
      ] }),
      admin: { description: 'Contact details and donation links follow Address and links. Keep shared references such as {{phone}}, {{address}}, and {{emailAddress}} in place; the website displays their current values.' },
    },
  ],
}
