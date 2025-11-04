import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const userGrups = await db.userGrup.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(userGrups)
  } catch (error) {
    console.error('Error fetching user groups:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user groups' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { namaGrup, keterangan } = body

    const userGrup = await db.userGrup.create({
      data: {
        namaGrup,
        keterangan
      }
    })

    return NextResponse.json(userGrup, { status: 201 })
  } catch (error) {
    console.error('Error creating user group:', error)
    return NextResponse.json(
      { error: 'Failed to create user group' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, namaGrup, keterangan } = body

    const userGrup = await db.userGrup.update({
      where: { id },
      data: {
        namaGrup,
        keterangan
      }
    })

    return NextResponse.json(userGrup)
  } catch (error) {
    console.error('Error updating user group:', error)
    return NextResponse.json(
      { error: 'Failed to update user group' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'User group ID is required' },
        { status: 400 }
      )
    }

    await db.userGrup.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'User group deleted successfully' })
  } catch (error) {
    console.error('Error deleting user group:', error)
    return NextResponse.json(
      { error: 'Failed to delete user group' },
      { status: 500 }
    )
  }
}