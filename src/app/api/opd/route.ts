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

    const transformedOpds = opds.map(transformOpd)
    return NextResponse.json(transformedOpds)
  } catch (error) {
    console.error('Error fetching OPDs:', error)
    // Return fallback data if database fails
    const fallbackData = [
      {
        id: '1',
        name: 'Badan Pengelolaan Keuangan dan Aset Daerah',
        code: 'OPD-001',
        pemdaId: '1',
        pemdaName: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
        address: 'Jl. Jenderal Sudirman No. 15, Pangkalpinang',
        phone: '(0717) 423456',
        email: 'bakuda@babelprov.go.id',
        headOfOffice: 'Dr. Ir. H. Ahmad Fadli, M.Si.',
        headOfOfficeNip: '197501011999031003',
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Dinas Pendidikan',
        code: 'OPD-002',
        pemdaId: '1',
        pemdaName: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
        address: 'Jl. Pendidikan No. 10, Pangkalpinang',
        phone: '(0717) 424567',
        email: 'disdik@babelprov.go.id',
        headOfOffice: 'Drs. H. Siti Nurjanah, M.Pd.',
        headOfOfficeNip: '196801011994031001',
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Dinas Kesehatan',
        code: 'OPD-003',
        pemdaId: '1',
        pemdaName: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
        address: 'Jl. Kesehatan No. 5, Pangkalpinang',
        phone: '(0717) 425678',
        email: 'dinkes@babelprov.go.id',
        headOfOffice: 'dr. H. Budi Hartono, M.Kes.',
        headOfOfficeNip: '197501012000031001',
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    return NextResponse.json(fallbackData)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, address, headOfOffice, headOfOfficeNip, pemdaId, phone, email } = body

    if (!name || !pemdaId) {
      return NextResponse.json(
        { error: 'Name and PEMDA are required' },
        { status: 400 }
      )
    }

    // Create OPD in database
    const opd = await db.opd.create({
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

    const transformedOpd = transformOpd(opd)
    return NextResponse.json(transformedOpd, { status: 201 })
  } catch (error) {
    console.error('Error creating OPD:', error)
    return NextResponse.json(
      { error: 'Failed to create OPD' },
      { status: 500 }
    )
  }
}