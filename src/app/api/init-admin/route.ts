import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('Initializing admin user...')
    
    // Check if admin user already exists
    const existingAdmin = await db.user.findUnique({
      where: { email: 'admin' }
    })

    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.id)
      return NextResponse.json(
        { message: 'Admin user already exists' },
        { status: 200 }
      )
    }

    // Create Admin user group if it doesn't exist
    let adminGroup = await db.userGrup.findFirst({
      where: { namaGrup: 'Administrator' }
    })

    if (!adminGroup) {
      adminGroup = await db.userGrup.create({
        data: {
          namaGrup: 'Administrator',
          keterangan: 'System administrator with full access'
        }
      })
      console.log('Created Administrator group:', adminGroup.id)
    }

    // Hash the default password
    const hashedPassword = await bcrypt.hash('admin', 10)
    console.log('Password hashed successfully')

    // Create admin user
    const adminUser = await db.user.create({
      data: {
        name: 'Administrator',
        email: 'admin',
        password: hashedPassword,
        userGrupId: adminGroup.id,
        isActive: true
      },
      include: {
        userGrup: true
      }
    })

    console.log('Admin user created successfully:', {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.userGrup?.namaGrup
    })

    return NextResponse.json({
      message: 'Admin user created successfully',
      user: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.userGrup?.namaGrup
      }
    })

  } catch (error) {
    console.error('Error creating admin user:', error)
    return NextResponse.json(
      { error: 'Failed to create admin user: ' + error.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Call the POST function to initialize admin
    return await POST()
  } catch (error) {
    console.error('Error in GET init-admin:', error)
    return NextResponse.json(
      { error: 'Failed to initialize admin: ' + error.message },
      { status: 500 }
    )
  }
}