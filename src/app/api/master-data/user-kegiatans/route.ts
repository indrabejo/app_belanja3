import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const userKegiatans = await db.userKegiatan.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(userKegiatans)
  } catch (error) {
    console.error('Error fetching user activities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user activities' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { namaKegiatan, keterangan } = body

    const userKegiatan = await db.userKegiatan.create({
      data: {
        namaKegiatan,
        keterangan
      }
    })

    return NextResponse.json(userKegiatan, { status: 201 })
  } catch (error) {
    console.error('Error creating user activity:', error)
    return NextResponse.json(
      { error: 'Failed to create user activity' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, namaKegiatan, keterangan } = body

    const userKegiatan = await db.userKegiatan.update({
      where: { id },
      data: {
        namaKegiatan,
        keterangan
      }
    })

    return NextResponse.json(userKegiatan)
  } catch (error) {
    console.error('Error updating user activity:', error)
    return NextResponse.json(
      { error: 'Failed to update user activity' },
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
        { error: 'User activity ID is required' },
        { status: 400 }
      )
    }

    await db.userKegiatan.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'User activity deleted successfully' })
  } catch (error) {
    console.error('Error deleting user activity:', error)
    return NextResponse.json(
      { error: 'Failed to delete user activity' },
      { status: 500 }
    )
  }
}