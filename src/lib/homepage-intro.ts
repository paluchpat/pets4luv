import type { SerializedLinkNode, SerializedParagraphNode, SerializedTextNode } from '@payloadcms/richtext-lexical'
import { missionStatement } from './outreach-copy'

const element = { format: '' as const, indent: 0, version: 1, direction: null }

function text(value: string): SerializedTextNode {
  return { type: 'text', version: 1, text: value, detail: 0, format: 0, mode: 'normal', style: '' }
}

function paragraph(...parts: (string | SerializedLinkNode | SerializedTextNode)[]): SerializedParagraphNode {
  return { ...element, type: 'paragraph', textFormat: 0, textStyle: '', children: parts.map(part => typeof part === 'string' ? text(part) : part) }
}

// Keep saved versions and featured previews compatible with the original Lexical field.
export function featuredIntroValue(text: string) {
  return text ? { root: { ...element, type: 'root', children: [paragraph(text)] } } : null
}

/** Shared by the CMS defaults, initial seed, and public fallback. */
export const defaultHomepageIntro = {
  heading: 'Pets4Luv Foundation',
  body: {
    root: {
      ...element,
      type: 'root',
      children: [
        paragraph({ ...text(missionStatement), format: 1 }),
        paragraph('We rely on ', { ...element, type: 'link', version: 3, fields: { linkType: 'custom', newTab: false, url: '/donate' }, children: [text('your donations')] }, ' to give animals the care they need and the chance to find a loving home.'),
      ],
    },
  },
}
