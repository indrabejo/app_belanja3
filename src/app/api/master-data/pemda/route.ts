import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const pemdas = await db.pemda.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(pemdas)
  } catch (error) {
    console.error('Error fetching pemdas:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pemdas' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nama, alamat, provinsi } = body

    const pemda = await db.pemda.create({
      data: {
        nama,
        alamat,
        provinsi
      }
    })

    return NextResponse.json(pemda, { status: 201 })
  } catch (error) {
    console.error('Error creating pemda:', error)
    return NextResponse.json(
      { error: 'Failed to create pemda' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, nama, alamat, provinsi } = body

    const pemda = await db.pemda.update({
      where: { id },
      data: {
        nama,
        alamat,
        provinsi
      }
    })

    return NextResponse.json(pemda)
  } catch (error) {
    console.error('Error updating pemda:', error)
    return NextResponse.json(
      { error: 'Failed to update pemda' },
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
        { error: 'Pemda ID is required' },
        { status: 400 }
      )
    }

    // Check if there are related OPDs
    const relatedOpds = await db.opd.findMany({
      where: { pemdaId: id }
    })

    if (relatedOpds.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete pemda with existing OPDs' },
        { status: 400 }
      )
    }

    await db.pemda.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Pemda deleted successfully' })
  } catch (error) {
    console.error('Error deleting pemda:', error)
    return NextResponse.json(
      { error: 'Failed to delete pemda' },
      { status: 500 }
    )
  }
}