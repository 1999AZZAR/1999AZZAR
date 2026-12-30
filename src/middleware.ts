import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || ''
  if (host.toLowerCase().split(':')[0] === 'azzar.netlify.app') {
    const url = new URL(request.url)
    url.host = 'glassgallery.my.id'
    url.protocol = 'https:'
    return NextResponse.redirect(url, 301)
  }

  const { pathname } = request.nextUrl

  if (pathname === '/porto') {
    const url = request.nextUrl.clone()
    url.pathname = '/projects'
    return NextResponse.redirect(url, 301)
  }

  if (pathname.startsWith('/cv')) {
    const url = request.nextUrl.clone()
    const rest = pathname.replace(/^\/cv/, '') || '/'

    if (rest === '/' || rest === '') {
      url.pathname = '/cv/index.html'
    } else if (rest.endsWith('/')) {
      url.pathname = `/cv${rest}index.html`
    } else if (!rest.endsWith('.html')) {
      url.pathname = `/cv${rest}.html`
    } else {
      url.pathname = pathname
    }

    const res = NextResponse.rewrite(url)
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
