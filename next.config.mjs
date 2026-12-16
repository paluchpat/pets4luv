import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ['sharp'],
  async redirects() {
    return [
      { source: '/our-mission', destination: '/about', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/available-animals', destination: '/animals', permanent: true },
      { source: '/adopt', destination: '/animals', permanent: true },
      { source: '/adoption', destination: '/info/adoption', permanent: true },
      { source: '/cat-adoption-information', destination: '/info/adoption#cat-adoption', permanent: true },
      { source: '/dog-adoption-information', destination: '/info/adoption#dog-adoption', permanent: true },
      { source: '/volunteering', destination: '/info/volunteering', permanent: true },
    ]
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }, {
      source: '/images/:path*',
      headers: [{ key: 'Cache-Control', value: 'private, max-age=3600, must-revalidate' }],
    }, {
      source: '/admin/:path*',
      headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
    }, {
      source: '/preview/:path*',
      headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    }]
  },
})
