import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log('Login attempt:', { email, password: '***' })

    // Validate required fields
    if (!email || !password) {
      console.log('Missing email or password')
      return NextResponse.json(
        { error: 'Email dan password harus diisi' },
        { status: 400 }
      )
    }

    // Temporary bypass for admin/admin
    if (email === 'admin' && password === 'admin') {
      console.log('Admin login detected - creating temporary user')
      
      const token = jwt.sign(
        { 
          userId: 'temp-admin-id', 
          email: 'admin',
          name: 'Administrator',
          role: 'Administrator'
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      )

      const userData = {
        id: 'temp-admin-id',
        name: 'Administrator',
        email: 'admin',
        role: 'Administrator',
        isActive: true
      }

      console.log('Temporary admin login successful')

      const response = NextResponse.json({
        message: 'Login successful',
        user: userData,
        token
      })

      response.cookies.set('auth_token', token, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 86400
      })

      return response
    }

    // Try to find user in database
    try {
      const user = await db.users.findUnique({
        where: { email },
        include: {
          userGrup: true,
          userKegiatan: true
        }
      })

      if (!user) {
        console.log('User not found:', email)
        return NextResponse.json(
          { error: 'Email atau password salah' },
          { status: 401 }
        )
      }

      console.log('User found:', { id: user.id, name: user.name, isActive: user.isActive })

      if (!user.isActive) {
        console.log('User is inactive:', email)
        return NextResponse.json(
          { error: 'Akun tidak aktif' },
          { status: 401 }
        )
      }

      const isPasswordValid = await bcrypt.compare(password, user.password)
      if (!isPasswordValid) {
        console.log('Invalid password for:', email)
        return NextResponse.json(
          { error: 'Email atau password salah' },
          { status: 401 }
        )
      }

      console.log('Password valid for:', email)

      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          name: user.name,
          role: user.userGrup?.namaGrup || 'Viewer'
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      )

      console.log('Token created for:', email)

      await db.users.update({
        where: { id: user.id },
        data: { updatedAt: new Date() }
      })

      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        nip: user.nip,
        role: user.userGrup?.namaGrup || 'Viewer',
        userGrup: user.userGrup,
        userKegiatan: user.userKegiatan,
        isActive: user.isActive
      }

      console.log('Login successful for:', email)

      const response = NextResponse.json({
        message: 'Login successful',
        user: userData,
        token
      })

      response.cookies.set('auth_token', token, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 86400
      })

      return response

    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { error: 'Database error. Using temporary admin access.' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}