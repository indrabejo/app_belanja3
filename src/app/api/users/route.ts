import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET() {
  try {
    const users = await db.user.findMany({
      include: {
        userGrup: true,
        userKegiatan: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform data to match frontend interface
    const transformedUsers = users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.userGrup?.namaGrup || 'Viewer',
      status: user.isActive ? 'active' : 'inactive',
      createdAt: user.createdAt.toISOString().split('T')[0],
      lastLogin: user.updatedAt.toISOString().split('T')[0] // Using updatedAt as fallback
    }))

    return NextResponse.json(transformedUsers)
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, phone, role, status, programKegiatanId } = body

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    // Validate program kegiatan for Operator and Viewer
    if ((role === 'Operator' || role === 'Viewer') && !programKegiatanId) {
      return NextResponse.json(
        { error: 'Program kegiatan is required for Operator and Viewer roles' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Get or create user group
    let userGroup = await db.userGrup.findFirst({
      where: { namaGrup: role }
    })

    if (!userGroup) {
      userGroup = await db.userGrup.create({
        data: {
          namaGrup: role,
          keterangan: `User group for ${role}`
        }
      })
    }

    // Create user
    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || '',
        userGrupId: userGroup.id,
        userKegiatanId: programKegiatanId || null,
        isActive: status === 'active'
      },
      include: {
        userGrup: true,
        userKegiatan: true
      }
    })

    // Transform response (exclude password)
    const transformedUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone || '',
      role: newUser.userGrup?.namaGrup || 'Viewer',
      status: newUser.isActive ? 'active' : 'inactive',
      programKegiatan: newUser.userKegiatan,
      createdAt: newUser.createdAt.toISOString().split('T')[0],
      lastLogin: undefined
    }

    return NextResponse.json(transformedUser, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}