import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get recent orders
    const recentOrders = await db.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        pihakKetiga: {
          select: { namaPerusahaan: true }
        }
      }
    })

    // Get recent kuitansi
    const recentKuitansi = await db.kuitansi.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          include: {
            pihakKetiga: {
              select: { namaPerusahaan: true }
            }
          }
        }
      }
    })

    // Get recent SPBy
    const recentSpby = await db.spby.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          include: {
            pihakKetiga: {
              select: { namaPerusahaan: true }
            }
          }
        }
      }
    })

    // Combine and format activities
    const activities = [
      ...recentOrders.map(order => ({
        id: `order-${order.id}`,
        type: 'order' as const,
        title: 'Order baru dibuat',
        description: `Order #${order.nomor} - ${order.pihakKetiga.namaPerusahaan}`,
        amount: order.jumlahHargaSetelahPajak,
        status: 'pending' as const,
        timestamp: order.createdAt
      })),
      ...recentKuitansi.map(kuitansi => ({
        id: `kuitansi-${kuitansi.id}`,
        type: 'kuitansi' as const,
        title: 'Kuitansi selesai',
        description: `Kuitansi #${kuitansi.nomor} - ${kuitansi.order?.pihakKetiga?.namaPerusahaan || 'Unknown'}`,
        amount: kuitansi.jumlahHarga,
        status: 'completed' as const,
        timestamp: kuitansi.createdAt
      })),
      ...recentSpby.map(spby => ({
        id: `spby-${spby.id}`,
        type: 'spby' as const,
        title: 'SPBy disetujui',
        description: `SPBy #${spby.nomor} - ${spby.order?.pihakKetiga?.namaPerusahaan || 'Unknown'}`,
        amount: spby.jumlahHarga,
        status: 'completed' as const,
        timestamp: spby.createdAt
      }))
    ]

    // Sort by timestamp (most recent first) and take latest 10
    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)

    return NextResponse.json(sortedActivities)
  } catch (error) {
    console.error('Error fetching recent activities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recent activities' },
      { status: 500 }
    )
  }
}