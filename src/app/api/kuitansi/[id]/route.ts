import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const kuitansi = await db.kuitansi.findUnique({
      where: {
        id: params.id
      },
      include: {
        spby: {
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
        },
        pihakKetiga: {
          select: {
            namaPerusahaan: true
          }
        }
      }
    })

    if (!kuitansi) {
      return NextResponse.json(
        { error: 'Kuitansi tidak ditemukan' },
        { status: 404 }
      )
    }

    const formattedData = {
      ...kuitansi,
      spbyNomor: kuitansi.spby?.nomorSpby,
      pihakKetigaNama: kuitansi.pihakKetiga?.namaPerusahaan
    }

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching kuitansi:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data kuitansi' },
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
      nomorKuitansi,
      tanggal,
      spbyId,
      uraian,
      jumlah,
      diterimaDari,
      untukPembayaran,
      pihakKetigaId
    } = body

    // Validate required fields
    if (!nomorKuitansi || !tanggal || !spbyId || !uraian || !jumlah || !diterimaDari || !pihakKetigaId) {
      return NextResponse.json(
        { error: 'Field wajib harus diisi' },
        { status: 400 }
      )
    }

    // Check if nomor kuitansi already exists (excluding current record)
    const existingKuitansi = await db.kuitansi.findFirst({
      where: {
        nomorKuitansi: nomorKuitansi,
        id: {
          not: params.id
        }
      }
    })

    if (existingKuitansi) {
      return NextResponse.json(
        { error: 'Nomor kuitansi sudah ada' },
        { status: 400 }
      )
    }

    const kuitansi = await db.kuitansi.update({
      where: {
        id: params.id
      },
      data: {
        nomorKuitansi,
        tanggal: new Date(tanggal),
        spbyId,
        uraian,
        jumlah: parseFloat(jumlah),
        diterimaDari,
        untukPembayaran: untukPembayaran || '',
        pihakKetigaId,
        filePath: null
      },
      include: {
        spby: {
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
        },
        pihakKetiga: {
          select: {
            namaPerusahaan: true
          }
        }
      }
    })

    const formattedData = {
      ...kuitansi,
      spbyNomor: kuitansi.spby?.nomorSpby,
      pihakKetigaNama: kuitansi.pihakKetiga?.namaPerusahaan
    }

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error updating kuitansi:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui kuitansi' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.kuitansi.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({ message: 'Kuitansi berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting kuitansi:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus kuitansi' },
      { status: 500 }
    )
  }
}