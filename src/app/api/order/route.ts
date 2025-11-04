import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const orders = await db.order.findMany({
      include: {
        pihakKetiga: true,
        programKegiatan: true,
        opd: true,
        pejabatTeknis: true,
        pengurusBarang: true,
        kepalaOpd: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Parse items JSON for each order
    const ordersWithItems = orders.map(order => ({
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }))

    return NextResponse.json(ordersWithItems)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      nomorOrder, 
      tanggal, 
      pihakKetigaId, 
      alamatCv, 
      programKegiatanId, 
      uraianBelanja, 
      totalHarga,
      items,
      persentasePph, 
      nilaiPph, 
      persentasePpn, 
      nilaiPpn, 
      jumlahHargaSetelahPajak, 
      opdId, 
      pejabatTeknisId, 
      pengurusBarangId, 
      kepalaOpdId, 
      statusRealisasi 
    } = body

    // Convert empty strings to null for optional foreign key fields
    const cleanData = {
      nomorOrder,
      tanggal: new Date(tanggal),
      pihakKetigaId: pihakKetigaId?.trim() || null,
      alamatCv: alamatCv || null,
      programKegiatanId: programKegiatanId || null,
      uraianBelanja: uraianBelanja || '',
      totalHarga: totalHarga || 0,
      items: items ? JSON.stringify(items) : null,
      persentasePph: persentasePph || 0,
      nilaiPph: nilaiPph || 0,
      persentasePpn: persentasePpn || 0,
      nilaiPpn: nilaiPpn || 0,
      jumlahHargaSetelahPajak: jumlahHargaSetelahPajak || 0,
      opdId: opdId || null,
      pejabatTeknisId: pejabatTeknisId || null,
      pengurusBarangId: pengurusBarangId || null,
      kepalaOpdId: kepalaOpdId || null,
      statusRealisasi: statusRealisasi || 'pending'
    }

    const order = await db.order.create({
      data: cleanData,
      include: {
        pihakKetiga: true,
        programKegiatan: true,
        opd: true,
        pejabatTeknis: true,
        pengurusBarang: true,
        kepalaOpd: true
      }
    })

    // Create pajak records if there are tax values
    if (persentasePph > 0 && nilaiPph > 0) {
      await db.pajakRecord.create({
        data: {
          orderId: order.id,
          jenisPajak: 'PPH',
          persentase: persentasePph,
          nilaiSebelumPajak: totalHarga > 0 ? (totalHarga / (1 - (persentasePph / 100) + (persentasePpn / 100))) : 0,
          nilaiPajak: nilaiPph,
          nilaiSetelahPajak: jumlahHargaSetelahPajak,
          keterangan: `PPH ${persentasePph}% dari Order ${nomorOrder}`
        }
      })
    }

    if (persentasePpn > 0 && nilaiPpn > 0) {
      await db.pajakRecord.create({
        data: {
          orderId: order.id,
          jenisPajak: 'PPN',
          persentase: persentasePpn,
          nilaiSebelumPajak: totalHarga > 0 ? (totalHarga / (1 - (persentasePph / 100) + (persentasePpn / 100))) : 0,
          nilaiPajak: nilaiPpn,
          nilaiSetelahPajak: jumlahHargaSetelahPajak,
          keterangan: `PPN ${persentasePpn}% dari Order ${nomorOrder}`
        }
      })
    }

    // Parse items for response
    const orderWithItems = {
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }

    return NextResponse.json(orderWithItems, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}