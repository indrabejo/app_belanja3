import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Update first order to completed status
    const order = await db.order.findFirst()
    if (!order) {
      return NextResponse.json({ error: 'No order found' }, { status: 404 })
    }

    const updatedOrder = await db.order.update({
      where: { id: order.id },
      data: { statusRealisasi: 'completed' }
    })

    return NextResponse.json({ 
      message: 'Order status updated to completed',
      order: {
        id: updatedOrder.id,
        nomorOrder: updatedOrder.nomorOrder,
        status: updatedOrder.statusRealisasi
      }
    })

  } catch (error) {
    console.error('Error updating order status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}