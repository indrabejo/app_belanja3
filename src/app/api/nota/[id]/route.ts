import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const nota = await db.nota.findUnique({
      where: { id: params.id },
      include: {
        pihakKetiga: true,
        order: {
          include: {
            pihakKetiga: true
          }
        }
      }
    })

    if (!nota) {
      return NextResponse.json(
        { error: 'Nota not found' },
        { status: 404 }
      )
    }

    const formattedNota = {
      id: nota.id,
      tanggal: nota.tanggal.toISOString().split('T')[0],
      nomorNota: nota.nomorNota,
      pihakKetigaId: nota.pihakKetigaId,
      pihakKetigaNama: nota.pihakKetiga?.namaPerusahaan,
      rincianBarang: nota.rincianBarang || '',
      jumlahTotal: nota.jumlahTotal,
      orderId: nota.orderId,
      orderNomor: nota.order?.nomorOrder,
      filePath: nota.filePath,
      createdAt: nota.createdAt.toISOString(),
      updatedAt: nota.updatedAt.toISOString()
    }

    return NextResponse.json(formattedNota)
  } catch (error) {
    console.error('Error fetching nota:', error)
    return NextResponse.json(
      { error: 'Failed to fetch nota' },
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
    const { tanggal, nomorNota, pihakKetigaId, rincianBarang, jumlahTotal, orderId } = body

    if (!tanggal || !nomorNota || !pihakKetigaId || !jumlahTotal) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const nota = await db.nota.update({
      where: { id: params.id },
      data: {
        tanggal: new Date(tanggal),
        nomorNota,
        pihakKetigaId,
        rincianBarang: rincianBarang || '',
        jumlahTotal: parseFloat(jumlahTotal),
        orderId: orderId || null
      },
      include: {
        pihakKetiga: true,
        order: {
          include: {
            pihakKetiga: true
          }
        }
      }
    })

    const formattedNota = {
      id: nota.id,
      tanggal: nota.tanggal.toISOString().split('T')[0],
      nomorNota: nota.nomorNota,
      pihakKetigaId: nota.pihakKetigaId,
      pihakKetigaNama: nota.pihakKetiga?.namaPerusahaan,
      rincianBarang: nota.rincianBarang || '',
      jumlahTotal: nota.jumlahTotal,
      orderId: nota.orderId,
      orderNomor: nota.order?.nomorOrder,
      filePath: nota.filePath,
      createdAt: nota.createdAt.toISOString(),
      updatedAt: nota.updatedAt.toISOString()
    }

    return NextResponse.json(formattedNota)
  } catch (error) {
    console.error('Error updating nota:', error)
    return NextResponse.json(
      { error: 'Failed to update nota' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.nota.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Nota deleted successfully' })
  } catch (error) {
    console.error('Error deleting nota:', error)
    return NextResponse.json(
      { error: 'Failed to delete nota' },
      { status: 500 }
    )
  }
}