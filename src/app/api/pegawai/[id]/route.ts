import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Helper function to transform Pegawai data
function transformPegawai(pegawai: any) {
  return {
    id: pegawai.id,
    name: pegawai.nama,
    nip: pegawai.nip || '',
    position: pegawai.jabatan,
    opdId: pegawai.opdId,
    opdName: pegawai.opd?.nama || 'Unknown OPD',
    phone: '',
    email: '',
    address: '',
    status: 'active' as const,
    createdAt: pegawai.createdAt,
    updatedAt: pegawai.updatedAt
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pegawai = await db.pegawai.findUnique({
      where: { id: params.id },
      include: {
        opd: {
          include: {
            pemda: true
          }
        }
      }
    })

    if (!pegawai) {
      return NextResponse.json(
        { error: 'Pegawai not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(transformPegawai(pegawai))
  } catch (error) {
    console.error('Error fetching pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pegawai' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, nip, position, opdId, phone, email, address, status } = body

    if (!name || !position || !opdId) {
      return NextResponse.json(
        { error: 'Name, position, and OPD are required' },
        { status: 400 }
      )
    }

    const pegawai = await db.pegawai.update({
      where: { id: params.id },
      data: {
        nama: name,
        nip: nip || '',
        jabatan: position,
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

    return NextResponse.json(transformPegawai(pegawai))
  } catch (error) {
    console.error('Error updating pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to update pegawai' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if there are related records
    const [relatedOrdersAsPejabatTeknis, relatedOrdersAsPengurusBarang, relatedOrdersAsKepalaOpd] = await Promise.all([
      db.order.findMany({ where: { pejabatTeknisId: params.id } }),
      db.order.findMany({ where: { pengurusBarangId: params.id } }),
      db.order.findMany({ where: { kepalaOpdId: params.id } })
    ])

    if (relatedOrdersAsPejabatTeknis.length > 0 || relatedOrdersAsPengurusBarang.length > 0 || relatedOrdersAsKepalaOpd.length > 0) {
      return NextResponse.json(
        { 
          error: 'Tidak dapat menghapus pegawai yang memiliki data terkait (order sebagai pejabat teknis, pengurus barang, atau kepala OPD)',
          details: {
            pejabatTeknis: relatedOrdersAsPejabatTeknis.length,
            pengurusBarang: relatedOrdersAsPengurusBarang.length,
            kepalaOpd: relatedOrdersAsKepalaOpd.length
          }
        },
        { status: 400 }
      )
    }

    await db.pegawai.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Pegawai berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to delete pegawai' },
      { status: 500 }
    )
  }
}