import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const lowercase = pathname.toLowerCase()

  // Config redirects match case-insensitively and would also match their own destinations.
  if (lowercase === '/contact' || lowercase === '/donate') {
    if (pathname === lowercase) return NextResponse.next()
    const destination = request.nextUrl.clone()
    destination.pathname = lowercase
    return NextResponse.redirect(destination, 308)
  }

  const headers = new Headers(request.headers)
  headers.set('x-pets4luv-shared-preview', '1')
  return NextResponse.next({ request: { headers } })
}

export const config = { matcher: ['/preview/:path*', '/([cC][oO][nN][tT][aA][cC][tT]|[dD][oO][nN][aA][tT][eE])'] }
