import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suratTagihan = await db.suratTagihan.findUnique({
      where: {
        id: params.id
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

    if (!suratTagihan) {
      return NextResponse.json(
        { error: 'Surat tagihan tidak ditemukan' },
        { status: 404 }
      )
    }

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

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching surat tagihan:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data surat tagihan' },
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

    const suratTagihan = await db.suratTagihan.update({
      where: {
        id: params.id
      },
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

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error updating surat tagihan:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui surat tagihan' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.suratTagihan.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({ message: 'Surat tagihan berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting surat tagihan:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus surat tagihan' },
      { status: 500 }
    )
  }
}