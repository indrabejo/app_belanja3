import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // const session = await auth(request)
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const bastbs = await db.bastb.findMany({
      include: {
        order: {
          include: {
            pihakKetiga: true
          }
        },
        pihak1: true,
        pihak2: true,
        pejabatTeknis: true,
        kepalaOpd: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform data to match frontend expectations
    const transformedBastbs = bastbs.map(bastb => {
      let items = []
      
      // Parse items from order
      if (bastb.order.items) {
        try {
          items = JSON.parse(bastb.order.items)
        } catch (e) {
          // Fallback if items is not valid JSON
          items = []
        }
      }

      return {
        id: bastb.id,
        nomorBastb: bastb.nomorBastb,
        tanggal: bastb.tanggal.toISOString().split('T')[0],
        orderNomor: bastb.order.nomorOrder,
        pihak1: {
          nama: bastb.pihak1?.namaPimpinan || bastb.pihak1?.namaPerusahaan || '',
          jabatan: bastb.pihak1?.jabatanPimpinan || 'Pimpinan',
          alamat: bastb.pihak1?.alamat || '',
          perusahaan: bastb.pihak1?.namaPerusahaan || ''
        },
        pihak2: {
          nama: bastb.pejabatTeknis?.nama || '',
          nip: bastb.pejabatTeknis?.nip || '',
          jabatan: bastb.pejabatTeknis?.jabatan || 'Pengurus Barang Pengguna',
          alamat: 'Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang.'
        },
        items: items.map((item: any, index: number) => ({
          id: `${bastb.id}-${index}`,
          namaBarang: item.namaBarang || item.nama || '',
          volume: item.volume || 1,
          satuan: item.satuan || 'buah',
          hargaSatuan: item.hargaSatuan || item.harga || 0,
          jumlah: item.jumlah || item.total || 0,
          keterangan: item.keterangan || 'Telah diterima dengan baik dan cukup sesuai dengan spesifikasi yang ada didalam Order'
        })),
        total: bastb.total || bastb.order.jumlahHargaSetelahPajak || 0,
        terbilang: bastb.terbilang || '',
        keteranganPajak: bastb.keteranganPajak || '*Harga sudah termasuk pajak',
        status: bastb.status,
        createdAt: bastb.createdAt.toISOString()
      }
    })

    return NextResponse.json(transformedBastbs)
  } catch (error) {
    console.error('Error fetching BASTBs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // const session = await auth(request)
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const body = await request.json()
    const { tanggal, orderId, keteranganPajak } = body

    if (!tanggal || !orderId) {
      return NextResponse.json({ error: 'Tanggal dan Order ID diperlukan' }, { status: 400 })
    }

    // Get order details
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        pihakKetiga: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    if (!order) {
      return NextResponse.json({ error: 'Order tidak ditemukan' }, { status: 404 })
    }

    // Generate BASTB number
    const year = new Date().getFullYear()
    const bastbCount = await db.bastb.count({
      where: {
        nomorBastb: {
          contains: `/BASTB/BAKUDA/${year}`
        }
      }
    })
    
    const nextNumber = String(bastbCount + 1).padStart(3, '0')
    const nomorBastb = `027/${nextNumber}/BASTB/BAKUDA/${year}`

    // Parse items from order
    let items = []
    if (order.items) {
      try {
        items = JSON.parse(order.items)
      } catch (e) {
        items = []
      }
    }

    // Calculate total
    const total = order.jumlahHargaSetelahPajak || 0

    // Generate terbilang (Indonesian number to words)
    const terbilang = generateTerbilang(total)

    // Create BASTB
    const bastb = await db.bastb.create({
      data: {
        nomorBastb,
        tanggal: new Date(tanggal),
        orderId,
        pihak1Id: order.pihakKetigaId || '',
        pihak2Id: order.pihakKetigaId || '', // Using same pihak ketiga for simplicity
        pejabatTeknisId: order.pejabatTeknisId,
        kepalaOpdId: order.kepalaOpdId,
        rincianBarang: order.items,
        status: 'completed',
        terbilang,
        keteranganPajak: keteranganPajak || '*Harga sudah termasuk pajak',
        total
      },
      include: {
        order: {
          include: {
            pihakKetiga: true
          }
        },
        pihak1: true,
        pihak2: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    // Transform response
    const transformedBastb = {
      id: bastb.id,
      nomorBastb: bastb.nomorBastb,
      tanggal: bastb.tanggal.toISOString().split('T')[0],
      orderNomor: bastb.order.nomorOrder,
      pihak1: {
        nama: bastb.pihak1?.namaPimpinan || bastb.pihak1?.namaPerusahaan || '',
        jabatan: bastb.pihak1?.jabatanPimpinan || 'Pimpinan',
        alamat: bastb.pihak1?.alamat || '',
        perusahaan: bastb.pihak1?.namaPerusahaan || ''
      },
      pihak2: {
        nama: bastb.pejabatTeknis?.nama || '',
        nip: bastb.pejabatTeknis?.nip || '',
        jabatan: bastb.pejabatTeknis?.jabatan || 'Pengurus Barang Pengguna',
        alamat: 'Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang.'
      },
      items: items.map((item: any, index: number) => ({
        id: `${bastb.id}-${index}`,
        namaBarang: item.namaBarang || item.nama || '',
        volume: item.volume || 1,
        satuan: item.satuan || 'buah',
        hargaSatuan: item.hargaSatuan || item.harga || 0,
        jumlah: item.jumlah || item.total || 0,
        keterangan: item.keterangan || 'Telah diterima dengan baik dan cukup sesuai dengan spesifikasi yang ada didalam Order'
      })),
      total: bastb.total || 0,
      terbilang: bastb.terbilang || '',
      keteranganPajak: bastb.keteranganPajak || '*Harga sudah termasuk pajak',
      status: bastb.status,
      createdAt: bastb.createdAt.toISOString()
    }

    return NextResponse.json(transformedBastb, { status: 201 })
  } catch (error) {
    console.error('Error creating BASTB:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function to generate Indonesian terbilang
function generateTerbilang(amount: number): string {
  if (amount === 0) return 'nol'

  const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
  const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
  const tens = ['', 'sepuluh', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
  const hundreds = ['', 'seratus', 'dua ratus', 'tiga ratus', 'empat ratus', 'lima ratus', 'enam ratus', 'tujuh ratus', 'delapan ratus', 'sembilan ratus']
  const thousands = ['', 'ribu', 'juta', 'miliar', 'triliun']

  function convertLessThanThousand(num: number): string {
    if (num === 0) return ''
    if (num < 10) return units[num]
    if (num < 20) return teens[num - 10]
    if (num < 100) {
      const ten = Math.floor(num / 10)
      const unit = num % 10
      return tens[ten] + (unit ? ' ' + units[unit] : '')
    }
    const hundred = Math.floor(num / 100)
    const remainder = num % 100
    if (hundred === 1 && remainder === 0) return 'seratus'
    if (hundred === 1) return 'seratus ' + convertLessThanThousand(remainder)
    return hundreds[hundred] + (remainder ? ' ' + convertLessThanThousand(remainder) : '')
  }

  if (amount < 0) return 'minus ' + generateTerbilang(-amount)
  
  let result = ''
  let thousandIndex = 0

  while (amount > 0) {
    const chunk = amount % 1000
    if (chunk > 0) {
      const chunkText = convertLessThanThousand(chunk)
      if (thousandIndex === 1 && chunk === 1) {
        result = 'seribu' + (result ? ' ' + result : '')
      } else {
        result = chunkText + (thousands[thousandIndex] ? ' ' + thousands[thousandIndex] : '') + (result ? ' ' + result : '')
      }
    }
    amount = Math.floor(amount / 1000)
    thousandIndex++
  }

  return result + ' rupiah'
}