'use client'

import { useState, useEffect } from 'react'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import Link from 'next/link'

interface Kuitansi {
  id: string
  nomorKuitansi: string
  tanggal: string
  uraian: string
  jumlah: number
  diterimaDari: string
  untukPembayaran: string
  pihakKetiga: {
    namaPerusahaan: string
  }
  spby?: {
    nomorSpby: string
    suratTagihan?: {
      order?: {
        nomor: string
        tanggal: string
      }
    }
  }
}

async function getKuitansi(id: string): Promise<Kuitansi | null> {
  try {
    const response = await fetch(`/api/kuitansi/${id}`)
    if (!response.ok) return null
    
    const kuitansi = await response.json()
    return kuitansi
  } catch (error) {
    console.error('Error fetching kuitansi:', error)
    return null
  }
}

export default function KuitansiViewPage({ params }: { params: { id: string } }) {
  const [kuitansi, setKuitansi] = useState<Kuitansi | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadKuitansi() {
      const data = await getKuitansi(params.id)
      if (!data) {
        notFound()
        return
      }
      setKuitansi(data)
      setLoading(false)
    }

    loadKuitansi()
  }, [params.id])

  const handlePrint = () => {
    // Use simple PDF for debugging
    window.open(`/api/kuitansi/pdf-simple/${params.id}`, '_blank');
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = `/api/kuitansi/pdf-download/${params.id}`
    link.download = `kuitansi-${kuitansi?.nomorKuitansi}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Memuat data kuitansi...</p>
        </div>
      </div>
    )
  }

  if (!kuitansi) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/kuitansi">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali
                </Button>
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Detail Kuitansi</h1>
                <p className="text-sm text-gray-500">Nomor: {kuitansi.nomorKuitansi}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handlePrint} variant="outline" size="sm">
                <Printer className="h-4 w-4 mr-2" />
                Cetak
              </Button>
              <Button onClick={handleDownload} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-lg font-bold mb-1">PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG</h1>
              <h2 className="text-base font-semibold mb-1">BADAN KEUANGAN DAERAH</h2>
              <p className="text-xs text-gray-600">Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung</p>
              <p className="text-xs text-gray-600">Telp. (0717) 439426, 439429 Fax. (0717) 439427</p>
              <p className="text-xs text-gray-600">PANGKALPINANG 33418</p>
            </div>

            {/* Title */}
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold">KUITANSI</h1>
            </div>

            {/* Kuitansi Info */}
            <div className="mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><span className="font-semibold">Nomor:</span> {kuitansi.nomorKuitansi}</p>
                  <p><span className="font-semibold">Tanggal:</span> {kuitansi.tanggal}</p>
                  {kuitansi.spby && (
                    <p><span className="font-semibold">No. SPBy:</span> {kuitansi.spby.nomorSpby}</p>
                  )}
                </div>
                <div>
                  <p><span className="font-semibold">Pihak Ketiga:</span> {kuitansi.pihakKetiga.namaPerusahaan}</p>
                  <p><span className="font-semibold">Diterima Dari:</span> {kuitansi.diterimaDari}</p>
                </div>
              </div>
            </div>

            {/* Introduction */}
            <div className="mb-6 text-sm leading-relaxed">
              <p>
                Uang sejumlah Rp {kuitansi.jumlah.toLocaleString('id-ID')} ({kuitansi.uraian})
              </p>
              <p>
                Untuk pembayaran {kuitansi.untukPembayaran}
              </p>
            </div>

            {/* Amount Display */}
            <div className="mb-8">
              <div className="text-center">
                <p className="text-2xl font-bold">Rp {kuitansi.jumlah.toLocaleString('id-ID')}</p>
                <p className="text-sm text-gray-600 mt-2">{kuitansi.uraian}</p>
              </div>
            </div>

            {/* Signatures */}
            <div className="flex justify-between mt-12">
              <div className="text-center w-1/2">
                <p className="text-sm mb-8">Yang Menerima</p>
                <p className="text-sm mb-4 font-semibold">Pengurus Barang Pengguna,</p>
                <div className="border-t border-black pt-2">
                  <p className="font-semibold">ILCHAM VEBRIANTORO, S.M</p>
                  <p className="text-xs">NIP. 19910205 201402 1 001</p>
                </div>
              </div>
              <div className="text-center w-1/2">
                <p className="text-sm mb-8">Yang Menyerahkan,</p>
                <p className="text-sm mb-4 font-semibold">{kuitansi.pihakKetiga.namaPerusahaan}</p>
                <div className="border-t border-black pt-2">
                  <p className="font-semibold">PIMPINAN</p>
                </div>
              </div>
            </div>

            {/* Additional Signatures */}
            <div className="flex justify-between mt-8">
              <div className="text-center w-1/2">
                <p className="text-sm mb-4">Pejabat Pelaksana Teknis Kegiatan,</p>
                <div className="border-t border-black pt-2">
                  <p className="font-semibold">WB. ANDRIKA BEI, ST</p>
                  <p className="text-xs">NIP. 19830625 201001 1 012</p>
                </div>
              </div>
              <div className="text-center w-1/2">
                <p className="text-sm mb-4">Mengetahui;</p>
                <p className="text-sm mb-4 font-semibold">Kepala Badan Keuangan Daerah</p>
                <p className="text-sm mb-4">Provinsi Kepulauan Bangka Belitung</p>
                <div className="border-t border-black pt-2">
                  <p className="font-semibold">M. HARIS AR. AP, M.H</p>
                  <p className="text-xs">NIP. 19760620 199502 1 001</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}