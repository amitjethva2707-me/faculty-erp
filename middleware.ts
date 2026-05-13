import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_faculty_portal_2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

// Add routes that don't require authentication
const publicRoutes = [
  '/',
  '/signup',
  '/forgot-password',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/signup',
  '/api/seed',
];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Exclude static assets and next internals
  if (
    path.startsWith('/_next') ||
    path.startsWith('/favicon.ico') ||
    path.startsWith('/public') ||
    path.match(/\.(png|jpg|jpeg|gif|svg|ico)$/)
  ) {
    return NextResponse.next();
  }

  // Allow public routes
  if (publicRoutes.includes(path)) {
    // If user is already logged in and trying to access root (login page), redirect to dashboard
    if (path === '/') {
      const token = request.cookies.get('faculty_token')?.value;
      if (token) {
        try {
          await jwtVerify(token, secretKey);
          return NextResponse.redirect(new URL('/dashboard', request.url));
        } catch (error) {
          // Token invalid, continue to login page
        }
      }
    }
    return NextResponse.next();
  }

  // Check for authentication on protected routes
  const token = request.cookies.get('faculty_token')?.value;

  if (!token) {
    // API route unauthenticated
    if (path.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: 'Unauthorized — please log in' }, { status: 401 });
    }
    // Page route unauthenticated, redirect to login
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.set('redirect', path);
    return NextResponse.redirect(url);
  }

  try {
    // Verify token
    await jwtVerify(token, secretKey);
    return NextResponse.next();
  } catch (error) {
    // Token is invalid/expired
    if (path.startsWith('/api/')) {
      const response = NextResponse.json({ success: false, error: 'Session expired — please log in again' }, { status: 401 });
      response.cookies.delete('faculty_token');
      return response;
    }
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.set('session', 'expired');
    const response = NextResponse.redirect(url);
    response.cookies.delete('faculty_token');
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
