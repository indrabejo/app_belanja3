import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const kuitansi = await db.kuitansi.findMany({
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const formattedData = kuitansi.map(item => ({
      ...item,
      spbyNomor: item.spby?.nomorSpby,
      pihakKetigaNama: item.pihakKetiga?.namaPerusahaan
    }))

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error('Error fetching kuitansi:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data kuitansi' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    // Check if nomor kuitansi already exists
    const existingKuitansi = await db.kuitansi.findFirst({
      where: {
        nomorKuitansi: nomorKuitansi
      }
    })

    if (existingKuitansi) {
      return NextResponse.json(
        { error: 'Nomor kuitansi sudah ada' },
        { status: 400 }
      )
    }

    const kuitansi = await db.kuitansi.create({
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

    return NextResponse.json(formattedData, { status: 201 })
  } catch (error) {
    console.error('Error creating kuitansi:', error)
    return NextResponse.json(
      { error: 'Gagal membuat kuitansi' },
      { status: 500 }
    )
  }
}