import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Helper function to transform OPD data
function transformOpd(opd: any) {
  return {
    id: opd.id,
    name: opd.nama,
    code: `OPD-${opd.id.slice(-6).toUpperCase()}`,
    pemdaId: opd.pemdaId,
    pemdaName: opd.pemda?.nama || 'Unknown PEMDA',
    address: opd.alamat || '',
    phone: opd.telepon || '',
    email: opd.email || '',
    headOfOffice: opd.kepalaNama || '',
    headOfOfficeNip: opd.kepalaNip || '',
    status: 'active' as const,
    createdAt: opd.createdAt,
    updatedAt: opd.updatedAt
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const opd = await db.opd.findUnique({
      where: { id: params.id },
      include: {
        pemda: true
      }
    })

    if (!opd) {
      return NextResponse.json(
        { error: 'OPD not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(transformOpd(opd))
  } catch (error) {
    console.error('Error fetching OPD:', error)
    return NextResponse.json(
      { error: 'Failed to fetch OPD' },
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
    const { name, address, headOfOffice, headOfOfficeNip, pemdaId, phone, email, status } = body

    if (!name || !pemdaId) {
      return NextResponse.json(
        { error: 'Name and PEMDA are required' },
        { status: 400 }
      )
    }

    const opd = await db.opd.update({
      where: { id: params.id },
      data: {
        nama: name,
        alamat: address,
        telepon: phone,
        email: email,
        kepalaNama: headOfOffice,
        kepalaNip: headOfOfficeNip,
        pemdaId
      },
      include: {
        pemda: true
      }
    })

    return NextResponse.json(transformOpd(opd))
  } catch (error) {
    console.error('Error updating OPD:', error)
    return NextResponse.json(
      { error: 'Failed to update OPD' },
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
    const [relatedPegawais, relatedPrograms, relatedOrders] = await Promise.all([
      db.pegawai.findMany({ where: { opdId: params.id } }),
      db.programKegiatan.findMany({ where: { opdId: params.id } }),
      db.order.findMany({ where: { opdId: params.id } })
    ])

    if (relatedPegawais.length > 0 || relatedPrograms.length > 0 || relatedOrders.length > 0) {
      return NextResponse.json(
        { 
          error: 'Tidak dapat menghapus OPD yang memiliki data terkait (pegawai, program kegiatan, atau order)',
          details: {
            pegawais: relatedPegawais.length,
            programs: relatedPrograms.length,
            orders: relatedOrders.length
          }
        },
        { status: 400 }
      )
    }

    await db.opd.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'OPD berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting OPD:', error)
    return NextResponse.json(
      { error: 'Failed to delete OPD' },
      { status: 500 }
    )
  }
}