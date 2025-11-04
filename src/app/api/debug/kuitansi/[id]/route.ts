import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    
    // First, let's check if the kuitansi exists
    const kuitansiSimple = await db.kuitansi.findUnique({
      where: { id: id }
    });
    
    if (!kuitansiSimple) {
      const allKuitansi = await db.kuitansi.findMany({ 
        select: { id: true, nomorKuitansi: true } 
      });
      return NextResponse.json({ 
        error: 'Kuitansi not found',
        id: id,
        allKuitansi: allKuitansi
      }, { status: 404 });
    }

    // Check all related data
    const spby = await db.spby.findUnique({
      where: { id: kuitansiSimple.spbyId },
      include: {
        suratTagihan: {
          include: {
            order: {
              include: {
                pihakKetiga: true
              }
            }
          }
        }
      }
    });

    const pihakKetiga = await db.pihakKetiga.findUnique({
      where: { id: kuitansiSimple.pihakKetigaId }
    });

    return NextResponse.json({
      kuitansi: kuitansiSimple,
      spby: spby,
      pihakKetiga: pihakKetiga,
      success: true
    });

  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({
      error: 'Debug failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}