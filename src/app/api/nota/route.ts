import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const notaList = await db.nota.findMany({
      include: {
        pihakKetiga: true,
        order: {
          include: {
            pihakKetiga: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedNota = notaList.map(nota => ({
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
    }))

    return NextResponse.json(formattedNota)
  } catch (error) {
    console.error('Error fetching nota:', error)
    return NextResponse.json(
      { error: 'Failed to fetch nota' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tanggal, nomorNota, pihakKetigaId, rincianBarang, jumlahTotal, orderId } = body

    if (!tanggal || !nomorNota || !pihakKetigaId || !jumlahTotal) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const nota = await db.nota.create({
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

    return NextResponse.json(formattedNota, { status: 201 })
  } catch (error) {
    console.error('Error creating nota:', error)
    return NextResponse.json(
      { error: 'Failed to create nota' },
      { status: 500 }
    )
  }
}