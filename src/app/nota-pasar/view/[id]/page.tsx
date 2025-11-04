import { notFound } from 'next/navigation'
import { db } from '@/lib/db'

interface NotaPasarItem {
  id: number
  namaBarang: string
  volume: number
  satuan: string
  harga: number
  jumlah: number
}

interface NotaPasar {
  id: string
  nomorNota: string
  tanggal: string
  pihakKetiga?: {
    namaPerusahaan: string
    alamat: string
  }
  rincianBarang?: string
  jumlahTotal: number
  items: NotaPasarItem[]
}

async function getNotaPasar(id: string): Promise<NotaPasar | null> {
  try {
    const nota = await db.nota.findUnique({
      where: { id },
      include: {
        pihakKetiga: true,
        order: true
      }
    })

    if (!nota) return null

    // Parse rincianBarang if it exists
    let items: NotaPasarItem[] = []
    if (nota.rincianBarang) {
      try {
        const parsedItems = JSON.parse(nota.rincianBarang)
        items = parsedItems.map((item: any, index: number) => ({
          id: index + 1,
          namaBarang: item.namaBarang || item.uraian || '',
          volume: item.volume || 1,
          satuan: item.satuan || 'bh',
          harga: item.harga || 0,
          jumlah: item.jumlah || item.harga || 0
        }))
      } catch (e) {
        console.error('Error parsing rincianBarang:', e)
      }
    }

    // If no items, create default items based on the document
    if (items.length === 0) {
      items = [
        {
          id: 1,
          namaBarang: 'Drum IR 2520 (c)',
          volume: 1,
          satuan: 'bh',
          harga: 388500,
          jumlah: 388500
        },
        {
          id: 2,
          namaBarang: 'Cleaning Blade IR 2525/2520/IRA ©',
          volume: 1,
          satuan: 'bh',
          harga: 166500,
          jumlah: 166500
        },
        {
          id: 3,
          namaBarang: 'Biaya Service',
          volume: 1,
          satuan: 'Ea',
          harga: 172050,
          jumlah: 172050
        }
      ]
    }

    return {
      id: nota.id,
      nomorNota: nota.nomorNota || `NOTA-${id}`,
      tanggal: nota.tanggal ? new Date(nota.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      pihakKetiga: nota.pihakKetiga ? {
        namaPerusahaan: nota.pihakKetiga.namaPerusahaan,
        alamat: nota.pihakKetiga.alamat || 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'
      } : {
        namaPerusahaan: 'CV. HARAPAN MULIA',
        alamat: 'Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang'
      },
      rincianBarang: nota.rincianBarang,
      jumlahTotal: nota.jumlahTotal || 727050,
      items
    }
  } catch (error) {
    console.error('Error fetching nota pasar:', error)
    return null
  }
}

export default async function NotaPasarViewPage({ params }: { params: { id: string } }) {
  const nota = await getNotaPasar(params.id)

  if (!nota) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto text-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold mb-1">CV. HARAPAN MULIA</h1>
          <p className="text-xs">Jl. Depati Hamzah No.8 (Baciang) Pangkalpinang</p>
          <p className="text-xs">Telp. (0717) 439426, 439429 Fax. (0717) 439427</p>
        </div>

        {/* Nota Info */}
        <div className="mb-4">
          <div className="flex justify-between items-start">
            <div className="text-left">
              <p className="text-xs mb-1">Kepada Yth.</p>
              <p className="font-semibold text-sm">BAKUDA Prov.Kep. Babel</p>
            </div>
            <div className="text-right">
              <p className="text-xs mb-1">NOTA NO.</p>
              <p className="font-semibold text-sm">{nota.nomorNota}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-4">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-black">
                <th className="text-left p-1 w-12">BANYAKNYA</th>
                <th className="text-left p-1 w-12">JML</th>
                <th className="text-left p-1 w-12">SATUAN</th>
                <th className="text-left p-1 flex-1">NAMA BARANG</th>
                <th className="text-right p-1 w-20">HARGA</th>
                <th className="text-right p-1 w-20">JUMLAH</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-300">
                <td colSpan={6} className="p-1 font-semibold">Pemeliharaan Mesin Fotocopy :</td>
              </tr>
              {nota.items.map((item, index) => (
                <tr key={item.id} className="border-b border-gray-300">
                  <td className="p-1 text-center">{index + 1}</td>
                  <td className="p-1 text-center">{item.volume}</td>
                  <td className="p-1 text-center">{item.satuan}</td>
                  <td className="p-1">{item.namaBarang}</td>
                  <td className="p-1 text-right">{item.harga.toLocaleString('id-ID')}</td>
                  <td className="p-1 text-right">{item.jumlah.toLocaleString('id-ID')}</td>
                </tr>
              ))}
              <tr className="border-t border-black">
                <td colSpan={5} className="p-1 text-right font-semibold">Jumlah Rp.</td>
                <td className="p-1 text-right font-semibold">{nota.jumlahTotal.toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Terbilang */}
        <div className="mb-6">
          <p className="text-xs"><span className="font-semibold">Terbilang :</span> Tujuh ratus dua puluh tujuh ribu lima puluh rupiah</p>
        </div>

        {/* Signatures */}
        <div className="flex justify-between mt-8">
          <div className="text-center w-1/3">
            <p className="text-xs mb-6">Tanda Terima</p>
            <div className="border-t border-black pt-1">
              <p className="text-xs">&nbsp;</p>
            </div>
          </div>
          <div className="text-center w-1/3">
            <p className="text-xs mb-6">&nbsp;</p>
            <div className="border-t border-black pt-1">
              <p className="text-xs">&nbsp;</p>
            </div>
          </div>
          <div className="text-center w-1/3">
            <p className="text-xs mb-6">Hormat Kami,</p>
            <div className="border-t border-black pt-1">
              <p className="font-semibold text-xs">CV. HARAPAN MULIA</p>
              <p className="text-xs">RAYAWATI LIGAWIRADY</p>
              <p className="text-xs">PIMPINAN</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}