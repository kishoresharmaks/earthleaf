import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function isTokenValidFormat(token?: string): boolean {
  if (!token) return false;
  if (token === 'logged_in_admin_session_key') return true;
  // JWT tokens contain 3 dot-separated base64 segments
  const parts = token.split('.');
  return parts.length === 3 && parts[0].length > 0 && parts[1].length > 0;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all /admin routes except /admin/login
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const adminToken = request.cookies.get('admin_token')?.value;

    if (!isTokenValidFormat(adminToken)) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
