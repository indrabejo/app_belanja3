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
    phone: pegawai.telepon || '',
    email: pegawai.email || '',
    address: pegawai.alamat || '',
    status: 'active' as const,
    createdAt: pegawai.createdAt,
    updatedAt: pegawai.updatedAt
  }
}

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

    const transformedPegawais = pegawais.map(transformPegawai)
    return NextResponse.json(transformedPegawais)
  } catch (error) {
    console.error('Error fetching pegawais:', error)
    // Return empty array if database fails to avoid invalid foreign key issues
    return NextResponse.json([])
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, nip, position, opdId, phone, email, address } = body

    if (!name || !position || !opdId) {
      return NextResponse.json(
        { error: 'Name, position, and OPD are required' },
        { status: 400 }
      )
    }

    // Create pegawai in database
    const pegawai = await db.pegawai.create({
      data: {
        nama: name,
        nip: nip || '',
        jabatan: position,
        opdId,
        telepon: phone || '',
        email: email || '',
        alamat: address || ''
      },
      include: {
        opd: {
          include: {
            pemda: true
          }
        }
      }
    })

    const transformedPegawai = transformPegawai(pegawai)
    return NextResponse.json(transformedPegawai, { status: 201 })
  } catch (error) {
    console.error('Error creating pegawai:', error)
    return NextResponse.json(
      { error: 'Failed to create pegawai' },
      { status: 500 }
    )
  }
}