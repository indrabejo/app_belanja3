import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const pemdas = await db.pemda.findMany({
      orderBy: {
        nama: 'asc'
      }
    })

    // Transform data to match frontend interface
    const transformedPemdas = pemdas.map(pemda => ({
      id: pemda.id,
      name: pemda.nama,
      code: `PEM-${pemda.id.slice(-6).toUpperCase()}`,
      address: pemda.alamat || '',
      phone: '',
      email: '',
      contactPerson: '',
      status: 'active' as const,
      provinsi: pemda.provinsi || '',
      createdAt: pemda.createdAt.toISOString().split('T')[0]
    }))

    return NextResponse.json(transformedPemdas)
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
    const { name, address, provinsi, phone, email, contactPerson } = body

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    // Create pemda
    const newPemda = await db.pemda.create({
      data: {
        nama: name,
        alamat: address || '',
        provinsi: provinsi || ''
      }
    })

    // Transform response
    const transformedPemda = {
      id: newPemda.id,
      name: newPemda.nama,
      code: `PEM-${newPemda.id.slice(-6).toUpperCase()}`,
      address: newPemda.alamat || '',
      phone: phone || '',
      email: email || '',
      contactPerson: contactPerson || '',
      status: 'active' as const,
      provinsi: newPemda.provinsi || '',
      createdAt: newPemda.createdAt.toISOString().split('T')[0]
    }

    return NextResponse.json(transformedPemda, { status: 201 })
  } catch (error) {
    console.error('Error creating pemda:', error)
    return NextResponse.json(
      { error: 'Failed to create pemda' },
      { status: 500 }
    )
  }
}