'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  Eye, 
  Edit, 
  Trash2,
  Calendar,
  Building,
  User,
  FileCheck,
  AlertCircle,
  CheckCircle,
  Clock,
  Printer
} from 'lucide-react'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface BASTB {
  id: string
  nomorBastb: string
  tanggal: string
  orderNomor: string
  pihak1: {
    nama: string
    jabatan: string
    alamat: string
    perusahaan: string
  }
  pihak2: {
    nama: string
    nip: string
    jabatan: string
    alamat: string
  }
  items: Array<{
    id: string
    namaBarang: string
    volume: number
    satuan: string
    hargaSatuan: number
    jumlah: number
    keterangan: string
  }>
  total: number
  terbilang: string
  keteranganPajak: string
  status: 'draft' | 'completed' | 'verified'
  createdAt: string
}

interface Order {
  id: string
  nomorOrder: string
  tanggal: string
  pihakKetiga: {
    nama: string
    alamat: string
  }
  items: Array<{
    namaBarang: string
    volume: number
    satuan: string
    hargaSatuan: number
    jumlah: number
  }>
  total: number
  status: string
}

export default function BASTBPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [bastbList, setBastbList] = useState<BASTB[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedBASTB, setSelectedBASTB] = useState<BASTB | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    orderId: '',
    keteranganPajak: '*Harga sudah termasuk pajak'
  })

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      loadData()
    }
  }, [user, isLoading, router])

  const loadData = async () => {
    try {
      setIsLoadingData(true)
      const [bastbResponse, ordersResponse] = await Promise.all([
        fetch('/api/bastb'),
        fetch('/api/order')
      ])

      if (bastbResponse.ok) {
        const bastbData = await bastbResponse.json()
        setBastbList(bastbData)
      }

      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json()
        setOrders(ordersData.filter((order: Order) => order.status === 'completed'))
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleCreateBASTB = async () => {
    if (!formData.orderId) {
      alert('Pilih order terlebih dahulu')
      return
    }

    try {
      const response = await fetch('/api/bastb', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const newBASTB = await response.json()
        setBastbList([newBASTB, ...bastbList])
        setIsCreateDialogOpen(false)
        setFormData({
          tanggal: new Date().toISOString().split('T')[0],
          orderId: '',
          keteranganPajak: '*Harga sudah termasuk pajak'
        })
        setSelectedOrder(null)
        alert('BASTB berhasil dibuat!')
      } else {
        const error = await response.json()
        alert('Gagal membuat BASTB: ' + error.message)
      }
    } catch (error) {
      console.error('Error creating BASTB:', error)
      alert('Terjadi kesalahan saat membuat BASTB')
    }
  }

  const handlePrintPDF = async (bastbId: string) => {
    try {
      // Open PDF in new tab for viewing (no auto print)
      const printWindow = window.open(`/api/bastb/pdf/${bastbId}`, '_blank')
      if (!printWindow) {
        alert('Pop-up diblokir. Silakan izinkan pop-up untuk fitur view PDF.')
        return
      }
      
      // Focus on the new tab
      printWindow.focus()
      
    } catch (error) {
      console.error('Error opening PDF:', error)
      alert('Terjadi kesalahan saat membuka PDF. Silakan coba lagi atau gunakan tombol Download.')
    }
  }

  const handleEditBASTB = (bastb: BASTB) => {
    setSelectedBASTB(bastb)
    setFormData({
      tanggal: bastb.tanggal,
      orderId: bastb.orderId || '',
      keteranganPajak: bastb.keteranganPajak || '*Harga sudah termasuk pajak'
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateBASTB = async () => {
    if (!selectedBASTB || !formData.orderId) {
      alert('Data tidak lengkap')
      return
    }

    try {
      const response = await fetch(`/api/bastb/${selectedBASTB.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const updatedBASTB = await response.json()
        setBastbList(bastbList.map(bastb => 
          bastb.id === selectedBASTB.id ? updatedBASTB : bastb
        ))
        setIsEditDialogOpen(false)
        setSelectedBASTB(null)
        setFormData({
          tanggal: new Date().toISOString().split('T')[0],
          orderId: '',
          keteranganPajak: '*Harga sudah termasuk pajak'
        })
        setSelectedOrder(null)
        alert('BASTB berhasil diperbarui!')
      } else {
        const error = await response.json()
        alert('Gagal memperbarui BASTB: ' + error.message)
      }
    } catch (error) {
      console.error('Error updating BASTB:', error)
      alert('Terjadi kesalahan saat memperbarui BASTB')
    }
  }

  const handleDeleteBASTB = async (bastbId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus BASTB ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/bastb/${bastbId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setBastbList(bastbList.filter(bastb => bastb.id !== bastbId))
        alert('BASTB berhasil dihapus!')
      } else {
        const error = await response.json()
        alert('Gagal menghapus BASTB: ' + (error.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error deleting BASTB:', error)
      alert('Terjadi kesalahan saat menghapus BASTB')
    }
  }

  const handleDownloadPDF = async (bastbId: string) => {
    try {
      // Use the correct PDF API that generates actual PDF
      const response = await fetch(`/api/bastb/pdf/${bastbId}`, {
        method: 'GET'
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        
        // Create download link
        const a = document.createElement('a')
        a.href = url
        a.download = `BASTB-${bastbId}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        const error = await response.json()
        alert('Gagal generate PDF: ' + (error.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error downloading PDF:', error)
      alert('Terjadi kesalahan saat download PDF')
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="bg-gray-100 text-gray-800"><Clock className="w-3 h-3 mr-1" />Draft</Badge>
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Selesai</Badge>
      case 'verified':
        return <Badge variant="default" className="bg-blue-100 text-blue-800"><FileCheck className="w-3 h-3 mr-1" />Terverifikasi</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const filteredBASTB = bastbList.filter(bastb =>
    bastb.nomorBastb.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bastb.orderNomor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bastb.pihak1.nama.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading || isLoadingData) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat data BASTB...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">BASTB</h1>
              <p className="text-gray-600">Berita Acara Serah Terima Barang</p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Buat BASTB Baru
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Buat BASTB Baru</DialogTitle>
                    <DialogDescription>
                      Buat Berita Acara Serah Terima Barang dari order yang sudah selesai
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="tanggal">Tanggal</Label>
                      <Input
                        id="tanggal"
                        type="date"
                        value={formData.tanggal}
                        onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="order">Pilih Order</Label>
                      <Select
                        value={formData.orderId}
                        onValueChange={(value) => {
                          setFormData({ ...formData, orderId: value })
                          const order = orders.find(o => o.id === value)
                          setSelectedOrder(order || null)
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih order yang sudah selesai" />
                        </SelectTrigger>
                        <SelectContent>
                          {orders.map((order) => (
                            <SelectItem key={order.id} value={order.id}>
                              {order.nomorOrder} - {order.pihakKetiga.nama} - {formatCurrency(order.total)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {selectedOrder && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Detail Order</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <p><strong>Nomor:</strong> {selectedOrder.nomorOrder}</p>
                            <p><strong>Tanggal:</strong> {formatDate(selectedOrder.tanggal)}</p>
                            <p><strong>Pihak Ketiga:</strong> {selectedOrder.pihakKetiga.nama}</p>
                            <p><strong>Alamat:</strong> {selectedOrder.pihakKetiga.alamat}</p>
                            <p><strong>Total:</strong> {formatCurrency(selectedOrder.total)}</p>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    <div>
                      <Label htmlFor="keteranganPajak">Keterangan Pajak</Label>
                      <Input
                        id="keteranganPajak"
                        value={formData.keteranganPajak}
                        onChange={(e) => setFormData({ ...formData, keteranganPajak: e.target.value })}
                        placeholder="*Harga sudah termasuk pajak"
                      />
                    </div>
                    <div className="flex justify-end space-x-3">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Batal
                      </Button>
                      <Button onClick={handleCreateBASTB} disabled={!formData.orderId}>
                        Buat BASTB
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari berdasarkan nomor BASTB, order, atau pihak ketiga..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* BASTB List */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar BASTB</CardTitle>
            <CardDescription>
              Total {filteredBASTB.length} BASTB
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nomor BASTB</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Pihak Pertama</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBASTB.length > 0 ? (
                    filteredBASTB.map((bastb) => (
                      <TableRow key={bastb.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{bastb.nomorBastb}</TableCell>
                        <TableCell>{formatDate(bastb.tanggal)}</TableCell>
                        <TableCell>{bastb.orderNomor}</TableCell>
                        <TableCell>{bastb.pihak1.nama}</TableCell>
                        <TableCell>{formatCurrency(bastb.total)}</TableCell>
                        <TableCell>{getStatusBadge(bastb.status)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedBASTB(bastb)
                                setIsViewDialogOpen(true)
                              }}
                              title="View Detail"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditBASTB(bastb)}
                              title="Edit BASTB"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintPDF(bastb.id)}
                              title="View PDF BASTB"
                            >
                              <Printer className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteBASTB(bastb.id)}
                              title="Delete BASTB"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center">
                          <FileText className="w-12 h-12 text-gray-400 mb-4" />
                          <p className="text-gray-600">Belum ada data BASTB</p>
                          <p className="text-sm text-gray-500 mt-2">
                            Buat BASTB baru dari order yang sudah selesai
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* View BASTB Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail BASTB</DialogTitle>
              <DialogDescription>
                Berita Acara Serah Terima Barang
              </DialogDescription>
            </DialogHeader>
            {selectedBASTB && (
              <div className="space-y-6">
                {/* Header */}
                <div className="text-center">
                  <h2 className="text-xl font-bold mb-2">BERITA ACARA SERAH TERIMA BARANG</h2>
                  <p className="font-medium">NOMOR : {selectedBASTB.nomorBastb}</p>
                </div>

                {/* Date and Parties */}
                <div className="space-y-4">
                  <p>
                    Pada hari ini {new Date(selectedBASTB.tanggal).toLocaleDateString('id-ID', { weekday: 'long' })} tanggal {new Date(selectedBASTB.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}, yang bertandatangan di bawah ini:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-bold mb-2">Disebut PIHAK PERTAMA</h3>
                      <div className="space-y-1 text-sm">
                        <p><strong>Nama:</strong> {selectedBASTB.pihak1.nama}</p>
                        <p><strong>Jabatan:</strong> {selectedBASTB.pihak1.jabatan}</p>
                        <p><strong>Alamat:</strong> {selectedBASTB.pihak1.alamat}</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold mb-2">Disebut PIHAK KEDUA</h3>
                      <div className="space-y-1 text-sm">
                        <p><strong>Nama:</strong> {selectedBASTB.pihak2.nama}</p>
                        <p><strong>NIP:</strong> {selectedBASTB.pihak2.nip}</p>
                        <p><strong>Jabatan:</strong> {selectedBASTB.pihak2.jabatan}</p>
                        <p><strong>Alamat:</strong> {selectedBASTB.pihak2.alamat}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Reference */}
                <div>
                  <p>
                    Berdasarkan Order No. {selectedBASTB.orderNomor} tanggal {formatDate(selectedBASTB.tanggal)} oleh PIHAK PERTAMA telah menyerahkan DALAM KEADAAN BAIK DAN CUKUP kepada PIHAK KEDUA barang-barang sebagai berikut:
                  </p>
                </div>

                {/* Items Table */}
                <div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">No</TableHead>
                        <TableHead>Nama Barang/Jasa</TableHead>
                        <TableHead className="w-20 text-center">Volume</TableHead>
                        <TableHead className="w-20 text-center">Satuan</TableHead>
                        <TableHead className="w-24 text-right">Harga Satuan</TableHead>
                        <TableHead className="w-24 text-right">Jumlah</TableHead>
                        <TableHead>Keterangan</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedBASTB.items.map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell className="text-center">{index + 1}.</TableCell>
                          <TableCell>{item.namaBarang}</TableCell>
                          <TableCell className="text-center">{item.volume}</TableCell>
                          <TableCell className="text-center">{item.satuan}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.hargaSatuan)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.jumlah)}</TableCell>
                          <TableCell>{item.keterangan}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={4} className="text-right font-bold">JUMLAH (Rp.)</TableCell>
                        <TableCell className="text-right font-bold">{formatCurrency(selectedBASTB.total)}</TableCell>
                        <TableCell colSpan={2}></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {/* Footer */}
                <div className="space-y-2">
                  <p className="text-sm italic">{selectedBASTB.keteranganPajak}</p>
                  <p className="font-medium">Terbilang: {selectedBASTB.terbilang}</p>
                  <p>Demikian Berita Acara Penyerahan Barang ini dibuat, untuk digunakan sebagaimana mestinya.</p>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                    Tutup
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handlePrintPDF(selectedBASTB.id)}
                    className="flex items-center"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    View PDF
                  </Button>
                  <Button onClick={() => handleDownloadPDF(selectedBASTB.id)}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit BASTB Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit BASTB</DialogTitle>
              <DialogDescription>
                Edit Berita Acara Serah Terima Barang
              </DialogDescription>
            </DialogHeader>
            {selectedBASTB && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-tanggal">Tanggal</Label>
                  <Input
                    id="edit-tanggal"
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-order">Pilih Order</Label>
                  <Select
                    value={formData.orderId}
                    onValueChange={(value) => {
                      setFormData({ ...formData, orderId: value })
                      const order = orders.find(o => o.id === value)
                      setSelectedOrder(order || null)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih order yang sudah selesai" />
                    </SelectTrigger>
                    <SelectContent>
                      {orders.map((order) => (
                        <SelectItem key={order.id} value={order.id}>
                          {order.nomorOrder} - {order.pihakKetiga.nama} - {formatCurrency(order.total)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedOrder && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Detail Order</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <p><strong>Nomor:</strong> {selectedOrder.nomorOrder}</p>
                        <p><strong>Tanggal:</strong> {formatDate(selectedOrder.tanggal)}</p>
                        <p><strong>Pihak Ketiga:</strong> {selectedOrder.pihakKetiga.nama}</p>
                        <p><strong>Alamat:</strong> {selectedOrder.pihakKetiga.alamat}</p>
                        <p><strong>Total:</strong> {formatCurrency(selectedOrder.total)}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                <div>
                  <Label htmlFor="edit-keteranganPajak">Keterangan Pajak</Label>
                  <Input
                    id="edit-keteranganPajak"
                    value={formData.keteranganPajak}
                    onChange={(e) => setFormData({ ...formData, keteranganPajak: e.target.value })}
                    placeholder="*Harga sudah termasuk pajak"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button onClick={handleUpdateBASTB} disabled={!formData.orderId}>
                    Update BASTB
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}