import React, { type ReactNode } from 'react'
import { resolvePublicHref } from '@/lib/site-links'
import type { Media } from '@/payload-types'

type RichPhoto = Pick<Media, 'filename' | 'alt' | 'width' | 'height' | 'caption'> | number | null

type RichNode = {
  type?: string
  text?: string
  format?: number
  tag?: string
  url?: string
  fields?: {
    url?: string
    newTab?: boolean
    blockType?: string
    heading?: string
    photo?: RichPhoto
    story?: { root?: RichNode }
  }
  relationTo?: string
  value?: RichPhoto
  children?: RichNode[]
}

function renderPhoto(photo?: RichPhoto, key?: number) {
  if (!photo || typeof photo !== 'object' || !photo.filename) return null
  return <figure key={key} className="rich-content-photo">
    <img src={`/api/media/file/${encodeURIComponent(photo.filename)}`} alt={photo.alt ?? ''}
      width={photo.width ?? undefined} height={photo.height ?? undefined} loading="lazy" />
    {photo.caption && <figcaption>{photo.caption}</figcaption>}
  </figure>
}

function render(node: RichNode, key: number, headingId?: string): ReactNode {
  if (node.type === 'text') {
    let value: ReactNode = node.text || ''
    if ((node.format || 0) & 1) value = <strong>{value}</strong>
    if ((node.format || 0) & 2) value = <em>{value}</em>
    return <span key={key}>{value}</span>
  }
  if (node.type === 'upload') {
    return node.relationTo === 'media' ? renderPhoto(node.value, key) : null
  }
  if (node.type === 'block' && node.fields?.blockType === 'tribute') {
    const { heading, photo, story } = node.fields
    const [opening, ...rest] = story?.root?.children ?? []
    return <section key={key} className="page-tribute">
      <h2>{heading}</h2>
      <div className="page-tribute-content">
        {renderPhoto(photo)}
        {opening && <div className="page-tribute-opening">{render(opening, 0)}</div>}
        {rest.length > 0 && <div className="page-tribute-story">{rest.map((part, index) => render(part, index))}</div>}
      </div>
    </section>
  }
  const children = node.children?.map((child, index) => render(child, index))
  if (node.type === 'paragraph') return <p key={key}>{children}</p>
  if (node.type === 'heading') {
    if (node.tag === 'h3') return <h3 key={key}>{children}</h3>
    return <h2 key={key} id={headingId} tabIndex={headingId ? -1 : undefined}>{children}</h2>
  }
  if (node.type === 'list') return node.tag === 'ol' ? <ol key={key}>{children}</ol> : <ul key={key}>{children}</ul>
  if (node.type === 'listitem') return <li key={key}>{children}</li>
  if (node.type === 'linebreak') return <br key={key} />
  if (node.type === 'quote') return <blockquote key={key}>{children}</blockquote>
  if (node.type === 'link' || node.type === 'autolink') {
    const url = resolvePublicHref(node.fields?.url || node.url || '')
    if (!url) return <span key={key}>{children}</span>
    const isLocal = (url.startsWith('/') && !url.startsWith('//')) || url.startsWith('#')
    return <a key={key} href={url} {...(node.fields?.newTab && !isLocal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
  }
  return <span key={key}>{children}</span>
}

export function RichContent({ value, text, headingIds }: {
  value?: unknown
  text?: string
  headingIds?: ReadonlyMap<number, string>
}) {
  const root = (value as { root?: RichNode } | null)?.root
  return <div className="rich-content">{root?.children?.length ? root.children.map((node, index) => render(node, index, headingIds?.get(index))) : text?.split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
}
