import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jsPDF from 'jspdf';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    console.log('Generating simple PDF for kuitansi ID:', id);
    
    // Simple kuitansi query without complex relationships
    const kuitansi = await db.kuitansi.findUnique({
      where: { id: id },
      include: {
        pihakKetiga: true
      }
    });

    if (!kuitansi) {
      console.error('Kuitansi not found for ID:', id);
      return NextResponse.json({ error: 'Kuitansi not found' }, { status: 404 });
    }

    console.log('Kuitansi simple data:', {
      id: kuitansi.id,
      nomorKuitansi: kuitansi.nomorKuitansi,
      jumlah: kuitansi.jumlah,
      pihakKetiga: kuitansi.pihakKetiga?.namaPerusahaan
    });

    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Simple content
    pdf.setFont('helvetica');
    pdf.setFontSize(16);
    pdf.text('KUITANSI', 105, 20, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text(`Nomor: ${kuitansi.nomorKuitansi}`, 20, 40);
    pdf.text(`Tanggal: ${new Date(kuitansi.tanggal).toLocaleDateString('id-ID')}`, 20, 50);
    pdf.text(`Pihak Ketiga: ${kuitansi.pihakKetiga?.namaPerusahaan || 'N/A'}`, 20, 60);
    pdf.text(`Jumlah: Rp ${kuitansi.jumlah.toLocaleString('id-ID')}`, 20, 70);
    pdf.text(`Terbilang: ${kuitansi.uraian || 'N/A'}`, 20, 80);
    pdf.text(`Diterima Dari: ${kuitansi.diterimaDari || 'N/A'}`, 20, 90);
    pdf.text(`Untuk Pembayaran: ${kuitansi.untukPembayaran || 'N/A'}`, 20, 100);

    // Convert PDF to buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="kuitansi-${kuitansi.nomorKuitansi}.pdf"`,
        'Content-Length': pdfBuffer.length.toString()
      }
    });

  } catch (error) {
    console.error('Error generating simple kuitansi PDF:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        error: 'Failed to generate simple kuitansi PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}