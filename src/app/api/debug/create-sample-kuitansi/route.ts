import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Get existing data to create relationships
    const pihakKetiga = await db.pihakKetiga.findFirst();
    const spby = await db.spby.findFirst();

    if (!pihakKetiga) {
      return NextResponse.json({ error: 'No pihak ketiga found' }, { status: 400 });
    }

    if (!spby) {
      return NextResponse.json({ error: 'No SPBy found' }, { status: 400 });
    }

    // Create sample kuitansi
    const kuitansi = await db.kuitansi.create({
      data: {
        nomorKuitansi: `KWT-${Date.now()}`,
        tanggal: new Date(),
        spbyId: spby.id,
        uraian: 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah',
        jumlah: 727050,
        diterimaDari: 'Bendaharan Pengeluaran Badan Keuangan Daerah Prov. Kep. Bangka Belitung',
        untukPembayaran: 'Pemeliharaan Mesin Fotocopy pada Kantor BAKUDA Provinsi Kepulauan Bangka Belitung',
        pihakKetigaId: pihakKetiga.id,
        filePath: null
      },
      include: {
        pihakKetiga: true,
        spby: true
      }
    });

    return NextResponse.json({
      success: true,
      kuitansi: kuitansi
    });

  } catch (error) {
    console.error('Error creating sample kuitansi:', error);
    return NextResponse.json({
      error: 'Failed to create sample kuitansi',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}