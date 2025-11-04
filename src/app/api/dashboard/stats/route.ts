import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get total orders
    const totalOrders = await db.order.count()

    // Get total kuitansi
    const totalKuitansi = await db.kuitansi.count()

    // Get total anggaran from all program kegiatan
    const programKegiatans = await db.programKegiatan.findMany({
      select: {
        anggaranInduk: true,
        anggaranPerubahan: true
      }
    })
    const totalAnggaran = programKegiatans.reduce((sum, program) => sum + (program.anggaranPerubahan || program.anggaranInduk), 0)

    // Get total realisasi from orders that have been realized (have SPBy)
    const realizedOrders = await db.order.findMany({
      where: {
        statusRealisasi: 'realized'
      },
      select: {
        jumlahHargaSetelahPajak: true
      }
    })
    const totalRealisasi = realizedOrders.reduce((sum, order) => sum + order.jumlahHargaSetelahPajak, 0)

    // Get pending documents (orders that are not realized yet)
    const pendingDocuments = await db.order.count({
      where: {
        statusRealisasi: 'pending'
      }
    })

    const stats = {
      totalOrders,
      totalKuitansi,
      totalAnggaran,
      totalRealisasi,
      pendingDocuments
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    )
  }
}