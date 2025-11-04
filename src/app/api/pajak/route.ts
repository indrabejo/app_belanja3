import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const pajakRecords = await db.pajakRecord.findMany({
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(pajakRecords)
  } catch (error) {
    console.error('Error fetching pajak records:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pajak records' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      orderId,
      jenisPajak,
      persentase,
      nilaiSebelumPajak,
      nilaiPajak,
      nilaiSetelahPajak,
      keterangan
    } = body

    const pajakRecord = await db.pajakRecord.create({
      data: {
        orderId,
        jenisPajak,
        persentase,
        nilaiSebelumPajak,
        nilaiPajak,
        nilaiSetelahPajak,
        keterangan: keterangan || null
      },
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true
          }
        }
      }
    })

    return NextResponse.json(pajakRecord, { status: 201 })
  } catch (error) {
    console.error('Error creating pajak record:', error)
    return NextResponse.json(
      { error: 'Failed to create pajak record', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}