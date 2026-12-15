import { isDeepStrictEqual } from 'node:util'
import type { Animal } from '../payload-types'
import type { CollectionAfterReadHook, CollectionBeforeValidateHook } from 'payload'
import { matchingAnimalDescription, richTextToText, sameDescriptionText } from '../lib/public-content'

const element = { direction: null, format: '' as const, indent: 0, version: 1 }

function editorValue(text: unknown): Animal['descriptionRichText'] {
  if (typeof text !== 'string' || !text.trim()) return null
  return {
    root: {
      ...element, type: 'root',
      children: text.split(/\r?\n/).filter(Boolean).map(line => ({
        ...element, type: 'paragraph', textFormat: 0, textStyle: '',
        children: [{ type: 'text', text: line, version: 1, format: 0, detail: 0, mode: 'normal', style: '' }],
      })),
    },
  }
}

export const readAnimalDescription: CollectionAfterReadHook = ({ doc, req }) => {
  if (req.user && typeof doc.description === 'string') {
    doc.descriptionRichText = matchingAnimalDescription(doc) ?? editorValue(doc.description)
  }
  return doc
}

// Keep the plain-text field usable by search, metadata, and existing API clients.
export const syncAnimalDescription: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data
  const formatted = data.descriptionRichText
  if (formatted && !isDeepStrictEqual(formatted, originalDoc?.descriptionRichText)) {
    const text = richTextToText(formatted)
    if (!sameDescriptionText(text, data.description)) data.description = text
  } else if (!matchingAnimalDescription(data)) {
    data.descriptionRichText = editorValue(data.description)
  }
  return data
}
