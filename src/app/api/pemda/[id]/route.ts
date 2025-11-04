import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pemda = await db.pemda.findUnique({
      where: { id: params.id }
    })

    if (!pemda) {
      return NextResponse.json(
        { error: 'Pemda not found' },
        { status: 404 }
      )
    }

    // Transform response
    const transformedPemda = {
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
    }

    return NextResponse.json(transformedPemda)
  } catch (error) {
    console.error('Error fetching pemda:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pemda' },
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
    const { name, address, provinsi, phone, email, contactPerson } = body

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    // Update pemda
    const updatedPemda = await db.pemda.update({
      where: { id: params.id },
      data: {
        nama: name,
        alamat: address || '',
        provinsi: provinsi || ''
      }
    })

    // Transform response
    const transformedPemda = {
      id: updatedPemda.id,
      name: updatedPemda.nama,
      code: `PEM-${updatedPemda.id.slice(-6).toUpperCase()}`,
      address: updatedPemda.alamat || '',
      phone: phone || '',
      email: email || '',
      contactPerson: contactPerson || '',
      status: 'active' as const,
      provinsi: updatedPemda.provinsi || '',
      createdAt: updatedPemda.createdAt.toISOString().split('T')[0]
    }

    return NextResponse.json(transformedPemda)
  } catch (error) {
    console.error('Error updating pemda:', error)
    return NextResponse.json(
      { error: 'Failed to update pemda' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if pemda has related OPDs
    const relatedOpds = await db.opd.findMany({
      where: { pemdaId: params.id }
    })

    if (relatedOpds.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete pemda with existing OPDs' },
        { status: 400 }
      )
    }

    // Delete pemda
    await db.pemda.delete({
      where: { id: params.id }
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