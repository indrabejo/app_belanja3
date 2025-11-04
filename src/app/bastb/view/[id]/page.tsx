'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ArrowLeft, Printer, Edit, FileText, Download } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface BASTBItem {
  no: number
  namaBarangJasa: string
  volume: string
  satuan: string
  hargaSatuan: number
  jumlah: number
  keterangan: string
}

interface BASTBDetail {
  id: string
  nomorBastb: string
  tanggal: string
  hari: string
  tanggalText: string
  tahun: string
  orderId: string
  orderNomor: string
  orderTanggal: string
  namaPihak1: string
  jabatanPihak1: string
  alamatPihak1: string
  namaPihak2: string
  jabatanPihak2: string
  nipPihak2: string
  alamatPihak2: string
  pejabatTeknis?: any
  kepalaOpd?: any
  rincianBarang: BASTBItem[]
  totalJumlah: number
  terbilang: string
  keterangan: string
  createdAt: string
  updatedAt: string
}

export default function BASTBViewPage() {
  const { user, isLoading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const [bastb, setBastb] = useState<BASTBDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && user && params.id) {
      fetchBASTB()
    }
  }, [user, isLoading, params.id])

  const fetchBASTB = async () => {
    try {
      const response = await fetch(`/api/bastb/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setBastb(data)
      } else {
        console.error('Failed to fetch BASTB')
      }
    } catch (error) {
      console.error('Error fetching BASTB:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = async () => {
    try {
      const response = await fetch(`/api/bastb/pdf/${params.id}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `bastb-${bastb?.nomorBastb}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        console.error('Failed to generate PDF')
      }
    } catch (error) {
      console.error('Error downloading PDF:', error)
    }
  }

  const handleEdit = () => {
    router.push(`/bastb/edit/${params.id}`)
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Memuat data BASTB...</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (!bastb) {
    return (
      <Layout>
        <div className="p-6">
          <div className="text-center">
            <p className="text-red-600">BASTB tidak ditemukan</p>
            <Button onClick={() => router.back()} className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Action Buttons - Hidden when printing */}
        <div className="mb-6 flex gap-2 print:hidden">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
          <Button variant="outline" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>

        {/* BASTB Document */}
        <div className="bg-white print:shadow-none" id="bastb-document">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-lg font-bold">PEMERINTAH PROVINSI KEPULAUAN BANGKA BELITUNG</h1>
            <h2 className="text-lg font-bold">BADAN KEUANGAN DAERAH</h2>
            <p className="text-sm">Jl. Pulau Belitung No. 4 Komplek Perkantoran Pemprov. Kep. Bangka Belitung</p>
            <p className="text-sm">Telp. (0717) 439426, 439429 Fax. (0717) 439427</p>
            <p className="text-sm font-bold">PANGKALPINANG 33418</p>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold underline">BERITA ACARA SERAH TERIMA BARANG</h3>
            <p className="text-sm mt-2">NOMOR : {bastb.nomorBastb}</p>
          </div>

          {/* Opening */}
          <div className="mb-6">
            <p className="text-sm leading-relaxed">
              Pada hari ini <span className="font-bold">{bastb.hari || 'Kamis'}</span> tanggal <span className="font-bold">{bastb.tanggalText || 'Dua puluh dua bulan Mei tahun Dua ribu dua puluh lima'}</span> ({bastb.tanggal}), yang bertandatangan di bawah ini :
            </p>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Pihak Pertama */}
            <div>
              <p className="text-sm font-bold mb-2">Nama : {bastb.namaPihak1 || 'CV. HARAPAN MULIA'}</p>
              <p className="text-sm mb-1">Jabatan : {bastb.jabatanPihak1 || 'Pimpinan'}</p>
              <p className="text-sm mb-1">Alamat : {bastb.alamatPihak1 || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'}</p>
              <p className="text-sm font-bold mt-2">Disebut <span className="underline">PIHAK PERTAMA</span></p>
            </div>

            {/* Pihak Kedua */}
            <div>
              <p className="text-sm font-bold mb-2">Nama : {bastb.namaPihak2 || 'ILCHAM VEBRIANTORO, S.M'}</p>
              <p className="text-sm mb-1">NIP : {bastb.nipPihak2 || '19910205 201402 1 001'}</p>
              <p className="text-sm mb-1">Jabatan : {bastb.jabatanPihak2 || 'Pengurus Barang Pengguna BAKUDA Propinsi Kepulauan Bangka Belitung'}</p>
              <p className="text-sm mb-1">Alamat : {bastb.alamatPihak2 || 'Komp. Perkantoran Pemerintah Prov. Kepulauan Bangka Belitung, Pangkalpinang'}</p>
              <p className="text-sm font-bold mt-2">Disebut <span className="underline">PIHAK KEDUA</span></p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <p className="text-sm leading-relaxed">
              {bastb.keterangan || `Berdasarkan Order No. ${bastb.orderNomor || '027/43/ORD/BAKUDA/2025'} tanggal 22 Mei 2025 oleh PIHAK PERTAMA telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP kepada PIHAK KEDUA barang-barang sebagai berikut:`}
            </p>
          </div>

          {/* Category Row */}
          <div className="mb-4">
            <div className="bg-gray-100 border border-black px-2 py-2">
              <p className="text-sm font-bold">Pekerjaan : Perbaikan Mesin Fotocopy</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6">
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-black px-2 py-2 text-xs text-center">No</th>
                  <th className="border border-black px-2 py-2 text-xs">Nama Barang/jasa</th>
                  <th className="border border-black px-2 py-2 text-xs text-center">Volume</th>
                  <th className="border border-black px-2 py-2 text-xs text-center">Satuan</th>
                  <th className="border border-black px-2 py-2 text-xs text-center">Harga Satuan</th>
                  <th className="border border-black px-2 py-2 text-xs text-center">Jumlah</th>
                  <th className="border border-black px-2 py-2 text-xs">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {bastb.rincianBarang && bastb.rincianBarang.length > 0 ? (
                  bastb.rincianBarang.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-black px-2 py-2 text-xs text-center">{item.no}</td>
                      <td className="border border-black px-2 py-2 text-xs">{item.namaBarangJasa}</td>
                      <td className="border border-black px-2 py-2 text-xs text-center">{item.volume}</td>
                      <td className="border border-black px-2 py-2 text-xs text-center">{item.satuan || ''}</td>
                      <td className="border border-black px-2 py-2 text-xs text-right">Rp {item.hargaSatuan.toLocaleString('id-ID')}</td>
                      <td className="border border-black px-2 py-2 text-xs text-right">Rp {item.jumlah.toLocaleString('id-ID')}</td>
                      <td className="border border-black px-2 py-2 text-xs">{item.keterangan}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="border border-black px-2 py-2 text-xs text-center">
                      Tidak ada data barang
                    </td>
                  </tr>
                )}
                <tr className="font-bold bg-gray-100">
                  <td colSpan={5} className="border border-black px-2 py-2 text-xs text-center">JUMLAH (Rp.)</td>
                  <td className="border border-black px-2 py-2 text-xs text-right">Rp {bastb.totalJumlah.toLocaleString('id-ID')}</td>
                  <td className="border border-black px-2 py-2 text-xs"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tax Note */}
          <div className="mb-6">
            <p className="text-sm italic">*Harga sudah termasuk pajak</p>
          </div>

          {/* Terbilang */}
          <div className="mb-8">
            <p className="text-sm">
              Terbilang : <span className="font-bold">{bastb.terbilang || 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah'}</span>
            </p>
          </div>

          {/* Closing */}
          <div className="mb-8">
            <p className="text-sm leading-relaxed">
              Demikian Berita Acara Penyerahan Barang ini dibuat, untuk digunakan sebagaimana mestinya.
            </p>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Yang Menerima */}
            <div className="text-center">
              <p className="text-sm font-bold mb-8">Yang Menerima</p>
              <p className="text-sm mb-1">Pengurus Barang Pengguna,</p>
              <div className="h-12"></div>
              <p className="text-sm font-bold underline">{bastb.namaPihak2 || 'ILCHAM VEBRIANTORO, S.M'}</p>
              <p className="text-xs">{bastb.nipPihak2 || '19910205 201402 1 001'}</p>
            </div>

            {/* Yang Menyerahkan */}
            <div className="text-center">
              <p className="text-sm font-bold mb-8">Yang Menyerahkan,</p>
              <p className="text-sm mb-1">{bastb.namaPihak1 || 'CV. HARAPAN MULIA'}</p>
              <div className="h-12"></div>
              <p className="text-sm font-bold underline">{bastb.namaPihak1 || 'RAYAWATI LIGAWIRADY'}</p>
              <p className="text-xs">{bastb.jabatanPihak1 || 'PIMPINAN'}</p>
            </div>
          </div>

          {/* Additional Signatures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pejabat Pelaksana Teknis Kegiatan */}
            <div className="text-center">
              <p className="text-sm font-bold mb-8">Pejabat Pelaksana Teknis Kegiatan,</p>
              <div className="h-12"></div>
              <p className="text-sm font-bold underline">
                {bastb.pejabatTeknis?.nama || 'WB. ANDRIKA BEI, ST'}
              </p>
              <p className="text-xs">{bastb.pejabatTeknis?.nip || 'NIP. 19830625 201001 1 012'}</p>
            </div>

            {/* Mengetahui */}
            <div className="text-center">
              <p className="text-sm font-bold mb-8">Mengetahui;</p>
              <p className="text-sm mb-1">Kepala Badan Keuangan Daerah</p>
              <p className="text-sm mb-1">Provinsi Kepulauan Bangka Belitung</p>
              <div className="h-12"></div>
              <p className="text-sm font-bold underline">
                {bastb.kepalaOpd?.nama || 'M. HARIS AR. AP, M.H'}
              </p>
              <p className="text-xs">{bastb.kepalaOpd?.nip || 'NIP. 19760620 199502 1 001'}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}