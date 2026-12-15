'use client'

import { TextInput, useField } from '@payloadcms/ui'
import type { RichTextFieldClientProps } from 'payload'
import { featuredIntroValue } from '../../lib/homepage-intro'
import { richTextToText } from '../../lib/public-content'

function singleLine(value: unknown) {
  return richTextToText(value).replace(/\s*[\r\n]+\s*/g, ' ')
}

function validateIntro(value: unknown) {
  return singleLine(value).trim().length > 0 || 'Intro is required.'
}

export function FeaturedIntroField({ field, path, readOnly }: RichTextFieldClientProps) {
  const { disabled, initialValue, setValue, showError, value } = useField({ path, validate: validateIntro })

  return <TextInput
    path={path}
    hasMany={false}
    label={field.label}
    required={field.required}
    readOnly={readOnly || disabled}
    showError={showError}
    value={singleLine(value)}
    onChange={event => {
      const text = event.target.value
      setValue(text === singleLine(initialValue) ? initialValue : featuredIntroValue(text))
    }}
  />
}
