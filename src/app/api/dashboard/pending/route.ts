import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get pending orders
    const pendingOrders = await db.order.findMany({
      where: {
        statusRealisasi: 'pending'
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        pihakKetiga: {
          select: { namaPerusahaan: true }
        }
      }
    })

    // Get SPBy that are ready to be paid (in_progress)
    const spbyReady = await db.spby.findMany({
      where: {
        status: 'approved'
      },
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

    // Get kuitansi that need verification
    const kuitansiReview = await db.kuitansi.findMany({
      where: {
        status: 'submitted'
      },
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

    // Combine and format pending documents
    const pendingDocuments = [
      ...pendingOrders.map(order => ({
        id: `order-${order.id}`,
        type: 'order' as const,
        number: order.nomor,
        description: `${order.pihakKetiga.namaPerusahaan} - ${order.uraianBelanja}`,
        status: 'pending' as const,
        amount: order.jumlahHargaSetelahPajak
      })),
      ...spbyReady.map(spby => ({
        id: `spby-${spby.id}`,
        type: 'spby' as const,
        number: spby.nomor,
        description: `Siap dibayar - ${spby.order?.pihakKetiga?.namaPerusahaan || 'Unknown'}`,
        status: 'in_progress' as const,
        amount: spby.jumlahHarga
      })),
      ...kuitansiReview.map(kuitansi => ({
        id: `kuitansi-${kuitansi.id}`,
        type: 'kuitansi' as const,
        number: kuitansi.nomor,
        description: `Perlu diverifikasi - ${kuitansi.order?.pihakKetiga?.namaPerusahaan || 'Unknown'}`,
        status: 'review' as const,
        amount: kuitansi.jumlahHarga
      }))
    ]

    // Sort by creation date (most recent first)
    const sortedPending = pendingDocuments
      .sort((a, b) => {
        // Extract timestamp from ID to sort
        const aTime = parseInt(a.id.split('-')[1])
        const bTime = parseInt(b.id.split('-')[1])
        return bTime - aTime
      })
      .slice(0, 10)

    return NextResponse.json(sortedPending)
  } catch (error) {
    console.error('Error fetching pending documents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pending documents' },
      { status: 500 }
    )
  }
}