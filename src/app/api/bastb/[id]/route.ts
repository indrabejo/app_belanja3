import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const bastb = await db.bastb.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true,
            pejabatTeknis: true,
            pengurusBarang: true,
            kepalaOpd: true
          }
        },
        pihak1: true,
        pihak2: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    if (!bastb) {
      return NextResponse.json(
        { error: 'BASTB not found' },
        { status: 404 }
      )
    }

    // Parse items
    const items = bastb.rincianBarang ? JSON.parse(bastb.rincianBarang) : []

    return NextResponse.json({
      ...bastb,
      items,
      pihak1: bastb.pihak1 || {
        nama: bastb.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA',
        jabatan: 'Pimpinan',
        alamat: bastb.order?.pihakKetiga?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang',
        perusahaan: bastb.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'
      },
      pihak2: bastb.pihak2 || {
        nama: bastb.order?.pengurusBarang?.nama || 'ILCHAM VEBRIANTORO, S.M',
        nip: bastb.order?.pengurusBarang?.nip || '19910205 201402 1 001',
        jabatan: 'Pengurus Barang Pengguna BAKUDA Propinsi Kepulauan Bangka Belitung',
        alamat: 'Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang'
      }
    })
  } catch (error) {
    console.error('Error fetching BASTB:', error)
    return NextResponse.json(
      { error: 'Failed to fetch BASTB' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const { tanggal, orderId, keteranganPajak } = body

    if (!tanggal || !orderId) {
      return NextResponse.json(
        { error: 'Tanggal and Order ID are required' },
        { status: 400 }
      )
    }

    // Check if BASTB exists
    const existingBASTB = await db.bastb.findUnique({
      where: { id }
    })

    if (!existingBASTB) {
      return NextResponse.json(
        { error: 'BASTB not found' },
        { status: 404 }
      )
    }

    // Get order details
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        pihakKetiga: true,
        pengurusBarang: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Generate BASTB number if not exists
    let nomorBastb = existingBASTB.nomorBastb
    if (!nomorBastb) {
      const count = await db.bastb.count()
      nomorBastb = `027/${String(count + 1).padStart(2, '0')}/BASTB/BAKUDA/2025`
    }

    // Calculate terbilang
    const formatTerbilang = (num: number) => {
      const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
      const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
      const tens = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
      
      if (num === 0) return 'nol'
      if (num < 10) return units[num]
      if (num < 20) return teens[num - 10]
      if (num < 100) {
        const ten = Math.floor(num / 10)
        const unit = num % 10
        return tens[ten] + (unit ? ' ' + units[unit] : '')
      }
      if (num < 1000) {
        const hundred = Math.floor(num / 100)
        const remainder = num % 100
        return (hundred === 1 ? 'seratus' : units[hundred] + ' ratus') + (remainder ? ' ' + formatTerbilang(remainder) : '')
      }
      
      // For larger numbers, use simplified version
      return num.toString()
    }

    const terbilang = formatTerbilang(order.jumlahHargaSetelahPajak) + ' rupiah'

    // Update BASTB
    const updatedBASTB = await db.bastb.update({
      where: { id },
      data: {
        nomorBastb,
        tanggal: new Date(tanggal),
        orderId,
        keteranganPajak: keteranganPajak || '*Harga sudah termasuk pajak',
        terbilang,
        total: order.jumlahHargaSetelahPajak,
        rincianBarang: order.items,
        pihak1Id: order.pihakKetigaId,
        pihak2Id: order.pengurusBarangId,
        pejabatTeknisId: order.pejabatTeknisId,
        kepalaOpdId: order.kepalaOpdId,
        status: 'draft'
      },
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true,
            pejabatTeknis: true,
            pengurusBarang: true,
            kepalaOpd: true
          }
        },
        pihak1: true,
        pihak2: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    // Parse items for response
    const items = updatedBASTB.rincianBarang ? JSON.parse(updatedBASTB.rincianBarang) : []

    return NextResponse.json({
      ...updatedBASTB,
      items,
      pihak1: updatedBASTB.pihak1 || {
        nama: updatedBASTB.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA',
        jabatan: 'Pimpinan',
        alamat: updatedBASTB.order?.pihakKetiga?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang',
        perusahaan: updatedBASTB.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'
      },
      pihak2: updatedBASTB.pihak2 || {
        nama: updatedBASTB.order?.pengurusBarang?.nama || 'ILCHAM VEBRIANTORO, S.M',
        nip: updatedBASTB.order?.pengurusBarang?.nip || '19910205 201402 1 001',
        jabatan: 'Pengurus Barang Pengguna BAKUDA Propinsi Kepulauan Bangka Belitung',
        alamat: 'Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang'
      }
    })

  } catch (error) {
    console.error('Error updating BASTB:', error)
    return NextResponse.json(
      { error: 'Failed to update BASTB' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if BASTB exists
    const existingBASTB = await db.bastb.findUnique({
      where: { id }
    })

    if (!existingBASTB) {
      return NextResponse.json(
        { error: 'BASTB not found' },
        { status: 404 }
      )
    }

    // Delete BASTB
    await db.bastb.delete({
      where: { id }
    })

    return NextResponse.json(
      { message: 'BASTB deleted successfully' },
      { status: 200 }
    )

  } catch (error) {
    console.error('Error deleting BASTB:', error)
    return NextResponse.json(
      { error: 'Failed to delete BASTB' },
      { status: 500 }
    )
  }
}