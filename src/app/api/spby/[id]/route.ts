import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const spby = await db.spby.findUnique({
      where: {
        id: params.id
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

    if (!spby) {
      return NextResponse.json(
        { error: 'SPBy tidak ditemukan' },
        { status: 404 }
      )
    }

    const formattedData = {
      ...spby,
      suratTagihanNomor: spby.suratTagihan ? `ST/${spby.suratTagihan.id.substring(0, 6).toUpperCase()}` : null,
      pihakBayarNama: spby.pihakBayar?.namaPerusahaan
    }

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching spby:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data SPBy' },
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

    // Check if nomor SPBy already exists (excluding current record)
    const existingSpby = await db.spby.findFirst({
      where: {
        nomorSpby: nomorSpby,
        id: {
          not: params.id
        }
      }
    })

    if (existingSpby) {
      return NextResponse.json(
        { error: 'Nomor SPBy sudah ada' },
        { status: 400 }
      )
    }

    const spby = await db.spby.update({
      where: {
        id: params.id
      },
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

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error updating spby:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui SPBy' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.spby.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({ message: 'SPBy berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting spby:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus SPBy' },
      { status: 500 }
    )
  }
}