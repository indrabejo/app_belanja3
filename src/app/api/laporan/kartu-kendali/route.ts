import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const jenisDokumen = searchParams.get('jenisDokumen')
    const status = searchParams.get('status')

    // Build query conditions
    let whereConditions: any = {}
    
    if (startDate && endDate) {
      whereConditions.tanggal = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }
    
    if (jenisDokumen && jenisDokumen !== 'all') {
      whereConditions.jenisDokumen = jenisDokumen
    }
    
    if (status && status !== 'all') {
      whereConditions.status = status
    }

    // Fetch data from multiple tables and combine them
    const [orders, bastbs, spbys, kuitansi] = await Promise.all([
      // Fetch Orders
      db.order.findMany({
        where: whereConditions,
        include: {
          pihakKetiga: true,
          programKegiatan: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      
      // Fetch BASTBs
      db.bastb.findMany({
        where: whereConditions,
        include: {
          pihak1: {
            select: { namaPerusahaan: true }
          },
          order: {
            include: {
              pihakKetiga: {
                select: { namaPerusahaan: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      
      // Fetch SPBy
      db.spby.findMany({
        where: whereConditions,
        include: {
          pihakBayar: {
            select: { namaPerusahaan: true }
          },
          suratTagihan: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      
      // Fetch Kuitansi
      db.kuitansi.findMany({
        where: whereConditions,
        include: {
          pihakKetiga: {
            select: { namaPerusahaan: true }
          },
          spby: true
        },
        orderBy: { createdAt: 'desc' }
      })
    ])

    // Transform data into unified format
    const kartuKendaliData = [
      // Transform Orders
      ...orders.map(order => ({
        id: `order-${order.id}`,
        nomorDokumen: order.nomorOrder || `ORD-${order.id}`,
        tanggal: order.tanggalOrder?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        jenisDokumen: 'Order',
        uraian: order.uraian || 'Pengadaan barang/jasa',
        jumlah: order.jumlah || 0,
        pihakKetiga: order.pihakKetiga?.namaPerusahaan || '-',
        status: order.status || 'Draft',
        createdAt: order.createdAt
      })),
      
      // Transform BASTBs
      ...bastbs.map(bastb => ({
        id: `bastb-${bastb.id}`,
        nomorDokumen: bastb.nomorBastb || `BASTB-${bastb.id}`,
        tanggal: bastb.tanggalBastb?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        jenisDokumen: 'BASTB',
        uraian: bastb.uraian || 'Berita Acara Serah Terima Barang',
        jumlah: bastb.jumlah || 0,
        pihakKetiga: bastb.pihak1?.namaPerusahaan || bastb.order?.pihakKetiga?.namaPerusahaan || '-',
        status: bastb.status || 'Draft',
        createdAt: bastb.createdAt
      })),
      
      // Transform SPBy
      ...spbys.map(spby => ({
        id: `spby-${spby.id}`,
        nomorDokumen: spby.nomorSpby || `SPBy-${spby.id}`,
        tanggal: spby.tanggalSpby?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        jenisDokumen: 'SPBy',
        uraian: spby.uraian || 'Surat Perintah Bayar',
        jumlah: spby.jumlah || 0,
        pihakKetiga: spby.pihakBayar?.namaPerusahaan || '-',
        status: spby.status || 'Draft',
        createdAt: spby.createdAt
      })),
      
      // Transform Kuitansi
      ...kuitansi.map(kwt => ({
        id: `kuitansi-${kwt.id}`,
        nomorDokumen: kwt.nomorKuitansi || `KWT-${kwt.id}`,
        tanggal: kwt.tanggalKuitansi?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        jenisDokumen: 'Kuitansi',
        uraian: kwt.uraian || 'Kuitansi pembayaran',
        jumlah: kwt.jumlah || 0,
        pihakKetiga: kwt.pihakKetiga?.namaPerusahaan || '-',
        status: kwt.status || 'Draft',
        createdAt: kwt.createdAt
      }))
    ]

    // Sort by date descending
    kartuKendaliData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      success: true,
      data: kartuKendaliData,
      total: kartuKendaliData.length
    })

  } catch (error) {
    console.error('Error fetching kartu kendali data:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal mengambil data kartu kendali',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const { nomorDokumen, tanggal, jenisDokumen, uraian, jumlah, pihakKetiga } = body
    
    if (!nomorDokumen || !tanggal || !jenisDokumen || !uraian || !jumlah || !pihakKetiga) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Semua field wajib diisi' 
        },
        { status: 400 }
      )
    }

    // Create new kartu kendali record based on jenis dokumen
    let newRecord
    
    switch (jenisDokumen.toLowerCase()) {
      case 'order':
        newRecord = await db.order.create({
          data: {
            nomorOrder: nomorDokumen,
            tanggalOrder: new Date(tanggal),
            uraian,
            jumlah: parseFloat(jumlah),
            status: 'Draft',
            // Add other required fields based on your schema
          }
        })
        break
        
      case 'bastb':
        newRecord = await db.bastb.create({
          data: {
            nomorBastb: nomorDokumen,
            tanggalBastb: new Date(tanggal),
            uraian,
            jumlah: parseFloat(jumlah),
            status: 'Draft',
            // Add other required fields based on your schema
          }
        })
        break
        
      case 'spby':
        newRecord = await db.spby.create({
          data: {
            nomorSpby: nomorDokumen,
            tanggalSpby: new Date(tanggal),
            uraian,
            jumlah: parseFloat(jumlah),
            status: 'Draft',
            // Add other required fields based on your schema
          }
        })
        break
        
      case 'kuitansi':
        newRecord = await db.kuitansi.create({
          data: {
            nomorKuitansi: nomorDokumen,
            tanggalKuitansi: new Date(tanggal),
            uraian,
            jumlah: parseFloat(jumlah),
            status: 'Draft',
            // Add other required fields based on your schema
          }
        })
        break
        
      default:
        return NextResponse.json(
          { 
            success: false, 
            error: 'Jenis dokumen tidak valid' 
          },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      data: newRecord,
      message: 'Data kartu kendali berhasil ditambahkan'
    })

  } catch (error) {
    console.error('Error creating kartu kendali record:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal menambah data kartu kendali',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}