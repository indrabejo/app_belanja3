import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jsPDF from 'jspdf';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    console.log('Generating PDF for kuitansi ID:', id);
    
    // Fetch kuitansi data with related information
    const kuitansi = await db.kuitansi.findUnique({
      where: { id: id },
      include: {
        spby: {
          include: {
            suratTagihan: {
              include: {
                order: {
                  include: {
                    pihakKetiga: true,
                    bastbs: true,
                    notas: true,
                    kepalaOpd: true,
                    pengurusBarang: true,
                    pejabatTeknis: true,
                    opd: true,
                    programKegiatan: true,
                    suratTagihans: true
                  }
                }
              }
            }
          }
        },
        pihakKetiga: true
      }
    });

    if (!kuitansi) {
      console.error('Kuitansi not found for ID:', id);
      return NextResponse.json({ error: 'Kuitansi not found' }, { status: 404 });
    }

    console.log('Kuitansi data:', JSON.stringify(kuitansi, null, 2));

    // Create PDF in F4 format (210mm x 330mm)
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [210, 330] // F4 size
    });

    // Load logo
    const logoPath = path.join(process.cwd(), 'public', 'logo-babel.png');
    let logoBase64 = '';
    
    try {
      if (fs.existsSync(logoPath)) {
        const logoImage = fs.readFileSync(logoPath);
        logoBase64 = Buffer.from(logoImage).toString('base64');
      }
    } catch (logoError) {
      console.warn('Failed to load logo:', logoError);
    }

    // Add logo if available
    if (logoBase64) {
      try {
        pdf.addImage(`data:image/png;base64,${logoBase64}`, 'PNG', 15, 10, 30, 30);
      } catch (imageError) {
        console.warn('Failed to add logo to PDF:', imageError);
      }
    }

    // Set font
    pdf.setFont('helvetica');

    // Header Instansi - Centered at top
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PEMERINTAH PROVINSI', 105, 20, { align: 'center' });
    pdf.text('KEPULAUAN BANGKA BELITUNG', 105, 26, { align: 'center' });
    pdf.text('BADAN KEUANGAN DAERAH', 105, 32, { align: 'center' });

    // Spacing
    let yPosition = 45;

    // Informasi Tahun Anggaran dan Kode Rekening
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    pdf.text('Tahun Anggaran', 20, yPosition);
    pdf.text(':', 55, yPosition);
    pdf.text('2025', 60, yPosition);
    
    yPosition += 6;
    pdf.text('Kode Rekening', 20, yPosition);
    pdf.text(':', 55, yPosition);
    pdf.text('5.02.01.1.09.0006.5.1.02.03.02.0117', 60, yPosition);

    yPosition += 10;

    // Bagian Diperiksa Oleh dan BUKTI PEMBAYARAN
    pdf.text('Diperiksa Oleh :', 20, yPosition);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BUKTI PEMBAYARAN', 105, yPosition, { align: 'center' });
    pdf.setFont('helvetica', 'normal');

    yPosition += 15;

    // Sudah terima dari
    pdf.text('Sudah terima dari', 20, yPosition);
    pdf.text(':', 55, yPosition);
    const receiverText = kuitansi.diterimaDari || 'Bendaharan Pengeluaran Badan Keuangan Daerah Prov. Kep. Bangka Belitung';
    const receiverLines = pdf.splitTextToSize(receiverText, 120);
    pdf.text(receiverLines, 60, yPosition);
    yPosition += receiverLines.length * 5;

    yPosition += 5;

    // Uang Banyaknya
    pdf.text('Uang Banyaknya', 20, yPosition);
    pdf.text(':', 55, yPosition);
    pdf.setFont('helvetica', 'bold');
    const amountText = `= ${kuitansi.uraian || 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah'} =`;
    pdf.text(amountText, 105, yPosition, { align: 'center' });
    pdf.setFont('helvetica', 'normal');

    yPosition += 10;

    // Yaitu Untuk
    pdf.text('Yaitu Untuk', 20, yPosition);
    pdf.text(':', 55, yPosition);
    
    const order = kuitansi.spby?.suratTagihan?.order;
    const pihakKetigaName = kuitansi.pihakKetiga?.namaPerusahaan || 'PIHAK KETIGA';
    
    let orderText;
    if (order) {
      orderText = `Pembayaran Sub Kegiatan Pemeliharaan Peralatan dan Mesin lainnya berupa pemeliharaan Alat Kantor dan Rumah Tangga -Alat Kantor - Alat Kantor Lainnya berupa Pemeliharaan Mesin Fotocopy pada kantor BAKUDA Provinsi Kepulauan Bangka Belitung kepada ${pihakKetigaName} sesuai Order Nomor : ${order.nomor} tanggal ${new Date(order.tanggal).toLocaleDateString('id-ID')} dan BASTB Nomor : ${kuitansi.nomorKuitansi} tanggal ${new Date(kuitansi.tanggal).toLocaleDateString('id-ID')} ---`;
    } else {
      orderText = kuitansi.untukPembayaran || `Pembayaran jasa kepada ${pihakKetigaName} sesuai kuitansi`;
    }
    
    const purposeLines = pdf.splitTextToSize(orderText, 120);
    pdf.text(purposeLines, 60, yPosition);
    yPosition += purposeLines.length * 5;

    yPosition += 20;

    // Bagian Kanan - Tanda Tangan
    pdf.text('Pangkalpinang,', 130, yPosition);
    yPosition += 8;
    pdf.text('Tandatangan Yang Menerima,', 130, yPosition);
    yPosition += 8;
    pdf.text(pihakKetigaName, 130, yPosition);
    yPosition += 25;
    pdf.setFont('helvetica', 'bold');
    pdf.text(pihakKetigaName, 130, yPosition);
    pdf.setFont('helvetica', 'normal');
    yPosition += 5;
    pdf.text('PIMPINAN', 130, yPosition);

    yPosition += 15;

    // Nilai Rupiah
    pdf.text('Rp.', 130, yPosition);
    
    // Create boxes for numbers
    pdf.rect(145, yPosition - 3, 25, 8);
    pdf.rect(170, yPosition - 3, 25, 8);
    
    const jumlah = kuitansi.jumlah || 0;
    pdf.text(formatNumber(jumlah), 147, yPosition + 2);
    pdf.text(formatNumber(jumlah), 172, yPosition + 2);

    yPosition += 20;

    // Bagian Bawah - Tanda Tangan Pejabat
    pdf.text('Setuju dibebankan pada kode rekening berkenaan,', 20, yPosition);
    yPosition += 5;
    pdf.text('Pengguna Anggaran,', 20, yPosition);
    yPosition += 25;
    pdf.setFont('helvetica', 'bold');
    pdf.text('M. HARIS AR.AP, M.H', 20, yPosition);
    pdf.setFont('helvetica', 'normal');
    yPosition += 5;
    pdf.text('NIP. 19760620 199502 1 001', 20, yPosition);

    // Right side
    pdf.text('Yang membayar', 130, yPosition - 35);
    yPosition += 5;
    pdf.text('Bendahara Pengeluaran,', 130, yPosition - 35);
    yPosition += 25;
    pdf.setFont('helvetica', 'bold');
    pdf.text('RATNA NINGSIH, SE', 130, yPosition - 35);
    pdf.setFont('helvetica', 'normal');
    yPosition += 5;
    pdf.text('NIP. 19870210 201101 2 004', 130, yPosition - 35);

    yPosition += 20;

    // Pernyataan Barang/Pekerjaan
    pdf.setFont('helvetica', 'bold');
    pdf.text('Barang/ Pekerjaan tersebut telah diterima/ diselesaikan dengan lengkap dan baik', 105, yPosition, { align: 'center' });
    pdf.setFont('helvetica', 'normal');

    yPosition += 15;

    // Bottom signatures
    pdf.text('Pejabat yang bertanggungjawab', 50, yPosition);
    pdf.text('Mengetahui,', 130, yPosition);
    yPosition += 5;
    pdf.text('Pejabat Pelaksana Teknis Kegiatan,', 130, yPosition);
    yPosition += 25;
    pdf.setFont('helvetica', 'bold');
    pdf.text('ILCHAM VEBRIANTORO, S.M', 50, yPosition);
    pdf.text('WB. ANDRIKA BEI, ST', 130, yPosition);
    pdf.setFont('helvetica', 'normal');
    yPosition += 5;
    pdf.text('NIP. 19910205 201402 1 001', 50, yPosition);
    pdf.text('NIP. 19830625 201001 1 012', 130, yPosition);

    // Convert PDF to base64
    const pdfBase64 = pdf.output('datauristring').split(',')[1];

    // Return PDF as base64
    return new NextResponse(`data:application/pdf;base64,${pdfBase64}`, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="kuitansi-${kuitansi.nomorKuitansi}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });

  } catch (error) {
    console.error('Error generating kuitansi PDF:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        error: 'Failed to generate kuitansi PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

function formatNumber(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(amount);
}