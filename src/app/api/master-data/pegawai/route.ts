import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const pegawais = await db.pegawai.findMany({
      include: {
        opd: {
          include: {
            pemda: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(pegawais)
  } catch (error) {
    console.error('Error fetching pegawais:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pegawais' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nama, nip, jabatan, opdId } = body

    const pegawai = await db.pegawai.create({
      data: {
        nama,
        nip,
        jabatan,
        opdId
      },
      include: {
        opd: {
          include: {
            pemda: true
          }
        }
      }
    })

    return NextResponse.json(pegawai, { status: 201 })
  } catch (error) {
    console.error('Error creating pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to create pegawai' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, nama, nip, jabatan, opdId } = body

    const pegawai = await db.pegawai.update({
      where: { id },
      data: {
        nama,
        nip,
        jabatan,
        opdId
      },
      include: {
        opd: {
          include: {
            pemda: true
          }
        }
      }
    })

    return NextResponse.json(pegawai)
  } catch (error) {
    console.error('Error updating pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to update pegawai' },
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
        { error: 'Pegawai ID is required' },
        { status: 400 }
      )
    }

    // Check if there are related records
    const [relatedOrdersAsPejabatTeknis, relatedOrdersAsPengurusBarang, relatedOrdersAsKepalaOpd] = await Promise.all([
      db.order.findMany({ where: { pejabatTeknisId: id } }),
      db.order.findMany({ where: { pengurusBarangId: id } }),
      db.order.findMany({ where: { kepalaOpdId: id } })
    ])

    if (relatedOrdersAsPejabatTeknis.length > 0 || relatedOrdersAsPengurusBarang.length > 0 || relatedOrdersAsKepalaOpd.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete pegawai with existing related records' },
        { status: 400 }
      )
    }

    await db.pegawai.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Pegawai deleted successfully' })
  } catch (error) {
    console.error('Error deleting pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to delete pegawai' },
      { status: 500 }
    )
  }
}