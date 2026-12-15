import type { NodemailerAdapterArgs } from '@payloadcms/email-nodemailer'

export function previewDestination(requestURL: string): URL | null {
  const source = new URL(requestURL)
  const path = source.searchParams.get('path') ?? '/'
  // All CMS preview buttons point to the homepage, a page slug or an information page.
  if (!/^\/(?:(?:info\/)?[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(path)) return null
  const destination = new URL(path, source)
  return destination.origin === source.origin ? destination : null
}

export function smtpSettings(env: Record<string, string | undefined>): NodemailerAdapterArgs | undefined {
  const { CMS_SMTP_HOST: host, CMS_SMTP_USER: user, CMS_SMTP_PASSWORD: pass, CMS_EMAIL_FROM: from } = env
  if (![host, user, pass, from, env.CMS_SMTP_PORT].some(Boolean)) return
  const port = Number(env.CMS_SMTP_PORT || 587)
  if (!host || !user || !pass || !from || ![465, 587].includes(port)) {
    throw new Error('Set all CMS SMTP credentials and a sender address. Use port 465 or 587.')
  }
  return {
    defaultFromName: 'Pets4Luv',
    defaultFromAddress: from,
    skipVerify: true, // Do not connect to the mail server at build time.
    transportOptions: {
      host, port, secure: port === 465, requireTLS: true, auth: { user, pass },
      disableFileAccess: true, disableUrlAccess: true,
    },
  }
}
