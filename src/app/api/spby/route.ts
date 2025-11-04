import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const spby = await db.spby.findMany({
      include: {
        suratTagihan: {
          include: {
            pihakKetiga: {
              select: {
                namaPerusahaan: true
              }
            }
          }
        },
        pihakBayar: {
          select: {
            namaPerusahaan: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedData = spby.map(item => ({
      ...item,
      suratTagihanNomor: item.suratTagihan ? `ST/${item.suratTagihan.id.substring(0, 6).toUpperCase()}` : null,
      pihakBayarNama: item.pihakBayar?.namaPerusahaan
    }))

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching spby:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data SPBy' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      nomorSpby,
      tanggal,
      suratTagihanId,
      keterangan,
      jumlahPembayaran,
      pihakBayarId
    } = body

    // Validate required fields
    if (!nomorSpby || !tanggal || !suratTagihanId || !jumlahPembayaran || !pihakBayarId) {
      return NextResponse.json(
        { error: 'Field wajib harus diisi' },
        { status: 400 }
      )
    }

    // Check if nomor SPBy already exists
    const existingSpby = await db.spby.findFirst({
      where: {
        nomorSpby: nomorSpby
      }
    })

    if (existingSpby) {
      return NextResponse.json(
        { error: 'Nomor SPBy sudah ada' },
        { status: 400 }
      )
    }

    const spby = await db.spby.create({
      data: {
        nomorSpby,
        tanggal: new Date(tanggal),
        suratTagihanId,
        keterangan: keterangan || '',
        jumlahPembayaran: parseFloat(jumlahPembayaran),
        pihakBayarId
      },
      include: {
        suratTagihan: {
          include: {
            pihakKetiga: {
              select: {
                namaPerusahaan: true
              }
            }
          }
        },
        pihakBayar: {
          select: {
            namaPerusahaan: true
          }
        }
      }
    })

    const formattedData = {
      ...spby,
      suratTagihanNomor: spby.suratTagihan ? `ST/${spby.suratTagihan.id.substring(0, 6).toUpperCase()}` : null,
      pihakBayarNama: spby.pihakBayar?.namaPerusahaan
    }

    return NextResponse.json(formattedData, { status: 201 })
  } catch (error) {
    console.error('Error creating spby:', error)
    return NextResponse.json(
      { error: 'Gagal membuat SPBy' },
      { status: 500 }
    )
  }
}