import { notFound } from 'next/navigation'
import { db } from '@/lib/db'

interface SuratTagihan {
  id: string
  tanggal: string
  uraian?: string
  jumlahTagihan: number
  noRekeningTujuan?: string
  order?: {
    pihakKetiga?: {
      namaPerusahaan: string
    }
  }
  pihakKetiga?: {
    namaPerusahaan: string
    rekeningBanks?: {
      nomorRekening: string
      bank: string
    }[]
  }
}

async function getSuratTagihan(id: string): Promise<SuratTagihan | null> {
  try {
    const surat = await db.suratTagihan.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            pihakKetiga: true
          }
        },
        pihakKetiga: {
          include: {
            rekeningBanks: true
          }
        }
      }
    })

    if (!surat) return null

    return {
      id: surat.id,
      tanggal: surat.tanggal ? new Date(surat.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      uraian: surat.uraian || 'Pemeliharaan Mesin Fotocopy',
      jumlahTagihan: surat.jumlahTagihan || 727050,
      noRekeningTujuan: surat.noRekeningTujuan,
      order: surat.order,
      pihakKetiga: surat.pihakKetiga
    }
  } catch (error) {
    console.error('Error fetching surat tagihan:', error)
    return null
  }
}

export default async function SuratTagihanViewPage({ params }: { params: { id: string } }) {
  const surat = await getSuratTagihan(params.id)

  if (!surat) {
    notFound()
  }

  // Get rekening info
  const rekeningInfo = surat.pihakKetiga?.rekeningBanks?.[0] || {
    nomorRekening: surat.noRekeningTujuan || '7141-01-000007-56-4',
    bank: 'BRI'
  }

  const pihakKetigaName = surat.pihakKetiga?.namaPerusahaan || surat.order?.pihakKetiga?.namaPerusahaan || 'CV. HARAPAN MULIA'
  const terbilang = 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah'

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto text-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-lg font-bold mb-1">CV. HARAPAN MULIA</h1>
          <p className="text-xs mb-1">Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang</p>
          <p className="text-xs">Telp. (0717) 439426, 439429 Fax. (0717) 439427</p>
        </div>

        {/* Date and Location */}
        <div className="mb-4 text-right">
          <p className="text-xs">Pangkalpinang, Mei 2025</p>
        </div>

        {/* Recipient */}
        <div className="mb-4">
          <p className="text-xs mb-2">Kepada Yth.:</p>
          <p className="font-semibold text-sm mb-1">Kepala BAKUDA</p>
          <p className="font-semibold text-sm mb-1">Provinsi Kepulauan Bangka Belitung</p>
          <p className="text-xs">di</p>
          <p className="font-semibold text-sm">PANGKALPINANG</p>
        </div>

        {/* Letter Body */}
        <div className="mb-4 text-xs leading-relaxed">
          <p className="mb-3">
            Bersama ini kami sampaikan Surat Tagihan Pembayaran berupa {surat.uraian} bulan Mei Tahun 2025 pada Kantor BAKUDA Prov. Kep. Bangka Belitung Tahun Anggaran 2025 sejumlah Rp. {surat.jumlahTagihan.toLocaleString('id-ID')},- ({terbilang}) kepada {pihakKetigaName}.
          </p>
          <p className="mb-3">
            Pembayaran sejumlah terbilang diatas ditransfer ke rekening {rekeningInfo.bank} dengan Nomor Rekening : {rekeningInfo.nomorRekening} an. {pihakKetigaName}.
          </p>
          <p className="mb-3">
            Demikian kami sampaikan, atas kerjasamanya diucapkan terima kasih
          </p>
        </div>

        {/* Closing */}
        <div className="mb-6">
          <p className="text-xs font-semibold mb-3">Hormat Kami,</p>
          <div className="border-t border-black pt-1">
            <p className="font-semibold text-xs">CV. HARAPAN MULIA.</p>
            <p className="text-xs mt-1">RAYAWATI LIGAWIRADY</p>
            <p className="text-xs">PIMPINAN</p>
          </div>
        </div>
      </div>
    </div>
  )
}