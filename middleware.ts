import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value || 
                request.headers.get('Authorization')?.replace('Bearer ', '')

  // Allow access to login page and API routes without authentication
  const publicPaths = ['/login', '/api/auth/login', '/api/init-admin', '/api/setup-admin', '/api/users']
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path))

  // TEMPORARY BYPASS: Allow all paths without authentication for development
  // Comment this block out to re-enable authentication
  console.log('TEMPORARY BYPASS: Authentication disabled for development')
  return NextResponse.next()

  if (isPublicPath) {
    return NextResponse.next()
  }

  // Check if token exists and is valid
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    
    // Add user info to request headers for downstream use
    const response = NextResponse.next()
    response.headers.set('x-user-id', decoded.userId)
    response.headers.set('x-user-email', decoded.email)
    response.headers.set('x-user-name', decoded.name)
    response.headers.set('x-user-role', decoded.role)
    
    return response
  } catch (error) {
    // Invalid token - redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('auth_token')
    return response
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}