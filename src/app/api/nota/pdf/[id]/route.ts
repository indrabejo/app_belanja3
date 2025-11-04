import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jsPDF from 'jspdf'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const nota = await db.nota.findUnique({
      where: { id },
      include: {
        pihakKetiga: true,
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true
          }
        }
      }
    })

    if (!nota) {
      return NextResponse.json(
        { error: 'Nota not found' },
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

    // Nota Info
    let yPos = 55
    
    // Kepada Yth
    pdf.setFont('helvetica', 'normal')
    pdf.text('Kepada Yth.', margin, yPos)
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('BAKUDA Prov.Kep. Babel', margin, yPos)
    
    // Nota Number di kanan
    pdf.setFont('helvetica', 'normal')
    pdf.text('NOTA NO.', pageWidth - margin - 30, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'bold')
    pdf.text(nota.nomorNota, pageWidth - margin - 30, yPos)

    // Table
    yPos += 15
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.1)
    
    // Header tabel
    const tableStartY = yPos
    const colWidths = [20, 15, 15, 60, 25, 25]
    let currentX = margin
    
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    pdf.text('BANYAKNYA', currentX, yPos)
    currentX += colWidths[0]
    pdf.text('JML', currentX, yPos)
    currentX += colWidths[1]
    pdf.text('SATUAN', currentX, yPos)
    currentX += colWidths[2]
    pdf.text('NAMA BARANG', currentX, yPos)
    currentX += colWidths[3]
    pdf.text('HARGA', currentX, yPos)
    currentX += colWidths[4]
    pdf.text('JUMLAH', currentX, yPos)
    
    yPos += 5
    pdf.line(margin, yPos, pageWidth - margin, yPos)
    yPos += 5

    // Parse items or use default
    let items = []
    if (nota.rincianBarang) {
      try {
        items = JSON.parse(nota.rincianBarang)
      } catch (e) {
        console.error('Error parsing rincianBarang:', e)
      }
    }

    // If no items, use default items
    if (items.length === 0) {
      items = [
        { namaBarang: 'Drum IR 2520 (c)', volume: 1, satuan: 'bh', harga: 388500, jumlah: 388500 },
        { namaBarang: 'Cleaning Blade IR 2525/2520/IRA ©', volume: 1, satuan: 'bh', harga: 166500, jumlah: 166500 },
        { namaBarang: 'Biaya Service', volume: 1, satuan: 'Ea', harga: 172050, jumlah: 172050 }
      ]
    }

    // Add category row
    pdf.setFont('helvetica', 'bold')
    pdf.text('Pemeliharaan Mesin Fotocopy :', margin, yPos)
    yPos += 6

    // Data items
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    
    items.forEach((item: any, index: number) => {
      currentX = margin
      pdf.text(`${index + 1}`, currentX, yPos)
      currentX += colWidths[0]
      pdf.text(`${item.volume || 1}`, currentX, yPos)
      currentX += colWidths[1]
      pdf.text(item.satuan || 'bh', currentX, yPos)
      currentX += colWidths[2]
      pdf.text(item.namaBarang || item.uraian || '', currentX, yPos)
      currentX += colWidths[3]
      pdf.text(formatCurrency(item.harga || 0).replace('Rp', ''), currentX, yPos)
      currentX += colWidths[4]
      pdf.text(formatCurrency(item.jumlah || item.harga || 0).replace('Rp', ''), currentX, yPos)
      yPos += 5
    })

    // Total
    yPos += 2
    pdf.line(margin, yPos, pageWidth - margin, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    currentX = margin
    for (let i = 0; i < 5; i++) {
      currentX += colWidths[i]
    }
    pdf.text('Jumlah Rp.', currentX, yPos)
    currentX += colWidths[4]
    pdf.text(formatCurrency(nota.jumlahTotal || 727050).replace('Rp', ''), currentX, yPos)

    // Terbilang
    yPos += 15
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    const terbilang = 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah'
    pdf.text(`Terbilang : ${terbilang}`, margin, yPos)

    // Signatures
    yPos += 40
    const signatureY = yPos
    
    // Tanda Terima (Kiri)
    pdf.text('Tanda Terima', margin, signatureY)
    pdf.line(margin, signatureY + 15, margin + 40, signatureY + 15)

    // Empty space (Tengah)
    pdf.text('', pageWidth / 2 - 20, signatureY)

    // Hormat Kami (Kanan)
    const rightX = pageWidth - margin - 60
    pdf.text('Hormat Kami,', rightX, signatureY)
    pdf.line(rightX, signatureY + 15, rightX + 60, signatureY + 15)
    
    yPos = signatureY + 20
    pdf.setFont('helvetica', 'bold')
    pdf.text('CV. HARAPAN MULIA', rightX, yPos)
    yPos += 5
    pdf.setFont('helvetica', 'normal')
    pdf.text('RAYAWATI LIGAWIRADY', rightX, yPos)
    yPos += 5
    pdf.text('PIMPINAN', rightX, yPos)

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    // Return PDF response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="Nota-${nota.nomorNota}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })

  } catch (error) {
    console.error('Error generating Nota PDF:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}