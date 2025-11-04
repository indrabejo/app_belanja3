import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // const session = await auth()
    // if (!session) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const { id: bastbId } = await params

    // Get BASTB details
    const bastb = await db.bastb.findUnique({
      where: { id: bastbId },
      include: {
        order: {
          include: {
            pihakKetiga: true
          }
        },
        pihak1: true,
        pihak2: true,
        pejabatTeknis: true,
        kepalaOpd: true
      }
    })

    if (!bastb) {
      return NextResponse.json({ error: 'BASTB tidak ditemukan' }, { status: 404 })
    }

    // Parse items from order
    let items = []
    if (bastb.order.items) {
      try {
        items = JSON.parse(bastb.order.items)
      } catch (e) {
        items = []
      }
    }

    // Format date
    const date = new Date(bastb.tanggal)
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    
    const dayName = dayNames[date.getDay()]
    const day = date.getDate()
    const month = monthNames[date.getMonth()]
    const year = date.getFullYear()
    
    // Convert to Indonesian text format
    const dayText = convertNumberToText(day)
    const yearText = convertNumberToText(year)
    
    // Generate HTML content
    const htmlContent = generateBASTBHTML({
      bastb,
      items,
      dayName,
      dayText,
      day,
      month,
      yearText,
      year
    })

    // For now, return HTML as response (can be converted to PDF later)
    return new NextResponse(htmlContent, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="BASTB-${bastb.nomorBastb}.html"`
      }
    })

  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function generateBASTBHTML(data: any) {
  const { bastb, items, dayName, dayText, day, month, yearText, year } = data
  
  // Format date for display
  const date = new Date(bastb.tanggal)
  
  const pihak1Name = bastb.pihak1?.namaPimpinan || bastb.pihak1?.namaPerusahaan || ''
  const pihak1Company = bastb.pihak1?.namaPerusahaan || ''
  const pihak1Address = bastb.pihak1?.alamat || ''
  
  const pihak2Name = bastb.pejabatTeknis?.nama || ''
  const pihak2Nip = bastb.pejabatTeknis?.nip || ''
  const pihak2Jabatan = bastb.pejabatTeknis?.jabatan || 'Pengurus Barang Pengguna BAKUDA Propinsi Kepulauan Bangka Belitung'
  
  const kepalaOpdName = bastb.kepalaOpd?.nama || ''
  const kepalaOpdNip = bastb.kepalaOpd?.nip || ''
  
  const total = bastb.total || 0
  const terbilang = bastb.terbilang || generateTerbilang(total)
  
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Berita Acara Serah Terima Barang</title>
    <style>
        @page {
            margin: 20mm;
            size: A4;
        }
        
        body {
            font-family: Times New Roman, serif;
            font-size: 12pt;
            line-height: 1.5;
            margin: 0;
            padding: 0;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 14pt;
            font-weight: bold;
            margin: 5px 0;
        }
        
        .header p {
            margin: 3px 0;
            font-size: 10pt;
        }
        
        .document-title {
            text-align: center;
            font-size: 16pt;
            font-weight: bold;
            margin: 20px 0;
            text-decoration: underline;
        }
        
        .document-number {
            text-align: center;
            font-weight: bold;
            margin-bottom: 30px;
        }
        
        .opening-paragraph {
            text-align: justify;
            margin-bottom: 20px;
        }
        
        .parties-section {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        
        .party-column {
            width: 48%;
        }
        
        .party-title {
            font-weight: bold;
            margin-bottom: 10px;
            text-decoration: underline;
        }
        
        .party-field {
            margin: 5px 0;
        }
        
        .order-reference {
            text-align: justify;
            margin-bottom: 20px;
        }
        
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        
        .items-table th,
        .items-table td {
            border: 1px solid #000;
            padding: 5px;
            text-align: left;
            vertical-align: top;
        }
        
        .items-table th {
            text-align: center;
            font-weight: bold;
        }
        
        .items-table .text-center {
            text-align: center;
        }
        
        .items-table .text-right {
            text-align: right;
        }
        
        .category-row {
            font-style: italic;
        }
        
        .total-row td {
            font-weight: bold;
        }
        
        .footer-notes {
            margin-bottom: 30px;
        }
        
        .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 50px;
        }
        
        .signature-column {
            width: 23%;
            text-align: center;
        }
        
        .signature-title {
            font-weight: bold;
            margin-bottom: 20px;
        }
        
        .signature-line {
            margin-top: 50px;
            font-weight: bold;
        }
        
        .signature-nip {
            margin-top: 5px;
            font-size: 10pt;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG</h1>
        <h1>BADAN KEUANGAN DAERAH</h1>
        <p>Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung</p>
        <p>Telp. (0717) 439426, 439429 Fax. (0717) 439427</p>
        <p>PANGKALPINANG 33418</p>
    </div>
    
    <div class="document-title">
        BERITA ACARA SERAH TERIMA BARANG
    </div>
    
    <div class="document-number">
        NOMOR : ${bastb.nomorBastb}
    </div>
    
    <div class="opening-paragraph">
        Pada hari ini ${dayName} tanggal ${dayText} bulan ${month} tahun ${yearText} (${day}-${date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1}-${year}), yang bertandatangan di bawah ini :
    </div>
    
    <div class="parties-section">
        <div class="party-column">
            <div class="party-title">Disebut PIHAK PERTAMA</div>
            <div class="party-field"><strong>Nama    :</strong> ${pihak1Name}</div>
            <div class="party-field"><strong>Jabatan   :</strong> Pimpinan</div>
            <div class="party-field"><strong>Alamat    :</strong> ${pihak1Address}</div>
        </div>
        
        <div class="party-column">
            <div class="party-title">Disebut PIHAK KEDUA</div>
            <div class="party-field"><strong>Nama    :</strong> ${pihak2Name}</div>
            <div class="party-field"><strong>NIP    :</strong> ${pihak2Nip}</div>
            <div class="party-field"><strong>Jabatan   :</strong> ${pihak2Jabatan}</div>
            <div class="party-field"><strong>Alamat    :</strong> Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang.</div>
        </div>
    </div>
    
    <div class="order-reference">
        Berdasarkan Order No. ${bastb.order.nomorOrder} tanggal ${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} oleh PIHAK PERTAMA telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP kepada PIHAK KEDUA barang-barang sebagai berikut:
    </div>
    
    <table class="items-table">
        <thead>
            <tr>
                <th width="5%">No</th>
                <th width="30%">Nama Barang/Jasa</th>
                <th width="8%" class="text-center">Volume</th>
                <th width="8%" class="text-center">Satuan</th>
                <th width="12%" class="text-center">Harga Satuan</th>
                <th width="12%" class="text-center">Jumlah</th>
                <th width="25%">Keterangan</th>
            </tr>
        </thead>
        <tbody>
            <tr class="category-row">
                <td colspan="7">Pekerjaan : ${bastb.order.uraianBelanja}</td>
            </tr>
            ${items.map((item: any, index: number) => `
            <tr>
                <td class="text-center">${index + 1}.</td>
                <td>${item.namaBarang || item.nama || ''}</td>
                <td class="text-center">${item.volume || 1}</td>
                <td class="text-center">${item.satuan || 'buah'}</td>
                <td class="text-right">${formatCurrency(item.hargaSatuan || item.harga || 0)}</td>
                <td class="text-right">${formatCurrency(item.jumlah || item.total || 0)}</td>
                <td>${index === 0 ? 'Telah diterima dengan baik dan cukup sesuai dengan spesifikasi yang ada didalam Order' : ''}</td>
            </tr>
            `).join('')}
            <tr>
                <td colspan="4" class="text-right"><strong>JUMLAH (Rp.)</strong></td>
                <td class="text-right"><strong>${formatCurrency(total)}</strong></td>
                <td colspan="2"></td>
            </tr>
        </tbody>
    </table>
    
    <div class="footer-notes">
        <p><em>${bastb.keteranganPajak || '*Harga sudah termasuk pajak'}</em></p>
        <p><strong>Terbilang : ${terbilang}</strong></p>
        <p>Demikian Berita Acara Penyerahan Barang ini dibuat, untuk digunakan sebagaimana mestinya.</p>
    </div>
    
    <div class="signatures">
        <div class="signature-column">
            <div class="signature-title">Yang Menerima</div>
            <div class="signature-subtitle">Pengurus Barang Pengguna,</div>
            <div class="signature-line">${pihak2Name}</div>
            <div class="signature-nip">NIP. ${pihak2Nip}</div>
        </div>
        
        <div class="signature-column">
            <div class="signature-title">Yang Menyerahkan,</div>
            <div class="signature-subtitle">${pihak1Company}</div>
            <div class="signature-line">${pihak1Name}</div>
            <div class="signature-subtitle">PIMPINAN</div>
        </div>
        
        <div class="signature-column">
            <div class="signature-title">Pejabat Pelaksana Teknis Kegiatan,</div>
            <div class="signature-line">WB. ANDRIKA BEI, ST</div>
            <div class="signature-nip">NIP. 19830625 201001 1012</div>
        </div>
        
        <div class="signature-column">
            <div class="signature-title">Mengetahui;</div>
            <div class="signature-subtitle">Kepala Badan Keuangan Daerah</div>
            <div class="signature-subtitle">Provinsi Kepulauan Bangka Belitung,</div>
            <div class="signature-line">${kepalaOpdName}</div>
            <div class="signature-nip">NIP. ${kepalaOpdNip}</div>
        </div>
    </div>
</body>
</html>
  `
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(amount)
}

function convertNumberToText(num: number): string {
  const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
  const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
  const tens = ['', 'sepuluh', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
  
  if (num < 10) return units[num]
  if (num < 20) return teens[num - 10]
  if (num < 100) {
    const ten = Math.floor(num / 10)
    const unit = num % 10
    return tens[ten] + (unit ? ' ' + units[unit] : '')
  }
  
  // For simplicity, return the number for larger values
  return num.toString()
}

function generateTerbilang(amount: number): string {
  if (amount === 0) return 'nol'

  const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
  const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas']
  const tens = ['', 'sepuluh', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh']
  const hundreds = ['', 'seratus', 'dua ratus', 'tiga ratus', 'empat ratus', 'lima ratus', 'enam ratus', 'tujuh ratus', 'delapan ratus', 'sembilan ratus']
  const thousands = ['', 'ribu', 'juta', 'miliar', 'triliun']

  function convertLessThanThousand(num: number): string {
    if (num === 0) return ''
    if (num < 10) return units[num]
    if (num < 20) return teens[num - 10]
    if (num < 100) {
      const ten = Math.floor(num / 10)
      const unit = num % 10
      return tens[ten] + (unit ? ' ' + units[unit] : '')
    }
    const hundred = Math.floor(num / 100)
    const remainder = num % 100
    if (hundred === 1 && remainder === 0) return 'seratus'
    if (hundred === 1) return 'seratus ' + convertLessThanThousand(remainder)
    return hundreds[hundred] + (remainder ? ' ' + convertLessThanThousand(remainder) : '')
  }

  if (amount < 0) return 'minus ' + generateTerbilang(-amount)
  
  let result = ''
  let thousandIndex = 0

  while (amount > 0) {
    const chunk = amount % 1000
    if (chunk > 0) {
      const chunkText = convertLessThanThousand(chunk)
      if (thousandIndex === 1 && chunk === 1) {
        result = 'seribu' + (result ? ' ' + result : '')
      } else {
        result = chunkText + (thousands[thousandIndex] ? ' ' + thousands[thousandIndex] : '') + (result ? ' ' + result : '')
      }
    }
    amount = Math.floor(amount / 1000)
    thousandIndex++
  }

  return result + ' rupiah'
}