'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Search, Eye, Edit, Trash2, FileText, Calendar, User, Building, Receipt, Printer } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface Nota {
  id: string
  tanggal: string
  nomorNota: string
  pihakKetigaId: string
  pihakKetigaNama?: string
  rincianBarang: string
  jumlahTotal: number
  orderId?: string
  orderNomor?: string
  filePath?: string
  createdAt: string
  updatedAt: string
}

export default function NotaPasarPage() {
  const { user, isLoading } = useAuth()
  const [notaList, setNotaList] = useState<Nota[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedNota, setSelectedNota] = useState<Nota | null>(null)
  const [formData, setFormData] = useState({
    tanggal: '',
    nomorNota: '',
    pihakKetigaId: '',
    rincianBarang: '',
    jumlahTotal: 0,
    orderId: ''
  })
  const [orders, setOrders] = useState([])
  const [pihakKetigaList, setPihakKetigaList] = useState([])

  useEffect(() => {
    if (!isLoading && user) {
      fetchNota()
      fetchOrders()
      fetchPihakKetiga()
    }
  }, [user, isLoading])

  const fetchNota = async () => {
    try {
      const response = await fetch('/api/nota')
      if (response.ok) {
        const data = await response.json()
        setNotaList(data)
      }
    } catch (error) {
      console.error('Error fetching nota:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/order')
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  const fetchPihakKetiga = async () => {
    try {
      const response = await fetch('/api/master-data/pihak-ketiga')
      if (response.ok) {
        const data = await response.json()
        setPihakKetigaList(data)
      }
    } catch (error) {
      console.error('Error fetching pihak ketiga:', error)
    }
  }

  const handleCreateNota = async () => {
    try {
      const response = await fetch('/api/nota', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        fetchNota()
        setIsCreateModalOpen(false)
        setFormData({
          tanggal: '',
          nomorNota: '',
          pihakKetigaId: '',
          rincianBarang: '',
          jumlahTotal: 0,
          orderId: ''
        })
      }
    } catch (error) {
      console.error('Error creating nota:', error)
    }
  }

  const handleEditNota = (nota: Nota) => {
    setSelectedNota(nota)
    setFormData({
      tanggal: nota.tanggal,
      nomorNota: nota.nomorNota,
      pihakKetigaId: nota.pihakKetigaId,
      rincianBarang: nota.rincianBarang,
      jumlahTotal: nota.jumlahTotal,
      orderId: nota.orderId || ''
    })
    setIsEditModalOpen(true)
  }

  const handleUpdateNota = async () => {
    if (!selectedNota) return

    try {
      const response = await fetch(`/api/nota/${selectedNota.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        fetchNota()
        setIsEditModalOpen(false)
        setSelectedNota(null)
        setFormData({
          tanggal: '',
          nomorNota: '',
          pihakKetigaId: '',
          rincianBarang: '',
          jumlahTotal: 0,
          orderId: ''
        })
      }
    } catch (error) {
      console.error('Error updating nota:', error)
    }
  }

  const handleDeleteNota = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus nota ini?')) return

    try {
      const response = await fetch(`/api/nota/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchNota()
      }
    } catch (error) {
      console.error('Error deleting nota:', error)
    }
  }

  const handleViewNota = (nota: Nota) => {
    setSelectedNota(nota)
    setIsViewModalOpen(true)
  }

  const handlePrintNota = (nota: Nota) => {
    const printUrl = `/api/nota/pdf/${nota.id}`
    window.open(printUrl, '_blank')
  }

  const filteredNota = notaList.filter(nota =>
    nota.nomorNota.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nota.rincianBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nota.pihakKetigaNama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nota.orderNomor?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectedOrder = orders.find((order: any) => order.id === formData.orderId && formData.orderId !== "")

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

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Nota Pasar</h1>
            <p className="text-slate-600 mt-2">Kelola dokumen Nota Pasar untuk pembelian barang</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Buat Nota
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Buat Nota Baru</DialogTitle>
                <DialogDescription>
                  Buat dokumen Nota Pasar baru
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[80vh]">
                <div className="space-y-4 p-1">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="nomorNota">Nomor Nota</Label>
                      <Input
                        id="nomorNota"
                        value={formData.nomorNota}
                        onChange={(e) => setFormData({ ...formData, nomorNota: e.target.value })}
                        placeholder="Contoh: NT/001/2024"
                      />
                    </div>
                    <div>
                      <Label htmlFor="tanggal">Tanggal</Label>
                      <Input
                        id="tanggal"
                        type="date"
                        value={formData.tanggal}
                        onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="pihakKetigaId">Pihak Ketiga</Label>
                    <Select value={formData.pihakKetigaId} onValueChange={(value) => setFormData({ ...formData, pihakKetigaId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih pihak ketiga" />
                      </SelectTrigger>
                      <SelectContent>
                        {pihakKetigaList.map((pihak: any) => (
                          <SelectItem key={pihak.id} value={pihak.id}>
                            {pihak.namaPerusahaan}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="orderId">Order Terkait (Opsional)</Label>
                    <Select value={formData.orderId || "none"} onValueChange={(value) => setFormData({ ...formData, orderId: value === "none" ? "" : value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih order terkait" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Tidak ada order terkait</SelectItem>
                        {orders.map((order: any) => (
                          <SelectItem key={order.id} value={order.id}>
                            {order.nomorOrder} - {order.pihakKetigaNama}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedOrder && (
                    <Card className="bg-slate-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Detail Order</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Nomor Order:</span>
                          <span className="font-medium">{selectedOrder.nomorOrder}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Pihak Ketiga:</span>
                          <span className="font-medium">{selectedOrder.pihakKetigaNama}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Nilai:</span>
                          <span className="font-medium">{formatCurrency(selectedOrder.jumlahHargaSetelahPajak)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  <div>
                    <Label htmlFor="rincianBarang">Rincian Barang</Label>
                    <Textarea
                      id="rincianBarang"
                      value={formData.rincianBarang}
                      onChange={(e) => setFormData({ ...formData, rincianBarang: e.target.value })}
                      placeholder="Masukkan rincian barang yang dibeli"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="jumlahTotal">Jumlah Total</Label>
                    <Input
                      id="jumlahTotal"
                      type="number"
                      value={formData.jumlahTotal}
                      onChange={(e) => setFormData({ ...formData, jumlahTotal: parseFloat(e.target.value) || 0 })}
                      placeholder="Masukkan jumlah total"
                    />
                  </div>
                </div>
              </ScrollArea>
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Batal
                </Button>
                <Button onClick={handleCreateNota}>
                  Simpan Nota
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Daftar Nota Pasar</CardTitle>
            <CardDescription>
              Semua dokumen Nota Pasar yang telah dibuat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Cari nota..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">Memuat data...</div>
            ) : filteredNota.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                {searchTerm ? 'Tidak ada nota yang ditemukan' : 'Belum ada nota yang dibuat'}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nomor Nota</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Pihak Ketiga</TableHead>
                    <TableHead>Rincian Barang</TableHead>
                    <TableHead>Jumlah Total</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredNota.map((nota) => (
                    <TableRow key={nota.id}>
                      <TableCell className="font-medium">{nota.nomorNota}</TableCell>
                      <TableCell>{new Date(nota.tanggal).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell>{nota.pihakKetigaNama || '-'}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={nota.rincianBarang}>
                          {nota.rincianBarang || '-'}
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(nota.jumlahTotal)}</TableCell>
                      <TableCell>{nota.orderNomor || '-'}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewNota(nota)}
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditNota(nota)}
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePrintNota(nota)}
                            title="Print"
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteNota(nota.id)}
                            title="Delete"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Nota Pasar</DialogTitle>
              <DialogDescription>
                Informasi lengkap dokumen Nota Pasar
              </DialogDescription>
            </DialogHeader>
            {selectedNota && (
              <ScrollArea className="max-h-[70vh]">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Receipt className="mr-2 h-4 w-4" />
                          Informasi Dokumen
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">Nomor Nota</Label>
                          <p className="font-medium">{selectedNota.nomorNota}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Tanggal</Label>
                          <p className="font-medium">{new Date(selectedNota.tanggal).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Jumlah Total</Label>
                          <p className="font-medium">{formatCurrency(selectedNota.jumlahTotal)}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Building className="mr-2 h-4 w-4" />
                          Informasi Pihak Ketiga
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">Pihak Ketiga</Label>
                          <p className="font-medium">{selectedNota.pihakKetigaNama || '-'}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Order Terkait</Label>
                          <p className="font-medium">{selectedNota.orderNomor || '-'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Rincian Barang</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">
                        {selectedNota.rincianBarang || 'Tidak ada rincian barang'}
                      </p>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
                    <div>
                      <Label>Dibuat pada</Label>
                      <p>{new Date(selectedNota.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <Label>Diupdate pada</Label>
                      <p>{new Date(selectedNota.updatedAt).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            )}
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                Tutup
              </Button>
              <Button>
                <FileText className="mr-2 h-4 w-4" />
                Cetak Nota
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Nota</DialogTitle>
              <DialogDescription>
                Edit dokumen Nota Pasar
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[80vh]">
              <div className="space-y-4 p-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editNomorNota">Nomor Nota</Label>
                    <Input
                      id="editNomorNota"
                      value={formData.nomorNota}
                      onChange={(e) => setFormData({ ...formData, nomorNota: e.target.value })}
                      placeholder="Contoh: NT/001/2024"
                    />
                  </div>
                  <div>
                    <Label htmlFor="editTanggal">Tanggal</Label>
                    <Input
                      id="editTanggal"
                      type="date"
                      value={formData.tanggal}
                      onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="editPihakKetigaId">Pihak Ketiga</Label>
                  <Select value={formData.pihakKetigaId} onValueChange={(value) => setFormData({ ...formData, pihakKetigaId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih pihak ketiga" />
                    </SelectTrigger>
                    <SelectContent>
                      {pihakKetigaList.map((pihak: any) => (
                        <SelectItem key={pihak.id} value={pihak.id}>
                          {pihak.namaPerusahaan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="editOrderId">Order Terkait (Opsional)</Label>
                  <Select value={formData.orderId || "none"} onValueChange={(value) => setFormData({ ...formData, orderId: value === "none" ? "" : value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih order terkait" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak ada order terkait</SelectItem>
                      {orders.map((order: any) => (
                        <SelectItem key={order.id} value={order.id}>
                          {order.nomorOrder} - {order.pihakKetigaNama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedOrder && (
                  <Card className="bg-slate-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Detail Order</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Nomor Order:</span>
                        <span className="font-medium">{selectedOrder.nomorOrder}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Pihak Ketiga:</span>
                        <span className="font-medium">{selectedOrder.pihakKetigaNama}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Nilai:</span>
                        <span className="font-medium">{formatCurrency(selectedOrder.jumlahHargaSetelahPajak)}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                <div>
                  <Label htmlFor="editRincianBarang">Rincian Barang</Label>
                  <Textarea
                    id="editRincianBarang"
                    value={formData.rincianBarang}
                    onChange={(e) => setFormData({ ...formData, rincianBarang: e.target.value })}
                    placeholder="Masukkan rincian barang yang dibeli"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="editJumlahTotal">Jumlah Total</Label>
                  <Input
                    id="editJumlahTotal"
                    type="number"
                    value={formData.jumlahTotal}
                    onChange={(e) => setFormData({ ...formData, jumlahTotal: parseFloat(e.target.value) || 0 })}
                    placeholder="Masukkan jumlah total"
                  />
                </div>
              </div>
            </ScrollArea>
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleUpdateNota}>
                Update Nota
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}