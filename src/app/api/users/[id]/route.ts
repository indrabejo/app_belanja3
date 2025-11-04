import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, email, password, phone, role, status } = body
    const userId = params.id

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await db.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if email is already used by another user
    const emailExists = await db.user.findFirst({
      where: {
        email,
        NOT: {
          id: userId
        }
      }
    })

    if (emailExists) {
      return NextResponse.json(
        { error: 'Email is already used by another user' },
        { status: 400 }
      )
    }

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

    // Prepare update data
    const updateData: any = {
      name,
      email,
      phone: phone || '',
      userGrupId: userGroup.id,
      isActive: status === 'active'
    }

    // Only update password if provided
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    // Update user
    const updatedUser = await db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        userGrup: true
      }
    })

    // Transform response (exclude password)
    const transformedUser = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone || '',
      role: updatedUser.userGrup?.namaGrup || 'Viewer',
      status: updatedUser.isActive ? 'active' : 'inactive',
      createdAt: updatedUser.createdAt.toISOString().split('T')[0],
      lastLogin: updatedUser.updatedAt.toISOString().split('T')[0]
    }

    return NextResponse.json(transformedUser)
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id

    // Check if user exists
    const existingUser = await db.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Delete user
    await db.user.delete({
      where: { id: userId }
    })

    return NextResponse.json(
      { message: 'User deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}