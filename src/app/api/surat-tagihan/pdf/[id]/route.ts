import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jsPDF from 'jspdf'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const suratTagihan = await db.suratTagihan.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true
          }
        },
        pihakKetiga: {
          include: {
            rekeningBanks: true
          }
        },
        nota: true,
        bastb: true
      }
    })

    if (!suratTagihan) {
      return NextResponse.json(
        { error: 'Surat Tagihan not found' },
        { status: 404 }
      )
    }

    // Create PDF with A4 page size
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    // Page dimensions
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 20
    const contentWidth = pageWidth - 2 * margin

    // Helper function for formatting currency
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount)
    }

    // Set font
    pdf.setFont('helvetica')

    // Header CV. HARAPAN MULIA
    pdf.setFontSize(16)
    pdf.setFont('helvetica', 'bold')
    pdf.text('CV. HARAPAN MULIA', pageWidth / 2, 30, { align: 'center' })
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text('Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang', pageWidth / 2, 36, { align: 'center' })
    pdf.text('Telp. (0717) 439426, 439429 Fax. (0717) 439427', pageWidth / 2, 42, { align: 'center' })

    // Date and location
    const formattedDate = new Date(suratTagihan.tanggal).toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Pangkalpinang, ${formattedDate}`, pageWidth - margin - 60, 55)

    // Recipient
    let yPos = 70
    pdf.setFont('helvetica', 'normal')
    pdf.text('Kepada Yth.:', margin, yPos)
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Kepala BAKUDA', margin, yPos)
    yPos += 5
    pdf.text('Provinsi Kepulauan Bangka Belitung', margin, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'normal')
    pdf.text('di', margin, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'bold')
    pdf.text('PANGKALPINANG', margin, yPos)

    // Letter body
    yPos += 15
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    
    const pihakKetigaName = suratTagihan.pihakKetiga?.namaPerusahaan || suratTagihan.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'
    const kegiatan = suratTagihan.uraian || 'Pemeliharaan Mesin Fotocopy'
    const tahun = new Date(suratTagihan.tanggal).getFullYear()
    const terbilang = 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah' // Bisa dari function terbilang
    
    const paragraph1 = `Bersama ini kami sampaikan Surat Tagihan Pembayaran berupa ${kegiatan} bulan Mei Tahun ${tahun} pada Kantor BAKUDA Prov. Kep. Bangka Belitung Tahun Anggaran ${tahun} sejumlah Rp. ${suratTagihan.jumlahTagihan.toLocaleString('id-ID')},- (${terbilang}) kepada ${pihakKetigaName}.`
    
    // Word wrap for paragraph 1
    const words1 = paragraph1.split(' ')
    let line1 = ''
    const lineHeight = 5
    
    for (const word of words1) {
      const testLine = line1 + (line1 ? ' ' : '') + word
      const testWidth = pdf.getTextWidth(testLine)
      
      if (testWidth <= contentWidth) {
        line1 = testLine
      } else {
        if (line1) {
          pdf.text(line1, margin, yPos)
          yPos += lineHeight
          line1 = word
        } else {
          pdf.text(word, margin, yPos)
          yPos += lineHeight
        }
      }
    }
    if (line1) {
      pdf.text(line1, margin, yPos)
      yPos += lineHeight
    }
    
    yPos += 8
    
    // Get rekening info
    const rekeningInfo = suratTagihan.pihakKetiga?.rekeningBanks?.[0] || {
      nomorRekening: suratTagihan.noRekeningTujuan || '7141-01-000007-56-4',
      bank: 'BRI'
    }
    
    const paragraph2 = `Pembayaran sejumlah terbilang diatas ditransfer ke rekening ${rekeningInfo.bank} dengan Nomor Rekening : ${rekeningInfo.nomorRekening} an. ${pihakKetigaName}.`
    
    // Word wrap for paragraph 2
    const words2 = paragraph2.split(' ')
    let line2 = ''
    
    for (const word of words2) {
      const testLine = line2 + (line2 ? ' ' : '') + word
      const testWidth = pdf.getTextWidth(testLine)
      
      if (testWidth <= contentWidth) {
        line2 = testLine
      } else {
        if (line2) {
          pdf.text(line2, margin, yPos)
          yPos += lineHeight
          line2 = word
        } else {
          pdf.text(word, margin, yPos)
          yPos += lineHeight
        }
      }
    }
    if (line2) {
      pdf.text(line2, margin, yPos)
      yPos += lineHeight
    }
    
    yPos += 8
    
    const paragraph3 = 'Demikian kami sampaikan, atas kerjasamanya diucapkan terima kasih'
    pdf.text(paragraph3, margin, yPos)

    // Closing and signature
    yPos += 20
    pdf.setFont('helvetica', 'bold')
    pdf.text('Hormat Kami,', margin, yPos)
    
    yPos += 25
    pdf.line(margin, yPos, margin + 60, yPos)
    
    yPos += 5
    pdf.text('CV. HARAPAN MULIA.', margin, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'normal')
    pdf.text('RAYAWATI LIGAWIRADY', margin, yPos)
    yPos += 5
    pdf.text('PIMPINAN', margin, yPos)

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    // Return PDF response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="Surat-Tagihan-${suratTagihan.id}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })

  } catch (error) {
    console.error('Error generating Surat Tagihan PDF:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}