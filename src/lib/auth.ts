import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface User {
  id: string
  name: string
  email: string
  nip?: string
  role: string
  isActive: boolean
}

export async function auth(request?: NextRequest): Promise<User | null> {
  try {
    // Get token from cookie or header
    let token = null
    
    if (request) {
      // Try to get from cookie first
      const cookieHeader = request.headers.get('cookie')
      if (cookieHeader) {
        const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
          const [key, value] = cookie.trim().split('=')
          acc[key] = value
          return acc
        }, {} as Record<string, string>)
        
        token = cookies.auth_token
      }
      
      // If not in cookie, try Authorization header
      if (!token) {
        const authHeader = request.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          token = authHeader.substring(7)
        }
      }
    } else {
      // For server-side calls, try to get from global context
      if (typeof window !== 'undefined') {
        token = document.cookie
          .split(';')
          .find(cookie => cookie.trim().startsWith('auth_token='))
          ?.split('=')[1]
      }
    }

    if (!token) {
      console.log('No auth token found')
      return null
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as any
    
    // Return user data
    return {
      id: decoded.userId,
      name: decoded.name,
      email: decoded.email,
      nip: decoded.nip,
      role: decoded.role,
      isActive: true
    }
  } catch (error) {
    console.error('Auth error:', error)
    return null
  }
}