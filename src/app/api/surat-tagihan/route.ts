import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const suratTagihan = await db.suratTagihan.findMany({
      include: {
        pihakKetiga: {
          select: {
            namaPerusahaan: true
          }
        },
        order: {
          select: {
            nomorOrder: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedData = suratTagihan.map(surat => ({
      ...surat,
      nomorSurat: `ST/${surat.id.substring(0, 6).toUpperCase()}`,
      pihakKetigaNama: surat.pihakKetiga?.namaPerusahaan,
      orderNomor: surat.order?.nomorOrder,
      totalTagihan: surat.jumlahTagihan,
      periodeMulai: surat.tanggal,
      periodeSelesai: surat.tanggal,
      keterangan: surat.uraian,
      status: 'DRAFT'
    }))

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching surat tagihan:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data surat tagihan' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      nomorSurat,
      tanggal,
      pihakKetigaId,
      orderId,
      totalTagihan,
      periodeMulai,
      periodeSelesai,
      keterangan,
      status
    } = body

    // Validate required fields
    if (!tanggal || !pihakKetigaId || !totalTagihan) {
      return NextResponse.json(
        { error: 'Field wajib harus diisi' },
        { status: 400 }
      )
    }

    const suratTagihan = await db.suratTagihan.create({
      data: {
        tanggal: new Date(tanggal),
        pihakKetigaId,
        orderId: orderId || null,
        uraian: keterangan || '',
        jumlahTagihan: parseFloat(totalTagihan),
        noRekeningTujuan: null,
        notaId: null,
        bastbId: null,
        kepalaOpdId: null
      },
      include: {
        pihakKetiga: {
          select: {
            namaPerusahaan: true
          }
        },
        order: {
          select: {
            nomorOrder: true
          }
        }
      }
    })

    const formattedData = {
      ...suratTagihan,
      nomorSurat: `ST/${suratTagihan.id.substring(0, 6).toUpperCase()}`,
      pihakKetigaNama: suratTagihan.pihakKetiga?.namaPerusahaan,
      orderNomor: suratTagihan.order?.nomorOrder,
      totalTagihan: suratTagihan.jumlahTagihan,
      periodeMulai: suratTagihan.tanggal,
      periodeSelesai: suratTagihan.tanggal,
      keterangan: suratTagihan.uraian,
      status: 'DRAFT'
    }

    return NextResponse.json(formattedData, { status: 201 })
  } catch (error) {
    console.error('Error creating surat tagihan:', error)
    return NextResponse.json(
      { error: 'Gagal membuat surat tagihan' },
      { status: 500 }
    )
  }
}