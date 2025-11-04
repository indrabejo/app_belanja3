import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jsPDF from 'jspdf'
import fs from 'fs'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const spby = await db.spby.findUnique({
      where: { id },
      include: {
        suratTagihan: {
          include: {
            order: {
              include: {
                pihakKetiga: true,
                programKegiatan: true,
                opd: true
              }
            },
            pihakKetiga: true
          }
        },
        pihakBayar: true,
        kuitansis: true
      }
    })

    if (!spby) {
      return NextResponse.json(
        { error: 'SPBy not found' },
        { status: 404 }
      )
    }

    // Get PEMDA data for header
    const pemda = await db.pemda.findFirst()

    // Create PDF with F4 page size (210mm x 330mm)
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [210, 330] // F4 size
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

    // Header dengan Logo
    try {
      const logoPath = path.join(process.cwd(), 'public', 'logo-babel.png')
      const logoExists = fs.existsSync(logoPath)
      
      if (logoExists) {
        const logoData = fs.readFileSync(logoPath)
        const base64Logo = logoData.toString('base64')
        pdf.addImage(`data:image/png;base64,${base64Logo}`, 'PNG', margin, 18, 25, 25)
      }
    } catch (error) {
      console.error('Error loading logo:', error)
    }

    // Header Text
    const headerStartY = 18
    const firstLineY = headerStartY + 4
    const uniformSpacing = 4.5
    
    // Baris 1: Nama PEMDA
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    const text1 = pemda?.nama || 'PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG'
    pdf.text(text1, pageWidth / 2, firstLineY, { align: 'center' })
    
    // Baris 2: Nama OPD
    pdf.setFontSize(19)
    const text2 = spby.suratTagihan?.order?.opd?.nama || 'BADAN KEUANGAN DAERAH'
    pdf.text(text2, pageWidth / 2, firstLineY + uniformSpacing, { align: 'center' })
    
    // Baris 3: Alamat
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    const text3 = spby.suratTagihan?.order?.opd?.alamat || 'Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung'
    pdf.text(text3, pageWidth / 2, firstLineY + uniformSpacing * 2, { align: 'center' })
    
    // Baris 4: Kontak
    const text4 = `Telp. ${spby.suratTagihan?.order?.opd?.telepon || '(0717) 439426, 439429'} Fax. (0717) 439427`
    pdf.text(text4, pageWidth / 2, firstLineY + uniformSpacing * 3, { align: 'center' })
    
    // Baris 5: Kota
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    const text5 = pemda?.provinsi || 'PANGKALPINANG 33418'
    pdf.text(text5.toUpperCase(), pageWidth / 2, firstLineY + uniformSpacing * 4, { align: 'center' })

    // Garis pemisah
    const lineY = firstLineY + uniformSpacing * 4 + 4
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.2)
    pdf.line(margin, lineY, pageWidth - margin, lineY)
    pdf.line(margin, lineY + 2, pageWidth - margin, lineY + 2)

    // Judul Dokumen
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    const titleText = 'SURAT PERNYATAAN BELUM MEMILIKI BUKTI PEMBAYARAN'
    pdf.text(titleText, pageWidth / 2, lineY + 10, { align: 'center' })

    // Informasi SPBy
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    let infoY = lineY + 30
    
    // Grid layout untuk info
    const leftCol = margin
    const rightCol = pageWidth / 2 + 10
    
    // Kiri
    pdf.text('Nomor:', leftCol, infoY)
    pdf.text(`: ${spby.nomorSpby}`, leftCol + 25, infoY)
    infoY += 6
    pdf.text('Tanggal:', leftCol, infoY)
    const formattedDate = new Date(spby.tanggal).toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
    pdf.text(`: ${formattedDate}`, leftCol + 25, infoY)
    
    // Kanan
    pdf.text('Kepada:', rightCol, infoY - 6)
    pdf.text(`: ${spby.pihakBayar?.namaPerusahaan || 'CV. HARAPAN MULIA'}`, rightCol + 25, infoY - 6)
    infoY += 6
    pdf.text('Alamat:', rightCol, infoY)
    pdf.text(`: ${spby.pihakBayar?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'}`, rightCol + 25, infoY)

    // Isi Surat
    infoY += 15
    const order = spby.suratTagihan?.order
    const pihakKetigaName = order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'
    
    pdf.text(`Berdasarkan Order No. ${order?.nomorOrder || 'ORDER-001'} tanggal ${formattedDate} oleh ${pihakKetigaName} telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP barang-barang sebagai berikut:`, margin, infoY)

    // Tabel Barang
    infoY += 15
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.1)
    
    // Header tabel
    const colWidths = [10, 80, 15, 20, 25, 30]
    let currentX = margin
    
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    pdf.text('NO', currentX, infoY)
    currentX += colWidths[0]
    pdf.text('NAMA BARANG/JASA', currentX, infoY)
    currentX += colWidths[1]
    pdf.text('VOLUME', currentX, infoY)
    currentX += colWidths[2]
    pdf.text('SATUAN', currentX, infoY)
    currentX += colWidths[3]
    pdf.text('HARGA', currentX, infoY)
    currentX += colWidths[4]
    pdf.text('JUMLAH', currentX, infoY)
    currentX += colWidths[5]
    pdf.text('KETERANGAN', currentX, infoY)
    
    infoY += 5
    pdf.line(margin, infoY, pageWidth - margin, infoY)
    infoY += 5

    // Data items (dari order)
    const items = order?.items ? JSON.parse(order.items) : []
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    
    items.forEach((item: any, index: number) => {
      currentX = margin
      pdf.text(`${index + 1}`, currentX, infoY)
      currentX += colWidths[0]
      pdf.text(item.namaBarang || item.uraian || '', currentX, infoY)
      currentX += colWidths[1]
      pdf.text(`${item.volume || 1}`, currentX, infoY)
      currentX += colWidths[2]
      pdf.text(item.satuan || 'bh', currentX, infoY)
      currentX += colWidths[3]
      pdf.text(formatCurrency(item.harga || 0).replace('Rp', ''), currentX, infoY)
      currentX += colWidths[4]
      pdf.text(formatCurrency(item.jumlah || item.harga || 0).replace('Rp', ''), currentX, infoY)
      currentX += colWidths[5]
      pdf.text('Telah diterima dengan baik dan cukup sesuai dengan spesifikasi yang ada didalam order', currentX, infoY)
      infoY += 5
    })

    // Total
    infoY += 2
    pdf.line(margin, infoY, pageWidth - margin, infoY)
    infoY += 5
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    currentX = margin
    for (let i = 0; i < 5; i++) {
      currentX += colWidths[i]
    }
    pdf.text('JUMLAH (Rp.)', currentX, infoY)
    currentX += colWidths[4]
    pdf.text(formatCurrency(order?.jumlahHargaSetelahPajak || 0).replace('Rp', ''), currentX, infoY)

    // Keterangan pajak
    infoY += 10
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    pdf.text('*Harga sudah termasuk pajak', margin, infoY)

    // Terbilang
    infoY += 10
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    const terbilang = 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah'
    pdf.text(`Terbilang : ${terbilang}`, margin, infoY)

    // Penutup
    infoY += 15
    pdf.text('Demikian Surat Pernyataan Belum Memiliki Bukti Pembayaran ini dibuat, untuk digunakan sebagaimana mestinya.', margin, infoY)

    // Tanda tangan
    infoY += 30
    const signatureY = infoY
    
    // Pihak Kedua (Kiri)
    pdf.text('Yang Menerima', margin, signatureY)
    pdf.text('Pengurus Barang Pengguna,', margin, signatureY + 20)
    pdf.line(margin, signatureY + 35, margin + 60, signatureY + 35)
    pdf.text('ILCHAM VEBRIANTORO, S.M', margin, signatureY + 40)
    pdf.text('NIP. 19910205 201402 1 001', margin, signatureY + 45)

    // Pihak Pertama (Kanan)
    const rightX = pageWidth - margin - 80
    pdf.text('Yang Menyerahkan,', rightX, signatureY)
    pdf.text(pihakKetigaName, rightX, signatureY + 10)
    pdf.line(rightX, signatureY + 35, rightX + 60, signatureY + 35)
    pdf.text('RAYAWATI LIGAWIRADY', rightX, signatureY + 40)
    pdf.text('PIMPINAN', rightX, signatureY + 45)

    // Pejabat Teknis (Tengah Kiri)
    const middleX = margin + 80
    pdf.text('Pejabat Pelaksana Teknis Kegiatan,', middleX, signatureY + 60)
    pdf.line(middleX, signatureY + 75, middleX + 60, signatureY + 75)
    pdf.text('WB. ANDRIKA BEI, ST', middleX, signatureY + 80)
    pdf.text('NIP. 19830625 201001 1 012', middleX, signatureY + 85)

    // Kepala OPD (Tengah Kanan)
    const headX = pageWidth - margin - 120
    pdf.text('Mengetahui;', headX, signatureY + 60)
    pdf.text('Kepala Badan Keuangan Daerah', headX, signatureY + 65)
    pdf.text('Provinsi Kepulauan Bangka Belitung', headX, signatureY + 70)
    pdf.line(headX, signatureY + 75, headX + 80, signatureY + 75)
    pdf.text('M. HARIS AR. AP, M.H', headX, signatureY + 80)
    pdf.text('NIP. 19760620 199502 1 001', headX, signatureY + 85)

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    // Return PDF response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="SPBy-${spby.nomorSpby}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })

  } catch (error) {
    console.error('Error generating SPBy PDF:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}