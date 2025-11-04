import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const opds = await db.opd.findMany({
      include: {
        pemda: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(opds)
  } catch (error) {
    console.error('Error fetching opds:', error)
    return NextResponse.json(
      { error: 'Failed to fetch opds' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nama, alamat, kepalaNama, kepalaNip, pemdaId } = body

    const opd = await db.opd.create({
      data: {
        nama,
        alamat,
        kepalaNama,
        kepalaNip,
        pemdaId
      },
      include: {
        pemda: true
      }
    })

    return NextResponse.json(opd, { status: 201 })
  } catch (error) {
    console.error('Error creating opd:', error)
    return NextResponse.json(
      { error: 'Failed to create opd' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, nama, alamat, kepalaNama, kepalaNip, pemdaId } = body

    const opd = await db.opd.update({
      where: { id },
      data: {
        nama,
        alamat,
        kepalaNama,
        kepalaNip,
        pemdaId
      },
      include: {
        pemda: true
      }
    })

    return NextResponse.json(opd)
  } catch (error) {
    console.error('Error updating opd:', error)
    return NextResponse.json(
      { error: 'Failed to update opd' },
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
        { error: 'OPD ID is required' },
        { status: 400 }
      )
    }

    // Check if there are related records
    const [relatedPegawais, relatedPrograms, relatedOrders] = await Promise.all([
      db.pegawai.findMany({ where: { opdId: id } }),
      db.programKegiatan.findMany({ where: { opdId: id } }),
      db.order.findMany({ where: { opdId: id } })
    ])

    if (relatedPegawais.length > 0 || relatedPrograms.length > 0 || relatedOrders.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete OPD with existing related records' },
        { status: 400 }
      )
    }

    await db.opd.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'OPD deleted successfully' })
  } catch (error) {
    console.error('Error deleting opd:', error)
    return NextResponse.json(
      { error: 'Failed to delete opd' },
      { status: 500 }
    )
  }
}