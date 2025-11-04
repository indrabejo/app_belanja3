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
    
    const order = await db.order.findUnique({
      where: { id },
      include: {
        pihakKetiga: true,
        programKegiatan: true,
        opd: true,
        pejabatTeknis: true,
        pengurusBarang: true,
        kepalaOpd: true
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Get PEMDA data for header
    const pemda = await db.pemda.findFirst()

    // Create PDF with A4 page size
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    // Page dimensions
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 15
    const contentWidth = pageWidth - 2 * margin

    // Helper function for formatting currency
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount).replace(/\./g, '.')
    }

    // Helper function for formatting keterangan with prefixes
    const formatKeterangan = (keterangan: string) => {
      if (!keterangan || keterangan.trim() === '') {
        return ''
      }
      
      // Check if keterangan already contains the prefixes
      const hasKegiatan = keterangan.toLowerCase().includes('kegiatan:')
      const hasNoRek = keterangan.toLowerCase().includes('no.rek:')
      
      let formattedKeterangan = keterangan.trim()
      
      // Add Kegiatan prefix if not present (tanpa "sub")
      if (!hasKegiatan) {
        formattedKeterangan = `Kegiatan: ${formattedKeterangan}`
      }
      
      // Add No.Rek prefix if not present
      if (!hasNoRek) {
        formattedKeterangan = `${formattedKeterangan}\nNo.Rek: 5.02.01.1.09.0006.5.1.02.03.02.0117`
      }
      
      return formattedKeterangan
    }

    // Helper function for number to words (Indonesian)
    const numberToWords = (num: number): string => {
      if (num === 0) return 'nol'
      
      const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
      const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
      const tens = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
      const thousands = ['', 'ribu', 'juta', 'miliar', 'triliun']
      
      let words = ''
      let i = 0
      let remainingNum = num
      
      while (remainingNum > 0) {
        const chunk = remainingNum % 1000
        if (chunk > 0) {
          let chunkWords = ''
          let currentChunk = chunk
          
          if (currentChunk >= 100) {
            chunkWords += units[Math.floor(currentChunk / 100)] + ' ratus '
            currentChunk = currentChunk % 100
          }
          
          if (currentChunk >= 20) {
            chunkWords += tens[Math.floor(currentChunk / 10)] + ' '
            currentChunk = currentChunk % 10
          }
          
          if (currentChunk >= 10) {
            chunkWords += teens[currentChunk - 10] + ' '
          } else if (currentChunk > 0) {
            chunkWords += units[currentChunk] + ' '
          }
          
          if (i > 0 && chunk === 1 && i === 1) {
            chunkWords = 'se' + thousands[i] + ' '
          } else if (i > 0) {
            chunkWords += thousands[i] + ' '
          }
          
          words = chunkWords + words
        }
        remainingNum = Math.floor(remainingNum / 1000)
        i++
      }
      
      return words.trim()
    }

    // Set font
    pdf.setFont('helvetica')

    // Header dimensions - Adjusted for centered text
    const headerHeight = 40 // Increased from 35 to accommodate centered layout
    const logoWidth = 25
    const logoHeight = 25
    const logoX = margin
    const logoY = margin

    // Logo di kiri header
    try {
      const logoPath = path.join(process.cwd(), 'public', 'logo-babel.png')
      const logoExists = fs.existsSync(logoPath)
      
      if (logoExists) {
        const logoData = fs.readFileSync(logoPath)
        const base64Logo = logoData.toString('base64')
        pdf.addImage(`data:image/png;base64,${base64Logo}`, 'PNG', logoX, logoY, logoWidth, logoHeight)
      }
    } catch (error) {
      console.error('Error loading logo:', error)
    }

    // Header Text - Centered with 12mm right shift and 2mm up
    const headerCenterX = (pageWidth / 2) + 12 // Shifted 12mm to the right
    let currentY = logoY + 3 // Shifted 2mm up (was +5, now +3)
    
    // Baris 1: Nama PEMDA - Centered with larger font
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    const text1 = pemda?.nama || 'PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG'
    pdf.text(text1, headerCenterX, currentY, { align: 'center' })
    
    // Baris 2: Nama OPD - Same font size as first line with tighter spacing
    currentY += 5 // Reduced from 7
    pdf.setFontSize(14) // Same as first line (was 12)
    const text2 = order.opd?.nama?.toUpperCase() || 'BADAN KEUANGAN DAERAH'
    pdf.text(text2, headerCenterX, currentY, { align: 'center' })
    
    // Baris 3: Alamat - Centered with increased font and adjusted spacing
    currentY += 5 // Increased from 4
    pdf.setFontSize(11) // Increased from 10 to 11
    pdf.setFont('helvetica', 'normal')
    const text3 = order.opd?.alamat || 'Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung'
    pdf.text(text3, headerCenterX, currentY, { align: 'center' })
    
    // Baris 4: Kontak - Centered with increased font and adjusted spacing
    currentY += 4 // Increased from 3
    pdf.setFontSize(11) // Increased from 10 to 11
    const text4 = `Telp. ${order.opd?.telepon || '(0717) 439426, 439429'} Fax. (0717) 439427`
    pdf.text(text4, headerCenterX, currentY, { align: 'center' })
    
    // Baris 5: Kota - Centered with bold font, increased size, and adjusted spacing
    currentY += 6 // Increased from 4 to move down 2mm more
    pdf.setFontSize(12) // Increased from 11 to 12
    pdf.setFont('helvetica', 'bold')
    const text5 = pemda?.provinsi || 'PANGKALPINANG 33418'
    pdf.text(text5, headerCenterX, currentY, { align: 'center' })

    // Garis pemisah dengan garis atas ditebalkan dan dinaikkan 10mm
    const lineY = logoY + headerHeight - 12 // Moved up 10mm (was -2, now -12)
    pdf.setDrawColor(0, 0, 0)
    
    // Garis atas tebal
    pdf.setLineWidth(0.8)
    pdf.line(margin, lineY, pageWidth - margin, lineY)
    
    // Garis bawah normal
    pdf.setLineWidth(0.2)
    pdf.line(margin, lineY + 2, pageWidth - margin, lineY + 2)

    // Judul Dokumen dengan garis bawah
    currentY = lineY + 8 // Moved up 2mm (was +10, now +8)
    pdf.setFontSize(16)
    pdf.setFont('helvetica', 'bold')
    pdf.text('O R D E R', pageWidth / 2, currentY, { align: 'center' })
    
    // Garis bawah ORDER
    pdf.setLineWidth(0.2)
    const orderTitleWidth = pdf.getTextWidth('O R D E R')
    pdf.line((pageWidth - orderTitleWidth) / 2, currentY + 2, (pageWidth + orderTitleWidth) / 2, currentY + 2)
    
    // Tambahkan garis di bawah NOMOR
    currentY += 12
    pdf.setLineWidth(0.5)
    pdf.line(margin, currentY + 25, pageWidth - margin, currentY + 25) // Moved down 3mm (was +22, now +25)
    pdf.setLineWidth(0.2)

    // Informasi Order - dipindahkan ke antara garis double dan garis bawah, geser 12mm ke bawah
    const infoStartY = lineY + 17 // Geser 12mm ke bawah (was +5, now +17)
    
    // Key-Value pairs
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Dari', margin, infoStartY)
    pdf.setFont('helvetica', 'normal')
    pdf.text(': Pejabat Pelaksana Teknis Kegiatan', margin + 25, infoStartY)
    
    pdf.setFont('helvetica', 'bold')
    pdf.text('Kepada', margin, infoStartY + 6)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: ${order.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'}`, margin + 25, infoStartY + 6)
    
    pdf.setFont('helvetica', 'bold')
    pdf.text('Alamat', margin, infoStartY + 12)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: ${order.pihakKetiga?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'}`, margin + 25, infoStartY + 12)
    
    pdf.setFont('helvetica', 'bold')
    pdf.text('Tanggal', margin, infoStartY + 18)
    pdf.setFont('helvetica', 'normal')
    const formattedDate = new Date(order.tanggal).toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
    pdf.text(`: ${formattedDate}`, margin + 25, infoStartY + 18)
    
    pdf.setFont('helvetica', 'bold')
    pdf.text('Nomor', margin, infoStartY + 24)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`: ${order.nomorOrder}`, margin + 25, infoStartY + 24)

    // Paragraf dengan baris pertama dimajukan dan rata kiri-kanan (justified)
    currentY = infoStartY + 35 // Setelah blok informasi order
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    
    // Generate dynamic body text based on order data
    const pekerjaanItems = order.items ? JSON.parse(order.items) : []
    // Ambil nama dari field "Pekerjaan" dari item pertama, jika tidak ada gunakan default
    const namaPekerjaan = pekerjaanItems.length > 0 && pekerjaanItems[0].pekerjaan 
      ? pekerjaanItems[0].pekerjaan 
      : 'Belanja Cetak Buku Pertanggungjawan APBD 2027'
    const namaKegiatan = order.programKegiatan?.namaKegiatan || 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga'
    const namaOpd = order.opd?.nama || 'BAKUDA'
    const tahunAnggaran = new Date(order.tanggal).getFullYear() || 2025
    
    const bodyText = `Sehubungan dengan kebutuhan barang/jasa untuk Kegiatan ${namaKegiatan} berupa '${namaPekerjaan}' pada Kantor ${namaOpd} Provinsi Kepulauan Bangka Belitung Tahun Anggaran ${tahunAnggaran}, diharapkan kepada Saudara untuk dapat memenuhi barang/jasa sebagai berikut :`
    
    // Fungsi untuk membuat justified text
    const createJustifiedParagraph = (text: string, maxWidth: number, firstLineIndent: number) => {
      const words = text.split(' ')
      const lines = []
      let currentLine = []
      let currentWidth = 0
      let isFirstLine = true
      
      for (let i = 0; i < words.length; i++) {
        const word = words[i]
        const wordWidth = pdf.getTextWidth(word + ' ')
        const currentMaxWidth = isFirstLine ? maxWidth - firstLineIndent : maxWidth
        
        if (currentWidth + wordWidth <= currentMaxWidth) {
          currentLine.push(word)
          currentWidth += wordWidth
        } else {
          if (currentLine.length > 0) {
            lines.push({
              words: currentLine,
              isFirstLine: isFirstLine,
              indent: isFirstLine ? firstLineIndent : 0
            })
            currentLine = [word]
            currentWidth = wordWidth
            isFirstLine = false
          } else {
            // Kata terlalu panjang, masukkan ke baris baru
            lines.push({
              words: [word],
              isFirstLine: isFirstLine,
              indent: isFirstLine ? firstLineIndent : 0
            })
            currentLine = []
            currentWidth = 0
            isFirstLine = false
          }
        }
      }
      
      if (currentLine.length > 0) {
        lines.push({
          words: currentLine,
          isFirstLine: isFirstLine,
          indent: isFirstLine ? firstLineIndent : 0
        })
      }
      
      return lines
    }
    
    // Buat justified lines
    const firstLineIndent = 10
    const justifiedLines = createJustifiedParagraph(bodyText, contentWidth, firstLineIndent)
    
    // Render justified text
    justifiedLines.forEach((lineObj, idx) => {
      const { words, isFirstLine, indent } = lineObj
      const xPos = margin + indent
      const yPos = currentY
      
      if (words.length === 1 || idx === justifiedLines.length - 1) {
        // Baris terakhir atau baris dengan satu kata - rata kiri
        pdf.text(words.join(' '), xPos, yPos)
      } else {
        // Justified text - hitung spacing
        const totalWordsWidth = words.reduce((sum, word) => sum + pdf.getTextWidth(word), 0)
        const totalSpaces = words.length - 1
        const availableWidth = contentWidth - indent
        const spaceWidth = (availableWidth - totalWordsWidth) / totalSpaces
        
        let currentX = xPos
        words.forEach((word, wordIdx) => {
          pdf.text(word, currentX, yPos)
          currentX += pdf.getTextWidth(word)
          if (wordIdx < words.length - 1) {
            currentX += spaceWidth
          }
        })
      }
      
      currentY += 5
    })

    // Tabel dengan 7 kolom - lebar sama persis dengan garis double
    currentY += 5 // Mendekati paragraf
    const tableStartY = currentY
    const garisDoubleWidth = pageWidth - 2 * margin // Lebar garis double (dari margin ke pageWidth-margin)
    
    // Definisikan lebar kolom yang proporsional agar total tidak melebihi garis double
    const colWidths = [8, 45, 15, 15, 25, 22, 45] // 7 kolom - total 175mm, KETERANGAN diperlebar menjadi 45mm
    const tableWidth = colWidths.reduce((a, b) => a + b, 0)
    
    // Hitung sisa lebar yang bisa didistribusikan
    const sisaLebar = garisDoubleWidth - tableWidth
    if (sisaLebar > 0) {
      // Distribusikan sisa lebar - berikan lebih banyak ke KETERANGAN
      colWidths[1] += Math.floor(sisaLebar * 0.3) // NAMA BARANG/JASA dapat 30%
      colWidths[6] += Math.floor(sisaLebar * 0.7) // KETERANGAN dapat 70%
    } else if (sisaLebar < 0) {
      // Jika melebihi, kurangi dari kolom yang paling fleksibel
      const kekurangan = Math.abs(sisaLebar)
      colWidths[1] -= Math.floor(kekurangan * 0.3)
      colWidths[6] -= Math.ceil(kekurangan * 0.7)
      // Pastikan minimum lebar
      colWidths[1] = Math.max(colWidths[1], 30)
      colWidths[6] = Math.max(colWidths[6], 35) // Minimum untuk KETERANGAN
    }
    
    // Hitung ulang finalTableWidth untuk memastikan sama dengan garis double
    const finalTableWidth = colWidths.reduce((a, b) => a + b, 0)
    const tableX = margin // Tabel dimulai dari margin kiri (sama dengan garis double)
    
    // Validasi: pastikan tabel tidak melebihi garis double
    if (finalTableWidth > garisDoubleWidth) {
      // Jika masih melebihi, kurangi kolom NAMA BARANG/JASA
      const kelebihan = finalTableWidth - garisDoubleWidth
      colWidths[1] -= kelebihan
      colWidths[1] = Math.max(colWidths[1], 30) // Minimum 30mm untuk kolom nama barang
    }
    
    // Hitung finalTableWidth yang sudah divalidasi
    const validatedTableWidth = colWidths.reduce((a, b) => a + b, 0)

    // Header tabel dengan background dan garis tebal
    pdf.setFillColor(217, 217, 217) // #D9D9D9
    pdf.rect(tableX, currentY, validatedTableWidth, 8, 'F')
    
    // Garis tebal untuk header
    pdf.setLineWidth(0.5)
    pdf.rect(tableX, currentY, validatedTableWidth, 8)
    
    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'bold')
    pdf.text('No', tableX + colWidths[0]/2, currentY + 5, { align: 'center' })
    pdf.text('NAMA BARANG/JASA', tableX + colWidths[0] + colWidths[1]/2, currentY + 5, { align: 'center' })
    pdf.text('VOLUME', tableX + colWidths[0] + colWidths[1] + colWidths[2]/2, currentY + 5, { align: 'center' })
    pdf.text('SATUAN', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3]/2, currentY + 5, { align: 'center' })
    pdf.text('HARGA SATUAN', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4]/2, currentY + 5, { align: 'center' })
    pdf.text('JUMLAH', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]/2, currentY + 5, { align: 'center' })
    pdf.text('KETERANGAN', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5] + colWidths[6]/2, currentY + 5, { align: 'center' })

    currentY += 8

    // Data items
    let items = []
    try {
      items = order.items ? JSON.parse(order.items) : []
    } catch (error) {
      items = []
    }

    // Define pekerjaanWidth for table calculations
    const pekerjaanWidth = colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]

    // Tambahkan baris Pekerjaan di atas semua items (jika ada)
    let hasPekerjaan = false
    let pekerjaanStartY = 0
    let pekerjaanEndY = 0
    
    // Simpan posisi awal merged area (sebelum pekerjaan digambar)
    const mergedAreaStartY = currentY
    
    if (items.length > 0) {
      // Ambil data pekerjaan dari item pertama (asumsi semua item memiliki pekerjaan yang sama)
      const pekerjaanData = items[0].pekerjaan || ''
      
      if (pekerjaanData.trim() !== '') {
        hasPekerjaan = true
        // Simpan posisi awal baris pekerjaan
        pekerjaanStartY = currentY
        
        // Garis untuk baris pekerjaan
        pdf.setLineWidth(0.2)
        pdf.line(tableX, currentY, tableX + pekerjaanWidth, currentY)
        
        // Label "Pekerjaan:" di kolom No - DIHAPUS
        // pdf.setFont('helvetica', 'bold')
        // pdf.setFontSize(9)
        // pdf.text('Pekerjaan:', tableX + 10, currentY + 5) // Geser 1mm ke kanan (dari 9 menjadi 10)
        
        // Isi pekerjaan di kolom Nama Barang/Jasa hingga kolom JUMLAH
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(8) // Diperkecil dari 9 menjadi 8
        // Hitung lebar yang tersedia untuk teks pekerjaan (dari setelah kolom No sampai sebelum kolom Keterangan)
        const availableWidth = colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5] - 5 // Kurangi margin (dari 8 menjadi 5 karena text digeser ke kiri)
        const splitPekerjaan = pdf.splitTextToSize(pekerjaanData, availableWidth)
        
        // Hitung tinggi baris pekerjaan terlebih dahulu
        const pekerjaanHeight = Math.max(4.5, 3 + (splitPekerjaan.length * 3)) // 3mm awal + 3mm per baris, minimum 4.5mm (diperkecil)
        
        // Render setiap baris dengan line spacing yang lebih kecil dan center vertikal
        const pekerjaanTextHeight = splitPekerjaan.length * 3 // 3mm per baris
        const pekerjaanCenterY = currentY + (pekerjaanHeight / 2)
        const firstLineY = pekerjaanCenterY - (pekerjaanTextHeight / 2) + (3 / 2) // 3 adalah lineHeight
        
        splitPekerjaan.forEach((line: string, idx: number) => {
          const textX = tableX + colWidths[0] + 2 // Digeser 3mm ke kiri (dari 5 menjadi 2)
          const textY = firstLineY + (idx * 3) // Line spacing 3mm dengan centering vertikal
          pdf.text(line, textX, textY)
        })
        
        // Kosongkan kolom lainnya dengan center vertikal
        const emptyTextY = currentY + (pekerjaanHeight / 2)
        pdf.text('', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3]/2, emptyTextY, { align: 'center' })
        pdf.text('', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4]/2, emptyTextY, { align: 'right' })
        pdf.text('', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]/2, emptyTextY, { align: 'right' })
        // Kosongkan kolom KETERANGAN (akan diisi dengan merged content nanti)
        pdf.text('', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5] + colWidths[6]/2, emptyTextY, { align: 'center' })
        
        // Gambar garis horizontal di bawah baris pekerjaan
        pdf.setLineWidth(0.2)
        // Gambar garis horizontal hanya sampai sebelum kolom KETERANGAN
        const keteranganStartX = tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]
        pdf.line(tableX, currentY + pekerjaanHeight, keteranganStartX, currentY + pekerjaanHeight)
        
        // Tidak ada garis vertikal di baris pekerjaan (hanya garis antara JUMLAH dan KETERANGAN yang akan digambar nanti)
        
        currentY += pekerjaanHeight
        
        // Simpan posisi akhir baris pekerjaan untuk garis vertikal
        pekerjaanEndY = pekerjaanStartY + pekerjaanHeight
      }
    }

    // Jika tidak ada pekerjaan, set pekerjaanEndY ke mergedAreaStartY
    if (!hasPekerjaan) {
      pekerjaanEndY = mergedAreaStartY
    }

    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    
    // Siapkan data keterangan dari program kegiatan (satu kali untuk semua baris)
    let keteranganText = ''
    if (order.programKegiatan) {
      const namaKegiatan = order.programKegiatan.namaKegiatan || ''
      const kodeRekening = order.programKegiatan.kodeRekening || ''
      if (namaKegiatan && kodeRekening) {
        keteranganText = `${namaKegiatan}\n${kodeRekening}`
      } else if (namaKegiatan) {
        keteranganText = namaKegiatan
      } else if (kodeRekening) {
        keteranganText = kodeRekening
      }
    }
    
    // Apply formatting to add prefixes
    keteranganText = formatKeterangan(keteranganText)
    
    // Split keterangan text untuk menangani multi-line
    const keteranganLines = pdf.splitTextToSize(keteranganText, colWidths[6] - 8)
    
    // Hitung tinggi yang dibutuhkan untuk keterangan
    const lineHeight = 2.5 // 2.5mm per line (diperkecil lebih rapat)
    const keteranganTextHeight = keteranganLines.length * lineHeight
    
    // Hitung tinggi baris minimum dan dinamis
    const minRowHeight = 5 // Minimum tinggi per baris (diperkecil dari 6)
    const totalRows = items.length
    const totalMinHeight = totalRows * minRowHeight
    
    // Hitung tinggi yang dibutuhkan untuk keterangan area
    const neededKeteranganHeight = Math.max(keteranganTextHeight + 2, totalMinHeight) // +2 untuk padding (diperkecil dari +4)
    
    // Hitung tinggi dinamis per baris berdasarkan konten keterangan
    let dynamicRowHeight = neededKeteranganHeight / totalRows
    
    // Optimasi row height: Jika ada pekerjaan dan keterangan tidak panjang, samakan dengan pekerjaan
    if (hasPekerjaan && items.length > 0) {
      // Hitung tinggi pekerjaan aktual
      const pekerjaanText = items[0].pekerjaan || ''
      const splitPekerjaan = pdf.splitTextToSize(pekerjaanText, colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5] - 5)
      const actualPekerjaanHeight = Math.max(4.5, 3 + (splitPekerjaan.length * 3))
      
      // Jika keterangan tidak panjang (dynamicRowHeight mendekati minimum) dan pekerjaan tidak terlalu tinggi
      if (dynamicRowHeight <= minRowHeight + 1.5 && actualPekerjaanHeight <= minRowHeight + 2) {
        // Gunakan tinggi yang lebih compact: maksimum dari minimum dan tinggi pekerjaan
        dynamicRowHeight = Math.max(minRowHeight, Math.min(actualPekerjaanHeight, minRowHeight + 1))
        
        // Hitung ulang total tinggi dengan dynamicRowHeight yang dioptimasi
        const optimizedTotalHeight = totalRows * dynamicRowHeight
        // Pastikan cukup untuk keterangan text
        if (optimizedTotalHeight >= keteranganTextHeight + 2) {
          dynamicRowHeight = Math.max(dynamicRowHeight, minRowHeight)
        } else {
          // Jika tidak cukup, kembali ke perhitungan dinamis
          dynamicRowHeight = neededKeteranganHeight / totalRows
        }
      }
    }
    
    // Total tinggi area merged = tinggi dinamis yang dibutuhkan
    const totalMergedHeight = Math.max(totalRows * dynamicRowHeight, neededKeteranganHeight)
    
    // Render setiap baris data dengan tinggi dinamis
    items.forEach((item: any, index: number) => {
      let rowY = currentY
      
      // Garis tipis untuk baris data (kecuali di area kolom KETERANGAN)
      pdf.setLineWidth(0.2)
      // Gambar garis horizontal hanya sampai sebelum kolom KETERANGAN
      const keteranganStartX = tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]
      pdf.line(tableX, rowY, keteranganStartX, rowY)
      
      // Reset text color to black for content
      pdf.setTextColor(0, 0, 0) // Black text
      
      // Set font size untuk item barang (diperkecil)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(7) // Diperkecil dari default (biasanya 9-10) menjadi 7
      
      // No
      pdf.text(`${index + 1}.`, tableX + colWidths[0]/2, rowY + (dynamicRowHeight / 2) + 0.5, { align: 'center' }) // Center vertikal dengan sedikit offset
      
      // Nama Barang/Jasa
      pdf.text(item.namaBarangJasa || '', tableX + colWidths[0] + 2, rowY + (dynamicRowHeight / 2) + 0.5) // Center vertikal dengan sedikit offset
      
      // Volume
      pdf.text(`${item.volume || 1}`, tableX + colWidths[0] + colWidths[1] + colWidths[2]/2, rowY + (dynamicRowHeight / 2) + 0.5, { align: 'center' }) // Center vertikal dengan sedikit offset
      
      // Satuan
      pdf.text(item.satuan || 'buah', tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3]/2, rowY + (dynamicRowHeight / 2) + 0.5, { align: 'center' }) // Center vertikal dengan sedikit offset
      
      // Harga Satuan
      pdf.text(formatCurrency(item.hargaSatuan || 0), tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4]/2 + 10, rowY + (dynamicRowHeight / 2) + 0.5, { align: 'right' }) // Center vertikal dengan sedikit offset
      
      // Jumlah
      pdf.text(formatCurrency(item.jumlah || 0), tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]/2 + 10, rowY + (dynamicRowHeight / 2) + 0.5, { align: 'right' }) // Center vertikal dengan sedikit offset
      
      // TIDAK render keterangan di sini karena akan digabung
      
      currentY += dynamicRowHeight
    })
    
    // Render KETERANGAN yang digabung (mulai dari pekerjaan sampai akhir tabel)
    const mergedAreaEndY = currentY
    // Untuk keterangan, merged area harus termasuk pekerjaan
    const keteranganAreaStartY = hasPekerjaan ? pekerjaanStartY : mergedAreaStartY
    const keteranganAreaHeight = hasPekerjaan ? (mergedAreaEndY - pekerjaanStartY) : totalMergedHeight
    const keteranganAreaCenterY = keteranganAreaStartY + (keteranganAreaHeight / 2)
    
    // Render keterangan text dengan centering vertikal dan horizontal sempurna
    const keteranganX = tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5] + colWidths[6]/2
    
    // Set font size untuk keterangan (diperkecil)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7) // Diperkecil dari default (biasanya 9-10) menjadi 7
    
    // Hitung posisi untuk centering vertikal yang presisi
    const totalTextHeight = keteranganLines.length * lineHeight
    const textCenter = keteranganAreaCenterY // Gunakan keteranganAreaCenterY yang baru
    
    // Posisi awal text (baseline dari baris pertama)
    const firstLineY = textCenter - (totalTextHeight / 2) + (lineHeight / 2) - 0.3 // Kurangi offset untuk lebih compact
    
    keteranganLines.forEach((line: string, lineIndex: number) => {
      const currentLineY = firstLineY + (lineIndex * lineHeight)
      pdf.text(line, keteranganX, currentLineY, { align: 'center' })
    })

    // Footer row - JUMLAH
    pdf.setLineWidth(0.2)
    // Gambar garis horizontal footer hanya sampai sebelum kolom KETERANGAN
    const keteranganStartX = tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]
    pdf.line(tableX, currentY, keteranganStartX, currentY)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(7) // Diperkecil menjadi 7 untuk konsistensi
    // Text JUMLAH di kolom harga satuan
    const hargaSatuanX = tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3]
    pdf.text('JUMLAH (Rp.)', hargaSatuanX + colWidths[4]/2, currentY + 3, { align: 'center' }) // Diperkecil dari 3.5 menjadi 3
    
    // Hitung total dari akumulasi nilai item order
    let totalItems = 0
    if (items && Array.isArray(items)) {
      totalItems = items.reduce((total: number, item: any) => {
        const jumlah = item.jumlah || item.total || 0
        return total + Number(jumlah)
      }, 0)
    }
    
    // Angka di kolom jumlah - gunakan total dari akumulasi item
    pdf.text(formatCurrency(totalItems), tableX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4] + colWidths[5]/2 + 10, currentY + 3, { align: 'right' }) // Diperkecil dari 3.5 menjadi 3
    
    currentY += 5 // Diperkecil dari 6 menjadi 5
    pdf.setLineWidth(0.2)
    // Garis paling bawah tabel - tetap melewati kolom KETERANGAN
    pdf.line(tableX, currentY, tableX + validatedTableWidth, currentY)
    
    // Garis vertikal untuk tabel - garis tipis untuk konten
    pdf.setLineWidth(0.2)
    // Garis kiri
    pdf.line(tableX, tableStartY, tableX, currentY)
    // Garis kanan keseluruhan tabel
    pdf.line(tableX + validatedTableWidth, tableStartY, tableX + validatedTableWidth, currentY)
    
    // Garis vertikal antar kolom - KETERANGAN digabung untuk SEMUA baris data
    let verticalX = tableX
    for (let i = 0; i < 7; i++) {
      verticalX += colWidths[i]
      
      if (hasPekerjaan) {
        // Jika ada pekerjaan, gunakan logika yang lebih kompleks
        if (i === 0) {
          // Kolom No - gambar garis penuh termasuk di area pekerjaan
          pdf.line(verticalX, tableStartY, verticalX, currentY)
        } else if (i <= 4) {
          // Kolom 2-5 (Nama Barang/Jasa hingga Harga) - gambar garis dengan gap untuk pekerjaan
          // Garis atas (header sampai sebelum pekerjaan)
          pdf.line(verticalX, tableStartY, verticalX, mergedAreaStartY)
          // Garis bawah (setelah pekerjaan sampai akhir)
          pdf.line(verticalX, pekerjaanEndY, verticalX, currentY)
        } else if (i === 5) {
          // Kolom 6 (JUMLAH) - gambar garis penuh termasuk di baris pekerjaan
          pdf.line(verticalX, tableStartY, verticalX, currentY)
        } else {
          // Kolom 7 (KETERANGAN) - digabung untuk SEMUA baris data
          // Garis hanya untuk header, tidak untuk area data yang digabung
          pdf.line(verticalX, tableStartY, verticalX, mergedAreaStartY)
          pdf.line(verticalX, currentY, verticalX, currentY) // Garis bawah footer saja
        }
      } else {
        // Jika tidak ada pekerjaan, logika lebih sederhana
        if (i === 5) {
          // Kolom sebelum KETERANGAN - jangan gambar garis di area data (untuk merged cell)
          pdf.line(verticalX, tableStartY, verticalX, mergedAreaStartY)
          pdf.line(verticalX, currentY, verticalX, currentY) // Garis bawah saja
        } else if (i === 6) {
          // Kolom 7 (KETERANGAN) - digabung untuk SEMUA baris data
          // Garis hanya untuk header dan footer, tidak untuk area data
          pdf.line(verticalX, tableStartY, verticalX, mergedAreaStartY)
          pdf.line(verticalX, currentY, verticalX, currentY) // Garis bawah saja
        } else {
          // Kolom lain - gambar garis penuh
          pdf.line(verticalX, tableStartY, verticalX, currentY)
        }
      }
    }

    // Footnote - didekatkan dengan tabel, font kecil dan miring
    currentY += 2.5 // Geser ke atas 2.5mm (dari 5 menjadi 2.5)
    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'italic')
    pdf.text('*Harga sudah termasuk pajak', margin, currentY)

    // Terbilang
    currentY += 6.5 // Geser ke atas 3.5mm (dari 10 menjadi 6.5)
    pdf.setFontSize(10) // Dikurangi 1 point dari 11 menjadi 10
    pdf.setFont('helvetica', 'bold') // Di-bold
    
    // Gunakan total yang sama dengan yang dihitung untuk JUMLAH
    const totalForTerbilang = totalItems || 0
    const terbilang = numberToWords(totalForTerbilang)
    const terbilangText = `Terbilang : ${terbilang.charAt(0).toUpperCase() + terbilang.slice(1)} rupiah`
    
    // Render terbilang rata kiri
    pdf.text(terbilangText, margin, currentY)
    
    // Adjust currentY based on single line (no wrapping needed for left alignment)
    currentY += 5

    // Penutup - dipindahkan ke atas 8mm dan dinamis mengikuti tinggi tabel
    const signatureStartY = pageHeight - 80 // Posisi awal tanda tangan
    const tableEndY = currentY // Simpan posisi akhir tabel
    
    // Geser seluruh bagian penutup dan tanda tangan ke atas 8mm dari posisi semula
    currentY = tableEndY + 8 // Tambah 8mm dari akhir tabel (dinaikkan 8mm)
    
    // Set font normal (tidak bold)
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    
    // Text penutup dengan indentasi paragraf dan wrapping
    const penutupText = 'Demikian kiranya order ini dapat dipenuhi, atas perhatian dan kerjasamanya diucapkan terima kasih.'
    const penutupIndent = 10 // Indentasi untuk baris pertama
    
    // Fungsi untuk membuat justified text (rata kiri-kanan)
    const createJustifiedPenutup = (text: string, maxWidth: number, firstLineIndent: number) => {
      const words = text.split(' ')
      const lines = []
      let currentLine = []
      let currentWidth = 0
      let isFirstLine = true
      
      for (let i = 0; i < words.length; i++) {
        const word = words[i]
        const wordWidth = pdf.getTextWidth(word + ' ')
        const currentMaxWidth = isFirstLine ? maxWidth - firstLineIndent : maxWidth
        
        if (currentWidth + wordWidth <= currentMaxWidth) {
          currentLine.push(word)
          currentWidth += wordWidth
        } else {
          if (currentLine.length > 0) {
            lines.push({
              words: currentLine,
              isFirstLine: isFirstLine,
              indent: isFirstLine ? firstLineIndent : 0
            })
            currentLine = [word]
            currentWidth = wordWidth
            isFirstLine = false
          } else {
            // Kata terlalu panjang, masukkan ke baris baru
            lines.push({
              words: [word],
              isFirstLine: isFirstLine,
              indent: isFirstLine ? firstLineIndent : 0
            })
            currentLine = []
            currentWidth = 0
            isFirstLine = false
          }
        }
      }
      
      if (currentLine.length > 0) {
        lines.push({
          words: currentLine,
          isFirstLine: isFirstLine,
          indent: isFirstLine ? firstLineIndent : 0
        })
      }
      
      return lines
    }
    
    // Buat justified lines untuk penutup
    const justifiedPenutupLines = createJustifiedPenutup(penutupText, contentWidth, penutupIndent)
    
    // Render justified text untuk penutup
    justifiedPenutupLines.forEach((lineObj, idx) => {
      const { words, isFirstLine, indent } = lineObj
      const xPos = margin + indent
      const yPos = currentY
      
      if (words.length === 1 || idx === justifiedPenutupLines.length - 1) {
        // Baris terakhir atau baris dengan satu kata - rata kiri
        pdf.text(words.join(' '), xPos, yPos)
      } else {
        // Justified text - hitung spacing
        const totalWordsWidth = words.reduce((sum, word) => sum + pdf.getTextWidth(word), 0)
        const totalSpaces = words.length - 1
        const availableWidth = contentWidth - indent
        const spaceWidth = (availableWidth - totalWordsWidth) / totalSpaces
        
        let currentX = xPos
        words.forEach((word, wordIdx) => {
          pdf.text(word, currentX, yPos)
          currentX += pdf.getTextWidth(word)
          if (wordIdx < words.length - 1) {
            currentX += spaceWidth
          }
        })
      }
      
      currentY += 5
    })

    // Tanda tangan - mode rata tengah dengan posisi dinamis
    // Hitung posisi tanda tangan berdasarkan sisa ruang yang tersedia
    const minSignatureSpace = 70 // Minimum ruang yang dibutuhkan untuk tanda tangan (mm)
    const actualSignatureStartY = Math.max(currentY + 15, signatureStartY - 20) // Minimal 15mm setelah penutup, atau posisi semula -20mm
    currentY = actualSignatureStartY
    
    // Left column - Menerima/Menyetujui (rata tengah)
    const leftSectionX = pageWidth / 4 // Posisi 1/4 dari lebar halaman
    pdf.setFont('helvetica', 'normal')
    pdf.text('Menerima/Menyetujui;', leftSectionX, currentY, { align: 'center' })
    
    pdf.text(order.pihakKetiga?.namaPerusahaan || 'PT.BEJO PRATAMA', leftSectionX, currentY + 5, { align: 'center' })
    
    // Signature space
    // pdf.line(leftSectionX - 30, currentY + 25, leftSectionX + 30, currentY + 25) // Garis tanda tangan dihapus
    
    pdf.setFont('helvetica', 'bold')
    pdf.text(order.pihakKetiga?.namaPimpinan || 'BUDI SANTOSO', leftSectionX, currentY + 22, { align: 'center' }) // Geser ke posisi jabatan
    
    // Tambahkan garis bawah untuk nama pimpinan
    const pimpinanNameWidth = pdf.getTextWidth(order.pihakKetiga?.namaPimpinan || 'BUDI SANTOSO')
    pdf.line(leftSectionX - pimpinanNameWidth/2, currentY + 23, leftSectionX + pimpinanNameWidth/2, currentY + 23) // Garis bawah
    
    pdf.setFont('helvetica', 'normal')
    pdf.text('PIMPINAN', leftSectionX, currentY + 27, { align: 'center' }) // Geser ke posisi nama
    
    // Right column - Pejabat Teknis (rata tengah)
    const rightSectionX = pageWidth * 3 / 4 // Posisi 3/4 dari lebar halaman
    
    // Tambahkan tempat dan tanggal 15mm di atas
    pdf.setFont('helvetica', 'normal')
    
    // Format tanggal untuk header tanda tangan
    const orderDate = new Date(order.tanggal)
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                       'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    const formattedSignatureDate = `Pangkalpinang, ${orderDate.getDate()} ${monthNames[orderDate.getMonth()]} ${orderDate.getFullYear()}`
    pdf.text(formattedSignatureDate, pageWidth - margin, currentY - 15, { align: 'right' }) // Rata kanan di margin kanan
    
    pdf.text('Pejabat Pelaksana Teknis Kegiatan,', rightSectionX, currentY, { align: 'center' })
    
    // Signature space
    // pdf.line(rightSectionX - 30, currentY + 25, rightSectionX + 30, currentY + 25) // Garis tanda tangan dihapus
    
    pdf.setFont('helvetica', 'bold')
    pdf.text(order.pejabatTeknis?.nama || 'WB. ANDRIKA BEI, ST', rightSectionX, currentY + 20, { align: 'center' }) // Geser 10mm ke atas (dari 30 menjadi 20)
    
    // Tambahkan garis bawah untuk nama pejabat
    const nameWidth = pdf.getTextWidth(order.pejabatTeknis?.nama || 'WB. ANDRIKA BEI, ST')
    pdf.line(rightSectionX - nameWidth/2, currentY + 21, rightSectionX + nameWidth/2, currentY + 21) // Garis bawah
    pdf.setFont('helvetica', 'normal')
    pdf.text('NIP. 19830625 201001 1 012', rightSectionX, currentY + 25.2, { align: 'center' }) // Geser 0.7mm ke bawah (dari 24.5 menjadi 25.2)

    // Mengetahui section - centered dengan posisi dinamis
    currentY += 37 // Geser 18mm ke atas (dari 55 menjadi 37)
    
    // Pastikan tidak melewati margin bawah
    const bottomMargin = 15 // Margin bawah 15mm
    const maxYPosition = pageHeight - bottomMargin - 20 // Kurangi 20mm untuk ruang nama dan NIP
    
    if (currentY > maxYPosition) {
      // Jika posisi terlalu ke bawah, geser ke atas
      const adjustment = currentY - maxYPosition
      currentY = maxYPosition
    }
    
    pdf.setFont('helvetica', 'normal')
    pdf.text('Mengetahui;', pageWidth / 2, currentY, { align: 'center' })
    
    currentY += 4.5 // Geser 1.5mm ke bawah (dari 3 menjadi 4.5)
    pdf.text('Kepala Badan Keuangan Daerah', pageWidth / 2, currentY, { align: 'center' })
    pdf.text('Provinsi Kepulauan Bangka Belitung', pageWidth / 2, currentY + 5, { align: 'center' })
    
    // Tambahkan nama Kepala Bakuda
    currentY += 10
    pdf.setFont('helvetica', 'bold')
    pdf.text(order.kepalaOpd?.nama || 'M. HARIS AR. AP, M.H', pageWidth / 2, currentY + 11.5, { align: 'center' }) // Geser 10mm ke bawah (dari 1.5 menjadi 11.5)
    
    // Tambahkan garis bawah untuk nama Kepala OPD
    const kepalaNameWidth = pdf.getTextWidth(order.kepalaOpd?.nama || 'M. HARIS AR. AP, M.H')
    pdf.line(pageWidth / 2 - kepalaNameWidth/2, currentY + 12.5, pageWidth / 2 + kepalaNameWidth/2, currentY + 12.5) // Garis bawah
    
    pdf.setFont('helvetica', 'normal')
    pdf.text('NIP. 19760620 199502 1 001', pageWidth / 2, currentY + 16.5, { align: 'center' }) // Geser 10mm ke bawah (dari 6.5 menjadi 16.5)
    
    // Signature space
    // pdf.line(pageWidth / 2 - 40, currentY - 5, pageWidth / 2 + 40, currentY - 5) // Garis tanda tangan dihapus

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    // Return PDF response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="order-${order.nomorOrder}.pdf"`,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })

  } catch (error) {
    console.error('Error generating Order PDF:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}