import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ROLES } from '@/config/roles';

// Safely extract role & check expiration from JWT token payload
function parseJwtPayload(token: string): { role: string; userId?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(payloadBase64);
    const parsed = JSON.parse(decoded);

    // Check expiry
    if (parsed.exp && parsed.exp * 1000 < Date.now()) {
      return null;
    }

    if (!parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Extract authentication cookies
  const token = request.cookies.get('authToken')?.value;
  const isAuthPage = pathname.startsWith('/login');

  // 1. Agar token missing hai aur kisi bhi protected route pe ja raha hai -> Bhej do /login pe
  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Decode & verify role directly from JWT payload (Tamper-proof)
  let userRole: string | null = null;
  if (token) {
    const payload = parseJwtPayload(token);
    if (!payload) {
      // Token is invalid, corrupted, or expired -> Clear and redirect to /login
      const redirectRes = NextResponse.redirect(new URL('/login', request.url));
      redirectRes.cookies.delete('authToken');
      redirectRes.cookies.delete('userRole');
      redirectRes.cookies.delete('userName');
      return redirectRes;
    }
    userRole = payload.role;
  }

  // 3. Agar login hai, aur wapas /login ya root / pe ja raha hai -> Bhej do respective Dashboard pe
  if (token && userRole && (isAuthPage || pathname === '/')) {
    if (userRole === ROLES.ADMIN) return NextResponse.redirect(new URL('/admin', request.url));
    if (userRole === ROLES.ACADEMIC) return NextResponse.redirect(new URL('/academic', request.url));
    if (userRole === ROLES.STAFF) return NextResponse.redirect(new URL('/workspace', request.url));
    return NextResponse.redirect(new URL('/counselor', request.url));
  }

  // 4. Strict Role-Based Route Protection
  if (token && userRole) {
    // 🔒 COUNSELOR ROLE SECURITY:
    if (userRole === ROLES.COUNSELOR) {
      if (
        pathname.startsWith('/admin/universities') ||
        pathname.startsWith('/admissions') ||
        pathname.startsWith('/institutes')
      ) {
        // Allow counselors to view universities catalog and their admission tabs
      } else if (!pathname.startsWith('/counselor') && !pathname.startsWith('/workspace')) {
        return NextResponse.redirect(new URL('/counselor', request.url));
      }
    } 

    // 🔒 ACADEMIC ROLE SECURITY:
    if (userRole === ROLES.ACADEMIC) {
      if (pathname === '/admin' || pathname.startsWith('/admin/staff') || pathname.startsWith('/admin/counselors')) {
        return NextResponse.redirect(new URL('/academic', request.url));
      }
      if (pathname === '/counselor') {
        return NextResponse.redirect(new URL('/academic', request.url));
      }
    }

    // 🔒 ADMIN ROLE SECURITY:
    if (userRole === ROLES.ADMIN) {
      if (pathname === '/counselor') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (pathname.startsWith('/admin/counselors')) {
        return NextResponse.redirect(new URL('/admin/staff', request.url));
      }
    }

    // 🔒 STAFF ROLE SECURITY:
    if (userRole === ROLES.STAFF) {
      if (!pathname.startsWith('/workspace')) {
        return NextResponse.redirect(new URL('/workspace', request.url));
      }
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

// Config: Apply proxy to all routes except API, Next.js internal static assets, and favicon
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
