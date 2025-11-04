'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Search, Edit, Trash2, Eye, FileText, Calendar, Building, User, Printer } from 'lucide-react'
import Layout from '@/components/layout'
import { toast } from '@/hooks/use-toast'

interface SuratTagihan {
  id: string
  nomorSurat: string
  tanggal: string
  pihakKetigaId: string
  pihakKetigaNama: string
  orderId?: string
  orderNomor?: string
  totalTagihan: number
  periodeMulai: string
  periodeSelesai: string
  keterangan: string
  status: 'DRAFT' | 'DIKIRIM' | 'DIBAYAR' | 'DIBATALKAN'
  createdAt: string
  updatedAt: string
}

export default function SuratTagihanPage() {
  const [suratTagihan, setSuratTagihan] = useState<SuratTagihan[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [pihakKetiga, setPihakKetiga] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedSurat, setSelectedSurat] = useState<SuratTagihan | null>(null)
  const [formData, setFormData] = useState({
    nomorSurat: '',
    tanggal: new Date().toISOString().split('T')[0],
    pihakKetigaId: '',
    orderId: '',
    totalTagihan: '',
    periodeMulai: '',
    periodeSelesai: '',
    keterangan: '',
    status: 'DRAFT' as const
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [suratRes, ordersRes, pihakRes] = await Promise.all([
        fetch('/api/surat-tagihan'),
        fetch('/api/order'),
        fetch('/api/master-data/pihak-ketiga')
      ])

      if (suratRes.ok) {
        const suratData = await suratRes.json()
        setSuratTagihan(suratData)
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        setOrders(ordersData)
      }

      if (pihakRes.ok) {
        const pihakData = await pihakRes.json()
        setPihakKetiga(pihakData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast({
        title: 'Error',
        description: 'Gagal memuat data',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateSurat = async () => {
    try {
      const response = await fetch('/api/surat-tagihan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          totalTagihan: parseFloat(formData.totalTagihan) || 0,
          orderId: formData.orderId || null
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Surat Tagihan berhasil dibuat'
        })
        setIsCreateModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal membuat surat tagihan',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error creating surat tagihan:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat membuat surat tagihan',
        variant: 'destructive'
      })
    }
  }

  const handleUpdateSurat = async () => {
    if (!selectedSurat) return

    try {
      const response = await fetch(`/api/surat-tagihan/${selectedSurat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          totalTagihan: parseFloat(formData.totalTagihan) || 0,
          orderId: formData.orderId || null
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Surat Tagihan berhasil diperbarui'
        })
        setIsEditModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal memperbarui surat tagihan',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error updating surat tagihan:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat memperbarui surat tagihan',
        variant: 'destructive'
      })
    }
  }

  const handleDeleteSurat = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus surat tagihan ini?')) return

    try {
      const response = await fetch(`/api/surat-tagihan/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Surat Tagihan berhasil dihapus'
        })
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal menghapus surat tagihan',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error deleting surat tagihan:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat menghapus surat tagihan',
        variant: 'destructive'
      })
    }
  }

  const resetForm = () => {
    setFormData({
      nomorSurat: '',
      tanggal: new Date().toISOString().split('T')[0],
      pihakKetigaId: '',
      orderId: '',
      totalTagihan: '',
      periodeMulai: '',
      periodeSelesai: '',
      keterangan: '',
      status: 'DRAFT'
    })
    setSelectedSurat(null)
  }

  const openEditModal = (surat: SuratTagihan) => {
    setSelectedSurat(surat)
    setFormData({
      nomorSurat: surat.nomorSurat,
      tanggal: surat.tanggal.split('T')[0],
      pihakKetigaId: surat.pihakKetigaId,
      orderId: surat.orderId || '',
      totalTagihan: surat.totalTagihan.toString(),
      periodeMulai: surat.periodeMulai.split('T')[0],
      periodeSelesai: surat.periodeSelesai.split('T')[0],
      keterangan: surat.keterangan,
      status: surat.status
    })
    setIsEditModalOpen(true)
  }

  const openViewModal = (surat: SuratTagihan) => {
    setSelectedSurat(surat)
    setIsViewModalOpen(true)
  }

  const handlePrintSuratTagihan = (surat: SuratTagihan) => {
    const printUrl = `/api/surat-tagihan/pdf/${surat.id}`
    window.open(printUrl, '_blank')
  }

  const filteredSurat = suratTagihan.filter(surat =>
    surat.nomorSurat.toLowerCase().includes(searchTerm.toLowerCase()) ||
    surat.pihakKetigaNama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    surat.orderNomor?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800'
      case 'DIKIRIM': return 'bg-blue-100 text-blue-800'
      case 'DIBAYAR': return 'bg-green-100 text-green-800'
      case 'DIBATALKAN': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount)
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Memuat data...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Surat Tagihan</h1>
            <p className="text-muted-foreground">
              Manajemen dokumen Surat Tagihan
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Buat Surat Tagihan
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Daftar Surat Tagihan</CardTitle>
            <CardDescription>
              Semua dokumen Surat Tagihan yang telah dibuat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari surat tagihan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {filteredSurat.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Belum ada surat tagihan</h3>
                <p className="text-muted-foreground mb-4">
                  Buat surat tagihan pertama Anda untuk memulai
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Buat Surat Tagihan
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nomor Surat</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Pihak Ketiga</TableHead>
                      <TableHead>Order Terkait</TableHead>
                      <TableHead>Total Tagihan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSurat.map((surat) => (
                      <TableRow key={surat.id}>
                        <TableCell className="font-medium">{surat.nomorSurat}</TableCell>
                        <TableCell>{new Date(surat.tanggal).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{surat.pihakKetigaNama || '-'}</TableCell>
                        <TableCell>{surat.orderNomor || '-'}</TableCell>
                        <TableCell>{formatCurrency(surat.totalTagihan)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(surat.status)}>
                            {surat.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => openViewModal(surat)}
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => openEditModal(surat)}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintSuratTagihan(surat)}
                              title="Print"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeleteSurat(surat.id)}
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
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Modal */}
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Buat Surat Tagihan Baru</DialogTitle>
              <DialogDescription>
                Isi formulir untuk membuat Surat Tagihan baru
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nomorSurat">Nomor Surat *</Label>
                  <Input
                    id="nomorSurat"
                    value={formData.nomorSurat}
                    onChange={(e) => setFormData({ ...formData, nomorSurat: e.target.value })}
                    placeholder="Contoh: ST/001/2024"
                  />
                </div>
                <div>
                  <Label htmlFor="tanggal">Tanggal *</Label>
                  <Input
                    id="tanggal"
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pihakKetigaId">Pihak Ketiga *</Label>
                <Select value={formData.pihakKetigaId} onValueChange={(value) => setFormData({ ...formData, pihakKetigaId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pihak ketiga" />
                  </SelectTrigger>
                  <SelectContent>
                    {pihakKetiga.map((pihak) => (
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

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="totalTagihan">Total Tagihan *</Label>
                  <Input
                    id="totalTagihan"
                    type="number"
                    value={formData.totalTagihan}
                    onChange={(e) => setFormData({ ...formData, totalTagihan: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="periodeMulai">Periode Mulai *</Label>
                  <Input
                    id="periodeMulai"
                    type="date"
                    value={formData.periodeMulai}
                    onChange={(e) => setFormData({ ...formData, periodeMulai: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="periodeSelesai">Periode Selesai *</Label>
                  <Input
                    id="periodeSelesai"
                    type="date"
                    value={formData.periodeSelesai}
                    onChange={(e) => setFormData({ ...formData, periodeSelesai: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="DIKIRIM">Dikirim</SelectItem>
                    <SelectItem value="DIBAYAR">Dibayar</SelectItem>
                    <SelectItem value="DIBATALKAN">Dibatalkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="keterangan">Keterangan</Label>
                <Textarea
                  id="keterangan"
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Masukkan keterangan tambahan"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleCreateSurat}>
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Surat Tagihan</DialogTitle>
              <DialogDescription>
                Informasi lengkap dokumen Surat Tagihan
              </DialogDescription>
            </DialogHeader>
            {selectedSurat && (
              <ScrollArea className="max-h-[70vh]">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <FileText className="mr-2 h-4 w-4" />
                          Informasi Surat
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">Nomor Surat</Label>
                          <p className="font-medium">{selectedSurat.nomorSurat}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Tanggal</Label>
                          <p className="font-medium">{new Date(selectedSurat.tanggal).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Status</Label>
                          <Badge className={getStatusColor(selectedSurat.status)}>
                            {selectedSurat.status}
                          </Badge>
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
                          <p className="font-medium">{selectedSurat.pihakKetigaNama || '-'}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Order Terkait</Label>
                          <p className="font-medium">{selectedSurat.orderNomor || '-'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Informasi Tagihan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label className="text-xs text-slate-500">Total Tagihan</Label>
                          <p className="font-medium text-lg">{formatCurrency(selectedSurat.totalTagihan)}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Periode Mulai</Label>
                          <p className="font-medium">{new Date(selectedSurat.periodeMulai).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Periode Selesai</Label>
                          <p className="font-medium">{new Date(selectedSurat.periodeSelesai).toLocaleDateString('id-ID')}</p>
                        </div>
                      </div>
                      {selectedSurat.keterangan && (
                        <div>
                          <Label className="text-xs text-slate-500">Keterangan</Label>
                          <p className="text-sm text-slate-700 whitespace-pre-wrap">
                            {selectedSurat.keterangan}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
                    <div>
                      <Label>Dibuat pada</Label>
                      <p>{new Date(selectedSurat.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <Label>Diupdate pada</Label>
                      <p>{new Date(selectedSurat.updatedAt).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            )}
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                Tutup
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Surat Tagihan</DialogTitle>
              <DialogDescription>
                Perbarui informasi Surat Tagihan
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editNomorSurat">Nomor Surat *</Label>
                  <Input
                    id="editNomorSurat"
                    value={formData.nomorSurat}
                    onChange={(e) => setFormData({ ...formData, nomorSurat: e.target.value })}
                    placeholder="Contoh: ST/001/2024"
                  />
                </div>
                <div>
                  <Label htmlFor="editTanggal">Tanggal *</Label>
                  <Input
                    id="editTanggal"
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="editPihakKetigaId">Pihak Ketiga *</Label>
                <Select value={formData.pihakKetigaId} onValueChange={(value) => setFormData({ ...formData, pihakKetigaId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pihak ketiga" />
                  </SelectTrigger>
                  <SelectContent>
                    {pihakKetiga.map((pihak) => (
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

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="editTotalTagihan">Total Tagihan *</Label>
                  <Input
                    id="editTotalTagihan"
                    type="number"
                    value={formData.totalTagihan}
                    onChange={(e) => setFormData({ ...formData, totalTagihan: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="editPeriodeMulai">Periode Mulai *</Label>
                  <Input
                    id="editPeriodeMulai"
                    type="date"
                    value={formData.periodeMulai}
                    onChange={(e) => setFormData({ ...formData, periodeMulai: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="editPeriodeSelesai">Periode Selesai *</Label>
                  <Input
                    id="editPeriodeSelesai"
                    type="date"
                    value={formData.periodeSelesai}
                    onChange={(e) => setFormData({ ...formData, periodeSelesai: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="editStatus">Status</Label>
                <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="DIKIRIM">Dikirim</SelectItem>
                    <SelectItem value="DIBAYAR">Dibayar</SelectItem>
                    <SelectItem value="DIBATALKAN">Dibatalkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="editKeterangan">Keterangan</Label>
                <Textarea
                  id="editKeterangan"
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Masukkan keterangan tambahan"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleUpdateSurat}>
                Perbarui
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}