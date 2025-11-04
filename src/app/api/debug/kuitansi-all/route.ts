import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const kuitansi = await db.kuitansi.findMany({
      include: {
        pihakKetiga: {
          select: {
            namaPerusahaan: true
          }
        }
      }
    });

    return NextResponse.json({
      count: kuitansi.length,
      kuitansi: kuitansi
    });

  } catch (error) {
    console.error('Error fetching all kuitansi:', error);
    return NextResponse.json({
      error: 'Failed to fetch kuitansi',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}