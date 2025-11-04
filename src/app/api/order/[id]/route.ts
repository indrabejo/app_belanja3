import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await db.order.findUnique({
      where: { id },
      include: {
        pihakKetiga: true,
        programKegiatan: true,
        opd: true,
        pejabatTeknis: true,
        pengurusBarang: true,
        kepalaOpd: true
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Parse items for response
    const orderWithItems = {
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }

    return NextResponse.json(orderWithItems)
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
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

    // Validate required fields
    if (!nomorOrder || !tanggal) {
      return NextResponse.json(
        { error: 'Nomor order dan tanggal wajib diisi' },
        { status: 400 }
      )
    }

    // Validate foreign keys if they are provided (not empty strings, null, or undefined)
    const foreignKeyValidations = []
    
    if (pihakKetigaId && pihakKetigaId.trim() !== '') {
      foreignKeyValidations.push(
        db.pihakKetiga.findUnique({ where: { id: pihakKetigaId } })
      )
    }
    if (programKegiatanId && programKegiatanId.trim() !== '') {
      foreignKeyValidations.push(
        db.programKegiatan.findUnique({ where: { id: programKegiatanId } })
      )
    }
    if (opdId && opdId.trim() !== '') {
      foreignKeyValidations.push(
        db.opd.findUnique({ where: { id: opdId } })
      )
    }
    if (pejabatTeknisId && pejabatTeknisId.trim() !== '') {
      foreignKeyValidations.push(
        db.pegawai.findUnique({ where: { id: pejabatTeknisId } })
      )
    }
    if (pengurusBarangId && pengurusBarangId.trim() !== '') {
      foreignKeyValidations.push(
        db.pegawai.findUnique({ where: { id: pengurusBarangId } })
      )
    }
    if (kepalaOpdId && kepalaOpdId.trim() !== '') {
      foreignKeyValidations.push(
        db.pegawai.findUnique({ where: { id: kepalaOpdId } })
      )
    }

    // Check if all foreign keys exist
    if (foreignKeyValidations.length > 0) {
      const results = await Promise.all(foreignKeyValidations)
      const invalidKeys = results.filter(result => !result)
      
      if (invalidKeys.length > 0) {
        console.error('Invalid foreign keys found:', {
          pihakKetigaId,
          programKegiatanId,
          opdId,
          pejabatTeknisId,
          pengurusBarangId,
          kepalaOpdId,
          validationResults: results
        })
        return NextResponse.json(
          { error: 'Salah satu data referensi tidak valid. Silakan periksa pihak ketiga, program kegiatan, OPD, atau pegawai yang dipilih.' },
          { status: 400 }
        )
      }
    }

    // Convert empty strings to null for optional foreign key fields
    const cleanData = {
      nomorOrder,
      tanggal: new Date(tanggal),
      pihakKetigaId: pihakKetigaId?.trim() || null,
      alamatCv: alamatCv?.trim() || null,
      programKegiatanId: programKegiatanId?.trim() || null,
      uraianBelanja: uraianBelanja?.trim() || '',
      totalHarga: totalHarga || 0,
      items: items ? JSON.stringify(items) : null,
      persentasePph: persentasePph || 0,
      nilaiPph: nilaiPph || 0,
      persentasePpn: persentasePpn || 0,
      nilaiPpn: nilaiPpn || 0,
      jumlahHargaSetelahPajak: jumlahHargaSetelahPajak || 0,
      opdId: opdId?.trim() || null,
      pejabatTeknisId: pejabatTeknisId?.trim() || null,
      pengurusBarangId: pengurusBarangId?.trim() || null,
      kepalaOpdId: kepalaOpdId?.trim() || null,
      statusRealisasi: statusRealisasi || 'pending'
    }

    const order = await db.order.update({
      where: { id },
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

    // Parse items for response
    const orderWithItems = {
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }

    return NextResponse.json(orderWithItems)
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order', details: error instanceof Error ? error.message : 'Unknown error' },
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

    if (!id) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    await db.order.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Order deleted successfully' })
  } catch (error) {
    console.error('Error deleting order:', error)
    return NextResponse.json(
      { error: 'Failed to delete order' },
      { status: 500 }
    )
  }
}