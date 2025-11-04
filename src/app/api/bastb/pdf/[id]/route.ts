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
    
    const bastb = await db.bastb.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            pihakKetiga: true,
            programKegiatan: true,
            opd: true,
            pejabatTeknis: true,
            pengurusBarang: true,
            kepalaOpd: true
          }
        }
      }
    })

    if (!bastb) {
      return NextResponse.json(
        { error: 'BASTB not found' },
        { status: 404 }
      )
    }

    // Get PEMDA data for header
    const pemda = await db.pemda.findFirst()
    
    // Parse items
    const items = bastb.rincianBarang ? JSON.parse(bastb.rincianBarang) : []
    
    // Calculate total from items if not stored in database
    const totalJumlah = items.reduce((total: number, item: any) => {
      return total + (item.jumlah || 0)
    }, 0)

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

    // Helper function for formatting currency (without Rp prefix and proper formatting)
    const formatCurrency = (amount: number) => {
      return amount.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      })
    }

    // Helper function for formatting keterangan with prefixes
    const formatKeterangan = (keterangan: string) => {
      if (!keterangan || keterangan.trim() === '') {
        return ''
      }
      
      // Check if keterangan already contains the prefixes
      const hasKegiatan = keterangan.toLowerCase().includes('kegiatan/sub kegiatan:')
      const hasNoRek = keterangan.toLowerCase().includes('no.rek:')
      
      let formattedKeterangan = keterangan.trim()
      
      // Add Kegiatan/Sub Kegiatan prefix if not present
      if (!hasKegiatan) {
        formattedKeterangan = `Kegiatan/Sub Kegiatan: ${formattedKeterangan}`
      }
      
      // Add No.Rek prefix if not present
      if (!hasNoRek) {
        formattedKeterangan = `${formattedKeterangan}\nNo.Rek: 5.02.01.1.09.0006.5.1.02.03.02.0117`
      }
      
      return formattedKeterangan
    }

    // Helper function to convert number to Indonesian text
    const formatTanggalText = (day: number) => {
      const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh', 'dua puluh satu', 'dua puluh dua', 'dua puluh tiga', 'dua puluh empat', 'dua puluh lima', 'dua puluh enam', 'dua puluh tujuh', 'dua puluh delapan', 'dua puluh sembilan', 'tiga puluh', 'tiga puluh satu']
      return units[day] || day.toString()
    }

    const formatTahunText = (year: number) => {
      const thousands = Math.floor(year / 1000)
      const hundreds = Math.floor((year % 1000) / 100)
      const tens = Math.floor((year % 100) / 10)
      const units = year % 10
      
      const thousandsText = ['', 'satu', 'dua', 'tiga'][thousands] + ' ribu'
      const hundredsText = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'][hundreds] + ' ratus'
      const tensText = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh'][tens]
      const unitsText = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'][units]
      
      return `${thousandsText} ${hundredsText} ${tensText} ${unitsText}`.replace(/\s+/g, ' ').trim()
    }

    const formatTanggal = (date: Date) => {
      const day = date.getDate().toString().padStart(2, '0')
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const year = date.getFullYear()
      return `${day}-${month}-${year}`
    }

    // Simple terbilang function
    const formatTerbilang = (num: number) => {
      const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
      const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
      const tens = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
      const thousands = ['', 'ribu', 'juta', 'miliar', 'triliun']
      
      if (num === 0) return 'nol'
      if (num < 10) return units[num]
      if (num < 20) return teens[num - 10]
      if (num < 100) {
        const ten = Math.floor(num / 10)
        const unit = num % 10
        return tens[ten] + (unit ? ' ' + units[unit] : '')
      }
      if (num < 1000) {
        const hundred = Math.floor(num / 100)
        const remainder = num % 100
        return (hundred === 1 ? 'seratus' : units[hundred] + ' ratus') + (remainder ? ' ' + formatTerbilang(remainder) : '')
      }
      
      // For larger numbers, use simplified version
      return num.toString()
    }

    // Helper function for text wrapping in header
    const wrapHeaderText = (text: string, maxWidth: number, fontSize: number) => {
      pdf.setFontSize(fontSize)
      const words = text.split(' ')
      const lines: string[] = []
      let currentLine = ''
      
      for (const word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word
        const testWidth = pdf.getTextWidth(testLine)
        
        if (testWidth <= maxWidth) {
          currentLine = testLine
        } else {
          if (currentLine) {
            lines.push(currentLine)
            currentLine = word
          } else {
            lines.push(word)
          }
        }
      }
      
      if (currentLine) {
        lines.push(currentLine)
      }
      
      return lines
    }

    // Set font
    pdf.setFont('helvetica')

    // Header dengan Logo Provinsi Kepulauan Bangka Belitung
    try {
      const logoPath = path.join(process.cwd(), 'public', 'logo-babel.png')
      const logoExists = fs.existsSync(logoPath)
      
      if (logoExists) {
        const logoData = fs.readFileSync(logoPath)
        const base64Logo = logoData.toString('base64')
        pdf.addImage(`data:image/png;base64,${base64Logo}`, 'PNG', margin, 18, 25, 25)
      } else {
        // Fallback logo
        pdf.setFillColor(0, 50, 150)
        pdf.rect(margin, 18, 25, 25, 'F')
        pdf.setFillColor(255, 255, 255)
        pdf.circle(margin + 12.5, 30.5, 8, 'F')
        pdf.setFillColor(0, 50, 150)
        pdf.setFontSize(8)
        pdf.setTextColor(255, 255, 255)
        pdf.text('BABEL', margin + 12.5, 30.5, { align: 'center' })
        pdf.setDrawColor(255, 215, 0)
        pdf.setLineWidth(0.2)
        pdf.line(margin + 4, 22, margin + 21, 22)
        pdf.line(margin + 4, 39, margin + 21, 39)
      }
      
      pdf.setTextColor(0, 0, 0)
      pdf.setLineWidth(0.2)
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
    
    const availableWidth = pageWidth - margin - (margin + 30)
    const centerX = margin + 30 + (availableWidth / 2)
    
    let text1 = pemda?.nama || 'PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG'
    let text1Width = pdf.getTextWidth(text1)
    while (text1Width > availableWidth - 10 && pdf.getFontSize() > 14) {
      pdf.setFontSize(pdf.getFontSize() - 1)
      text1Width = pdf.getTextWidth(text1)
    }
    pdf.text(text1, centerX, firstLineY, { align: 'center' })
    
    // Baris 2: Nama OPD
    const opdFontSize = pdf.getFontSize() - 1
    pdf.setFontSize(opdFontSize)
    pdf.setFont('helvetica', 'bold')
    
    let text2 = bastb.order?.opd?.nama || pemda?.nama || 'BADAN KEUANGAN DAERAH'
    const opdLines = wrapHeaderText(text2, availableWidth - 10, opdFontSize)
    
    let opdCurrentY = firstLineY + uniformSpacing
    opdLines.forEach((line, index) => {
      pdf.text(line, centerX, opdCurrentY, { align: 'center' })
      if (index < opdLines.length - 1) {
        opdCurrentY += uniformSpacing
      }
    })
    
    const nextYAfterOPD = firstLineY + uniformSpacing + (opdLines.length - 1) * uniformSpacing
    
    // Baris 3: Alamat
    const addressFontSize = 11
    pdf.setFontSize(addressFontSize)
    pdf.setFont('helvetica', 'normal')
    
    let text3 = 'Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung'
    if (bastb.order?.opd?.alamat && bastb.order.opd.alamat.trim() !== '') {
      text3 = bastb.order.opd.alamat
    } else if (pemda?.alamat && pemda.alamat.trim() !== '') {
      text3 = pemda.alamat
    }
    
    const addressLines = wrapHeaderText(text3, availableWidth - 10, addressFontSize)
    
    let addressCurrentY = nextYAfterOPD + uniformSpacing
    addressLines.forEach((line, index) => {
      pdf.text(line, centerX, addressCurrentY, { align: 'center' })
      if (index < addressLines.length - 1) {
        addressCurrentY += uniformSpacing
      }
    })
    
    const nextYAfterAddress = nextYAfterOPD + uniformSpacing + (addressLines.length - 1) * uniformSpacing
    
    // Baris 4: Kontak
    const kontakFontSize = 11
    pdf.setFontSize(kontakFontSize)
    
    let kontakParts = []
    if (bastb.order?.opd?.telepon && bastb.order.opd.telepon.trim() !== '') {
      kontakParts.push(`Telp. ${bastb.order.opd.telepon}`)
    }
    if (kontakParts.length === 0) {
      kontakParts.push('Telp. (0717) 439426, 439429 Fax. (0717) 439427')
    }
    
    let text4 = kontakParts.join(', ')
    const kontakLines = wrapHeaderText(text4, availableWidth - 10, kontakFontSize)
    
    let kontakCurrentY = nextYAfterAddress + uniformSpacing
    kontakLines.forEach((line, index) => {
      pdf.text(line, centerX, kontakCurrentY, { align: 'center' })
      if (index < kontakLines.length - 1) {
        kontakCurrentY += uniformSpacing
      }
    })
    
    const nextYAfterKontak = nextYAfterAddress + uniformSpacing + (kontakLines.length - 1) * uniformSpacing
    
    // Baris 5: Kota
    pdf.setFontSize(kontakFontSize + 1)
    pdf.setFont('helvetica', 'bold')
    
    let text5 = pemda?.provinsi || 'PANGKALPINANG 33418'
    pdf.text(text5.toUpperCase(), centerX, nextYAfterKontak + uniformSpacing, { align: 'center' })
    
    const finalHeaderY = nextYAfterKontak + uniformSpacing

    // Garis pemisah
    const lineStart = margin
    const lineEnd = pageWidth - margin
    const lineY = finalHeaderY + 4
    
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.2)
    pdf.line(lineStart, lineY, lineEnd, lineY)
    pdf.setLineWidth(0.2)
    pdf.line(lineStart, lineY + 2, lineEnd, lineY + 2)

    // Judul Dokumen
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    const bastbText = 'BERITA ACARA SERAH TERIMA BARANG'
    const bastbX = pageWidth / 2
    const bastbY = lineY + 10
    pdf.text(bastbText, bastbX, bastbY, { align: 'center' })
    
    // Garis bawah untuk judul
    const bastbWidth = pdf.getTextWidth(bastbText)
    pdf.setLineWidth(0.2)
    pdf.line(bastbX - bastbWidth/2, bastbY + 2, bastbX + bastbWidth/2, bastbY + 2)

    // Nomor BASTB
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    const nomorText = `NOMOR : ${bastb.nomorBastb || '027/ 44/ BASTB/ BAKUDA/ 2025'}`
    pdf.text(nomorText, pageWidth / 2, bastbY + 10, { align: 'center' })

    // Opening statement
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    let yPos = bastbY + 20
    
    // Format date from database
    const tanggal = new Date(bastb.tanggal)
    const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][tanggal.getDay()]
    const tanggalText = formatTanggalText(tanggal.getDate())
    const bulanText = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][tanggal.getMonth()]
    const tahunText = formatTahunText(tanggal.getFullYear())
    const tanggalStr = formatTanggal(tanggal)
    
    const openingText = `Pada hari ini ${hari} tanggal ${tanggalText} bulan ${bulanText} tahun ${tahunText} (${tanggalStr}), yang bertandatangan di bawah ini :`
    const openingLines = pdf.splitTextToSize(openingText, contentWidth)
    openingLines.forEach((line: string) => {
      pdf.text(line, margin, yPos)
      yPos += 5
    })

    // Parties Section
    yPos += 5
    
    // PIHAK PERTAMA Section
    pdf.setFont('helvetica', 'bold')
    pdf.text('Nama', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    const namaPihak1 = bastb.pihak1?.namaPimpinan ? 
      `${bastb.pihak1.namaPimpinan} (${bastb.pihak1.namaPerusahaan})` : 
      (bastb.pihak1?.namaPerusahaan || 'CV. HARAPAN MULIA')
    pdf.text(`: ${namaPihak1}`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Jabatan', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: ${bastb.pihak1?.jabatanPimpinan || 'Pimpinan'}`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Alamat', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: ${bastb.pihak1?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'}`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Disebut', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: PIHAK PERTAMA`, margin + 15, yPos)
    pdf.setLineWidth(0.2)
    pdf.line(margin + 15, yPos + 1, margin + 15 + pdf.getTextWidth('PIHAK PERTAMA'), yPos + 1)

    // PIHAK KEDUA Section - Moved below PIHAK PERTAMA
    yPos += 12
    pdf.setFont('helvetica', 'bold')
    pdf.text('Nama', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    const namaPihak2 = bastb.pihak2?.namaPimpinan || 
      (bastb.order?.pengurusBarang?.nama) || 
      'ILCHAM VEBRIANTORO, S.M'
    pdf.text(`: ${namaPihak2}`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('NIP', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    const nipPihak2 = bastb.order?.pengurusBarang?.nip || '19910205 201402 1 001'
    pdf.text(`: ${nipPihak2}`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Jabatan', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: Pengurus Barang Pengguna BAKUDA Prov.Kep.Bangka Belitung`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Alamat', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung`, margin + 15, yPos)
    
    yPos += 6
    pdf.setFont('helvetica', 'bold')
    pdf.text('Disebut', margin, yPos)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: PIHAK KEDUA`, margin + 15, yPos)
    pdf.setLineWidth(0.2)
    pdf.line(margin + 15, yPos + 1, margin + 15 + pdf.getTextWidth('PIHAK KEDUA'), yPos + 1)

    // Description
    yPos += 15
    const descriptionText = `Berdasarkan Order No. ${bastb.order?.nomorOrder || '027/43/ORD/BAKUDA/2025'} tanggal ${formatTanggal(new Date(bastb.order?.tanggal || bastb.tanggal))} oleh PIHAK PERTAMA telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP kepada PIHAK KEDUA barang-barang sebagai berikut:`
    const descriptionLines = pdf.splitTextToSize(descriptionText, contentWidth)
    descriptionLines.forEach((line: string) => {
      pdf.text(line, margin, yPos)
      yPos += 5
    })

    // TABLE SECTION
    yPos += 10
    
    // Table configuration
    const tableTop = yPos
    const colWidths = [10, 45, 12, 12, 20, 20, 21] // NO, NAMA BARANG/JASA, VOLUME, SATUAN, HARGA, JUMLAH, KETERANGAN
    const tableWidth = colWidths.reduce((a, b) => a + b, 0)
    const headerLineWidth = lineEnd - lineStart
    const startX = lineStart
    const adjustedColWidths = colWidths.map(width => (width / tableWidth) * headerLineWidth)
    const adjustedTableWidth = headerLineWidth
    const rowHeight = 8

    // Category row: "Pekerjaan : Perbaikan Mesin Fotocopy"
    pdf.setFillColor(240, 240, 240)
    pdf.rect(startX, tableTop, adjustedTableWidth, rowHeight, 'F')
    pdf.setLineWidth(0.2)
    pdf.line(startX, tableTop, startX + adjustedTableWidth, tableTop)
    
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(9)
    const pekerjaanText = 'Pekerjaan : Perbaikan Mesin Fotocopy'
    pdf.text(pekerjaanText, startX + 3, tableTop + 5)
    
    pdf.line(startX, tableTop + rowHeight, startX + adjustedTableWidth, tableTop + rowHeight)

    // Table headers
    const headerY = tableTop + rowHeight
    pdf.setFillColor(200, 200, 200)
    pdf.rect(startX, headerY, adjustedTableWidth, rowHeight, 'F')
    
    const headers = ['No', 'Nama Barang/jasa', 'Volume', 'Satuan', 'Harga Satuan', 'Jumlah', 'Keterangan']
    let headerX = startX
    
    headers.forEach((header, index) => {
      const width = adjustedColWidths[index]
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(8)
      pdf.text(header, headerX + 2, headerY + 5)
      headerX += width
    })
    
    pdf.line(startX, headerY + rowHeight, startX + adjustedTableWidth, headerY + rowHeight)

    // Table items
    let currentY = headerY + rowHeight
    items.forEach((item: any, index: number) => {
      // Draw horizontal line
      pdf.line(startX, currentY, startX + adjustedTableWidth, currentY)
      
      // Format keterangan with potential multi-line content
      const keteranganText = formatKeterangan(item.keterangan || '')
      const keteranganLines = pdf.splitTextToSize(keteranganText, adjustedColWidths[6] - 4)
      const neededRows = Math.max(1, keteranganLines.length)
      const actualRowHeight = rowHeight
      
      // Calculate if we need more height for this row
      const neededHeight = neededRows * actualRowHeight
      
      // Draw row background if needed
      if (neededRows > 1) {
        pdf.setFillColor(255, 255, 255)
        pdf.rect(startX, currentY, adjustedTableWidth, neededHeight, 'F')
      }
      
      // Item data with proper formatting - using correct field names
      const itemData = [
        (index + 1).toString(),
        item.nama || item.namaBarangJasa || '',
        item.volume?.toString() || '',
        item.satuan || '',
        formatCurrency(item.hargaSatuan || item.harga) || '0',
        formatCurrency(item.jumlah || item.total) || '0'
      ]
      
      let itemX = startX
      itemData.forEach((data, dataIndex) => {
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(8)
        pdf.text(data, itemX + 2, currentY + 5)
        itemX += adjustedColWidths[dataIndex]
      })
      
      // Handle keterangan column with multi-line support
      const keteranganX = startX + adjustedColWidths.slice(0, 6).reduce((a, b) => a + b, 0)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(7) // Smaller font for keterangan
      
      keteranganLines.forEach((line: string, lineIndex: number) => {
        const lineY = currentY + 5 + (lineIndex * 3.5)
        pdf.text(line, keteranganX + 2, lineY)
      })
      
      // Draw additional horizontal lines for multi-line rows
      if (neededRows > 1) {
        for (let i = 1; i < neededRows; i++) {
          const lineY = currentY + (i * actualRowHeight)
          pdf.line(startX, lineY, startX + adjustedTableWidth, lineY)
        }
      }
      
      currentY += neededHeight
    })

    // Final horizontal line
    pdf.line(startX, currentY, startX + adjustedTableWidth, currentY)

    // Vertical lines
    let verticalX = startX
    pdf.line(startX, tableTop, startX, currentY) // Left border
    
    for (let i = 0; i < adjustedColWidths.length; i++) {
      verticalX += adjustedColWidths[i]
      pdf.line(verticalX, tableTop, verticalX, currentY)
    }

    // Total row
    const totalY = currentY
    pdf.setFillColor(220, 220, 220)
    pdf.rect(startX, totalY, adjustedColWidths.slice(0, 6).reduce((a, b) => a + b, 0), rowHeight, 'F')
    
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(9)
    pdf.text('JUMLAH (Rp.)', startX + 3, totalY + 5)
    pdf.text(formatCurrency(totalJumlah) || '0', startX + adjustedColWidths.slice(0, 5).reduce((a, b) => a + b, 0) + 3, totalY + 5)
    
    // Total row borders
    pdf.line(startX, totalY, startX + adjustedColWidths.slice(0, 6).reduce((a, b) => a + b, 0), totalY)
    pdf.line(startX, totalY + rowHeight, startX + adjustedColWidths.slice(0, 6).reduce((a, b) => a + b, 0), totalY + rowHeight)
    
    // Vertical lines for total row
    let totalVerticalX = startX
    for (let i = 0; i < 6; i++) {
      totalVerticalX += adjustedColWidths[i]
      pdf.line(totalVerticalX, totalY, totalVerticalX, totalY + rowHeight)
    }

    // Tax note
    yPos = totalY + rowHeight + 10
    pdf.setFont('helvetica', 'italic')
    pdf.setFontSize(10)
    pdf.text('*Harga sudah termasuk pajak', margin, yPos)

    // Terbilang
    yPos += 8
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    // Simple terbilang function
    const terbilang = formatTerbilang(totalJumlah)
    const terbilangText = `Terbilang : ${terbilang} rupiah`
    pdf.text(terbilangText, margin, yPos)

    // Closing statement
    yPos += 15
    const closingText = 'Demikian Berita Acara Penyerahan Barang ini dibuat, untuk digunakan sebagaimana mestinya.'
    const closingLines = pdf.splitTextToSize(closingText, contentWidth)
    closingLines.forEach((line: string) => {
      pdf.text(line, margin, yPos)
      yPos += 5
    })

    // SIGNATURES SECTION
    yPos += 20
    
    // 4 signatories in single row (4 columns)
    const signatureWidth = pageWidth / 4
    const signaturePositions = [
      { x: margin + signatureWidth * 0.5, y: yPos },
      { x: margin + signatureWidth * 1.5, y: yPos },
      { x: margin + signatureWidth * 2.5, y: yPos },
      { x: margin + signatureWidth * 3.5, y: yPos }
    ]

    const signatories = [
      {
        title: 'Yang Menerima',
        subtitle: 'Pengurus Barang Pengguna,',
        name: namaPihak2,
        nip: `NIP. ${nipPihak2}`
      },
      {
        title: 'Yang Menyerahan,',
        subtitle: namaPihak1,
        name: bastb.pihak1?.namaPimpinan || 'RAYAWATI LIGAWIRADY',
        nip: 'PIMPINAN'
      },
      {
        title: 'Pejabat Pelaksana Teknis Kegiatan,',
        subtitle: '',
        name: bastb.pejabatTeknis?.nama || bastb.order?.pejabatTeknis?.nama || 'WB. ANDRIKA BEI, ST',
        nip: `NIP. ${bastb.pejabatTeknis?.nip || bastb.order?.pejabatTeknis?.nip || '19830625 201001 1012'}`
      },
      {
        title: 'Mengetahui;',
        subtitle: 'Kepala Badan Keuangan Daerah',
        organization: 'Provinsi Kepulauan Bangka Belitung,',
        name: bastb.kepalaOpd?.nama || bastb.order?.kepalaOpd?.nama || 'M. HARIS AR.AP, M.H',
        nip: `NIP. ${bastb.kepalaOpd?.nip || bastb.order?.kepalaOpd?.nip || '19760620 199502 1 001'}`
      }
    ]

    signatories.forEach((signatory, index) => {
      const pos = signaturePositions[index]
      
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(10)
      pdf.text(signatory.title, pos.x, pos.y, { align: 'center' })
      
      if (signatory.subtitle) {
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9)
        pdf.text(signatory.subtitle, pos.x, pos.y + 5, { align: 'center' })
      }
      
      if (signatory.organization) {
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9)
        pdf.text(signatory.organization, pos.x, pos.y + 10, { align: 'center' })
      }
      
      // Space for signature
      pdf.text('', pos.x, pos.y + 30, { align: 'center' })
      
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(10)
      pdf.text(signatory.name, pos.x, pos.y + 35, { align: 'center' })
      
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8)
      pdf.text(signatory.nip, pos.x, pos.y + 40, { align: 'center' })
    })

    // Generate PDF buffer
    const pdfBuffer = pdf.output('arraybuffer')

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="bastb-${bastb.nomorBastb}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })

  } catch (error) {
    console.error('Error generating BASTB PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate BASTB PDF' },
      { status: 500 }
    )
  }
}