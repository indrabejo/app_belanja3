import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Check if BASTB data already exists
    const existingBastb = await db.bastb.findFirst()
    if (existingBastb) {
      return NextResponse.json({ message: 'BASTB sample data already exists' })
    }

    // Get a completed order to create BASTB from
    const order = await db.order.findFirst({
      where: { status: 'completed' },
      include: { pihakKetiga: true }
    })

    if (!order) {
      return NextResponse.json({ error: 'No completed order found' }, { status: 404 })
    }

    // Create sample BASTB
    const bastb = await db.bastb.create({
      data: {
        nomorBastb: '027/001/BASTB/BAKUDA/2025',
        tanggal: new Date('2025-05-22'),
        orderId: order.id,
        pihak1Id: order.pihakKetigaId || '',
        pihak2Id: order.pihakKetigaId || '',
        pejabatTeknisId: order.pejabatTeknisId || '',
        kepalaOpdId: order.kepalaOpdId || '',
        rincianBarang: order.items,
        status: 'completed',
        terbilang: 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah',
        keteranganPajak: '*Harga sudah termasuk pajak',
        total: 727050
      }
    })

    return NextResponse.json({ 
      message: 'BASTB sample data created successfully',
      bastb: {
        id: bastb.id,
        nomorBastb: bastb.nomorBastb,
        tanggal: bastb.tanggal
      }
    })

  } catch (error) {
    console.error('Error creating sample BASTB:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}