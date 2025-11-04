import { notFound } from 'next/navigation'
import { db } from '@/lib/db'

interface SPByItem {
  id: number
  uraian: string
  volume: number
  satuan: string
  harga: number
  jumlah: number
}

interface SPBy {
  id: number
  nomor: string
  tanggal: string
  kegiatan: string
  pihakKetiga: {
    nama: string
    alamat: string
  }
  items: SPByItem[]
  total: number
  terbilang: string
  ppn: number
  totalDenganPpn: number
}

async function getSPBy(id: string): Promise<SPBy | null> {
  try {
    const spby = await db.spby.findUnique({
      where: { id: parseInt(id) },
      include: {
        items: true,
        order: {
          include: {
            pihakKetiga: true
          }
        }
      }
    })

    if (!spby) return null

    return {
      id: spby.id,
      nomor: spby.nomor || `SPBy-${id}`,
      tanggal: spby.tanggal ? new Date(spby.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      kegiatan: spby.kegiatan || 'Pemeliharaan Alat Kantor dan Rumah Tangga',
      pihakKetiga: {
        nama: spby.order?.pihakKetiga?.nama || 'CV. HARAPAN MULIA',
        alamat: spby.order?.pihakKetiga?.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'
      },
      items: spby.items.map((item: any) => ({
        id: item.id,
        uraian: item.uraian,
        volume: item.volume,
        satuan: item.satuan,
        harga: item.harga,
        jumlah: item.jumlah
      })),
      total: spby.total || 0,
      terbilang: spby.terbilang || 'Tujuh ratus dua puluh tujuh ribu lima puluh rupiah',
      ppn: spby.ppn || 0,
      totalDenganPpn: spby.totalDenganPpn || 0
    }
  } catch (error) {
    console.error('Error fetching SPBy:', error)
    return null
  }
}

export default async function SPByViewPage({ params }: { params: { id: string } }) {
  const spby = await getSPBy(params.id)

  if (!spby) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-white p-8">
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
          <h1 className="text-xl font-bold">SURAT PERNYATAAN BELUM MEMILIKI BUKTI PEMBAYARAN</h1>
        </div>

        {/* SPBy Info */}
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p><span className="font-semibold">Nomor:</span> {spby.nomor}</p>
              <p><span className="font-semibold">Tanggal:</span> {spby.tanggal}</p>
            </div>
            <div>
              <p><span className="font-semibold">Kepada:</span> {spby.pihakKetiga.nama}</p>
              <p><span className="font-semibold">Alamat:</span> {spby.pihakKetiga.alamat}</p>
            </div>
          </div>
        </div>

        {/* Introduction */}
        <div className="mb-6 text-sm leading-relaxed">
          <p>
            Berdasarkan Order No. {spby.nomor} tanggal {spby.tanggal} oleh {spby.pihakKetiga.nama} telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP barang-barang sebagai berikut:
          </p>
        </div>

        {/* Table */}
        <div className="mb-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="text-left p-2 w-8">NO</th>
                <th className="text-left p-2 flex-1">NAMA BARANG/JASA</th>
                <th className="text-left p-2 w-16">VOLUME</th>
                <th className="text-left p-2 w-16">SATUAN</th>
                <th className="text-right p-2 w-24">HARGA</th>
                <th className="text-right p-2 w-24">JUMLAH</th>
                <th className="text-left p-2 w-32">KETERANGAN</th>
              </tr>
            </thead>
            <tbody>
              {spby.items.map((item, index) => (
                <tr key={item.id} className="border-b border-gray-300">
                  <td className="p-2 text-center">{index + 1}</td>
                  <td className="p-2">{item.uraian}</td>
                  <td className="p-2 text-center">{item.volume}</td>
                  <td className="p-2 text-center">{item.satuan}</td>
                  <td className="p-2 text-right">Rp {item.harga.toLocaleString('id-ID')}</td>
                  <td className="p-2 text-right">Rp {item.jumlah.toLocaleString('id-ID')}</td>
                  <td className="p-2 text-xs">Telah diterima dengan baik dan cukup sesuai dengan spesifikasi yang ada didalam order</td>
                </tr>
              ))}
              <tr className="border-t-2 border-black">
                <td colSpan={5} className="p-2 text-right font-semibold">JUMLAH (Rp.)</td>
                <td className="p-2 text-right font-semibold">Rp {spby.total.toLocaleString('id-ID')}</td>
                <td className="p-2"></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tax Note */}
        <div className="mb-6 text-sm">
          <p>*Harga sudah termasuk pajak</p>
        </div>

        {/* Terbilang */}
        <div className="mb-8">
          <p className="text-sm"><span className="font-semibold">Terbilang :</span> {spby.terbilang}</p>
        </div>

        {/* Closing Statement */}
        <div className="mb-8 text-sm leading-relaxed">
          <p>
            Demikian Surat Pernyataan Belum Memiliki Bukti Pembayaran ini dibuat, untuk digunakan sebagaimana mestinya.
          </p>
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
            <p className="text-sm mb-4 font-semibold">CV. HARAPAN MULIA</p>
            <div className="border-t border-black pt-2">
              <p className="font-semibold">RAYAWATI LIGAWIRADY</p>
              <p className="text-sm">PIMPINAN</p>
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
  )
}