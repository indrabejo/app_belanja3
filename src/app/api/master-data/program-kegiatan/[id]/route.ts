import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const programKegiatan = await db.programKegiatan.findUnique({
      where: { id }
    })

    if (!programKegiatan) {
      return NextResponse.json(
        { error: 'Program Kegiatan not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(programKegiatan)
  } catch (error) {
    console.error('Error fetching program kegiatan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch program kegiatan' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { 
      namaKegiatan, 
      namaRekening, 
      kodeRekening, 
      anggaranInduk, 
      anggaranPerubahan
    } = body

    const programKegiatan = await db.programKegiatan.update({
      where: { id },
      data: {
        namaKegiatan,
        namaRekening,
        kodeRekening,
        anggaranInduk: anggaranInduk || 0,
        anggaranPerubahan: anggaranPerubahan || 0
      }
    })

    return NextResponse.json(programKegiatan)
  } catch (error) {
    console.error('Error updating program kegiatan:', error)
    return NextResponse.json(
      { error: 'Failed to update program kegiatan' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: 'Program Kegiatan ID is required' },
        { status: 400 }
      )
    }

    // Check if there are related orders
    const relatedOrders = await db.order.findMany({
      where: { programKegiatanId: id }
    })

    if (relatedOrders.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete program kegiatan with existing orders' },
        { status: 400 }
      )
    }

    await db.programKegiatan.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Program Kegiatan deleted successfully' })
  } catch (error) {
    console.error('Error deleting program kegiatan:', error)
    return NextResponse.json(
      { error: 'Failed to delete program kegiatan' },
      { status: 500 }
    )
  }
}