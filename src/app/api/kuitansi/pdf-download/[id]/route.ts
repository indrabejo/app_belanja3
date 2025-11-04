import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jsPDF from 'jspdf';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    console.log('Generating downloadable PDF for kuitansi ID:', id);
    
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

    console.log('Kuitansi data for PDF:', {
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

    // Add header
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(20);
    pdf.text('KUITANSI', 105, 30, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    
    // Add content with better formatting
    let yPosition = 60;
    
    pdf.text(`Nomor: ${kuitansi.nomorKuitansi}`, 20, yPosition);
    yPosition += 10;
    
    pdf.text(`Tanggal: ${new Date(kuitansi.tanggal).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })}`, 20, yPosition);
    yPosition += 10;
    
    pdf.text(`Pihak Ketiga: ${kuitansi.pihakKetiga?.namaPerusahaan || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Jumlah: Rp ${kuitansi.jumlah.toLocaleString('id-ID')}`, 20, yPosition);
    yPosition += 10;
    
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Terbilang: ${kuitansi.uraian || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    
    pdf.text(`Diterima Dari: ${kuitansi.diterimaDari || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    
    pdf.text(`Untuk Pembayaran: ${kuitansi.untukPembayaran || 'N/A'}`, 20, yPosition);
    yPosition += 20;

    // Add signature section
    pdf.setFont('helvetica', 'normal');
    pdf.text('Penerima,', 20, yPosition);
    pdf.text('Pangkalpinang, ' + new Date(kuitansi.tanggal).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }), 130, yPosition);
    
    yPosition += 30;
    pdf.setFont('helvetica', 'bold');
    pdf.text(kuitansi.pihakKetiga?.namaPerusahaan || 'PIHAK KETIGA', 20, yPosition);
    pdf.text('PIMPINAN', 20, yPosition + 5);

    // Convert PDF to buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="kuitansi-${kuitansi.nomorKuitansi}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });

  } catch (error) {
    console.error('Error generating downloadable kuitansi PDF:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        error: 'Failed to generate downloadable kuitansi PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}