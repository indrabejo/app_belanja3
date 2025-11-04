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
import { Plus, Search, Edit, Trash2, Eye, FileText, Calendar, Building, DollarSign, Receipt, Upload, Printer } from 'lucide-react'
import Layout from '@/components/layout'
import { toast } from '@/hooks/use-toast'

interface Kuitansi {
  id: string
  nomorKuitansi: string
  tanggal: string
  spbyId: string
  spbyNomor?: string
  uraian: string
  jumlah: number
  diterimaDari: string
  untukPembayaran: string
  pihakKetigaId: string
  pihakKetigaNama: string
  filePath?: string
  createdAt: string
  updatedAt: string
}

export default function KuitansiPage() {
  const [kuitansi, setKuitansi] = useState<Kuitansi[]>([])
  const [spby, setSpby] = useState<any[]>([])
  const [pihakKetiga, setPihakKetiga] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [selectedKuitansi, setSelectedKuitansi] = useState<Kuitansi | null>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState({
    nomorKuitansi: '',
    tanggal: new Date().toISOString().split('T')[0],
    spbyId: '',
    uraian: '',
    jumlah: '',
    diterimaDari: '',
    untukPembayaran: '',
    pihakKetigaId: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [kuitansiRes, spbyRes, pihakRes] = await Promise.all([
        fetch('/api/kuitansi'),
        fetch('/api/spby'),
        fetch('/api/master-data/pihak-ketiga')
      ])

      if (kuitansiRes.ok) {
        const kuitansiData = await kuitansiRes.json()
        setKuitansi(kuitansiData)
      }

      if (spbyRes.ok) {
        const spbyData = await spbyRes.json()
        setSpby(spbyData)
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

  const handleCreateKuitansi = async () => {
    try {
      const response = await fetch('/api/kuitansi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          jumlah: parseFloat(formData.jumlah) || 0
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Kuitansi berhasil dibuat'
        })
        setIsCreateModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal membuat kuitansi',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error creating kuitansi:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat membuat kuitansi',
        variant: 'destructive'
      })
    }
  }

  const handleUpdateKuitansi = async () => {
    if (!selectedKuitansi) return

    try {
      const response = await fetch(`/api/kuitansi/${selectedKuitansi.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          jumlah: parseFloat(formData.jumlah) || 0
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Kuitansi berhasil diperbarui'
        })
        setIsEditModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal memperbarui kuitansi',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error updating kuitansi:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat memperbarui kuitansi',
        variant: 'destructive'
      })
    }
  }

  const handleDeleteKuitansi = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kuitansi ini?')) return

    try {
      const response = await fetch(`/api/kuitansi/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Kuitansi berhasil dihapus'
        })
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal menghapus kuitansi',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error deleting kuitansi:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat menghapus kuitansi',
        variant: 'destructive'
      })
    }
  }

  const handleFileUpload = async () => {
    if (!uploadFile || !selectedKuitansi) {
      toast({
        title: 'Error',
        description: 'Pilih file terlebih dahulu',
        variant: 'destructive'
      })
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', uploadFile)
      formData.append('kuitansiId', selectedKuitansi.id)

      const response = await fetch('/api/kuitansi/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'File berhasil diunggah'
        })
        setIsUploadModalOpen(false)
        setUploadFile(null)
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal mengunggah file',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error uploading file:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat mengunggah file',
        variant: 'destructive'
      })
    } finally {
      setIsUploading(false)
    }
  }

  const openUploadModal = (kuitansi: Kuitansi) => {
    setSelectedKuitansi(kuitansi)
    setIsUploadModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      nomorKuitansi: '',
      tanggal: new Date().toISOString().split('T')[0],
      spbyId: '',
      uraian: '',
      jumlah: '',
      diterimaDari: '',
      untukPembayaran: '',
      pihakKetigaId: ''
    })
    setSelectedKuitansi(null)
  }

  const openEditModal = (kuitansi: Kuitansi) => {
    setSelectedKuitansi(kuitansi)
    setFormData({
      nomorKuitansi: kuitansi.nomorKuitansi,
      tanggal: kuitansi.tanggal.split('T')[0],
      spbyId: kuitansi.spbyId,
      uraian: kuitansi.uraian,
      jumlah: kuitansi.jumlah.toString(),
      diterimaDari: kuitansi.diterimaDari,
      untukPembayaran: kuitansi.untukPembayaran,
      pihakKetigaId: kuitansi.pihakKetigaId
    })
    setIsEditModalOpen(true)
  }

  const openViewModal = (kuitansi: Kuitansi) => {
    setSelectedKuitansi(kuitansi)
    setIsViewModalOpen(true)
  }

  const handlePrintKuitansi = (kuitansi: Kuitansi) => {
    const printUrl = `/api/kuitansi/pdf-simple/${kuitansi.id}`
    window.open(printUrl, '_blank')
  }

  const filteredKuitansi = kuitansi.filter(item =>
    item.nomorKuitansi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.pihakKetigaNama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.spbyNomor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.diterimaDari?.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
            <h1 className="text-3xl font-bold tracking-tight">Kuitansi</h1>
            <p className="text-muted-foreground">
              Manajemen dokumen Kuitansi
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Buat Kuitansi
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Daftar Kuitansi</CardTitle>
            <CardDescription>
              Semua dokumen Kuitansi yang telah dibuat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari kuitansi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {filteredKuitansi.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Belum ada kuitansi</h3>
                <p className="text-muted-foreground mb-4">
                  Buat kuitansi pertama Anda untuk memulai
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Buat Kuitansi
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nomor Kuitansi</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>SPBy</TableHead>
                      <TableHead>Pihak Ketiga</TableHead>
                      <TableHead>Diterima Dari</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Status File</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredKuitansi.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.nomorKuitansi}</TableCell>
                        <TableCell>{new Date(item.tanggal).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{item.spbyNomor || '-'}</TableCell>
                        <TableCell>{item.pihakKetigaNama || '-'}</TableCell>
                        <TableCell>{item.diterimaDari || '-'}</TableCell>
                        <TableCell>{formatCurrency(item.jumlah)}</TableCell>
                        <TableCell>
                          {item.filePath ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              Ada File
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-500">
                              Belum Upload
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => openViewModal(item)}
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => openEditModal(item)}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintKuitansi(item)}
                              title="Print"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => openUploadModal(item)}
                              title="Upload File"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeleteKuitansi(item.id)}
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
              <DialogTitle>Buat Kuitansi Baru</DialogTitle>
              <DialogDescription>
                Isi formulir untuk membuat Kuitansi baru
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nomorKuitansi">Nomor Kuitansi *</Label>
                  <Input
                    id="nomorKuitansi"
                    value={formData.nomorKuitansi}
                    onChange={(e) => setFormData({ ...formData, nomorKuitansi: e.target.value })}
                    placeholder="Contoh: KW/001/2024"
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
                <Label htmlFor="spbyId">SPBy *</Label>
                <Select value={formData.spbyId} onValueChange={(value) => setFormData({ ...formData, spbyId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih SPBy" />
                  </SelectTrigger>
                  <SelectContent>
                    {spby.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.nomorSpby} - {item.pihakBayarNama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Label htmlFor="diterimaDari">Diterima Dari *</Label>
                <Input
                  id="diterimaDari"
                  value={formData.diterimaDari}
                  onChange={(e) => setFormData({ ...formData, diterimaDari: e.target.value })}
                  placeholder="Nama pemberi dana"
                />
              </div>

              <div>
                <Label htmlFor="jumlah">Jumlah *</Label>
                <Input
                  id="jumlah"
                  type="number"
                  value={formData.jumlah}
                  onChange={(e) => setFormData({ ...formData, jumlah: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="uraian">Uraian *</Label>
                <Textarea
                  id="uraian"
                  value={formData.uraian}
                  onChange={(e) => setFormData({ ...formData, uraian: e.target.value })}
                  placeholder="Masukkan uraian pembayaran"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="untukPembayaran">Untuk Pembayaran</Label>
                <Textarea
                  id="untukPembayaran"
                  value={formData.untukPembayaran}
                  onChange={(e) => setFormData({ ...formData, untukPembayaran: e.target.value })}
                  placeholder="Masukkan keterangan pembayaran"
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleCreateKuitansi}>
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail Kuitansi</DialogTitle>
              <DialogDescription>
                Informasi lengkap dokumen Kuitansi
              </DialogDescription>
            </DialogHeader>
            {selectedKuitansi && (
              <ScrollArea className="max-h-[70vh]">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Receipt className="mr-2 h-4 w-4" />
                          Informasi Kuitansi
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">Nomor Kuitansi</Label>
                          <p className="font-medium">{selectedKuitansi.nomorKuitansi}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Tanggal</Label>
                          <p className="font-medium">{new Date(selectedKuitansi.tanggal).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Jumlah</Label>
                          <p className="font-medium text-lg">{formatCurrency(selectedKuitansi.jumlah)}</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <Building className="mr-2 h-4 w-4" />
                          Informasi Terkait
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">SPBy</Label>
                          <p className="font-medium">{selectedKuitansi.spbyNomor || '-'}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Pihak Ketiga</Label>
                          <p className="font-medium">{selectedKuitansi.pihakKetigaNama || '-'}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Diterima Dari</Label>
                          <p className="font-medium">{selectedKuitansi.diterimaDari || '-'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Uraian</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">
                        {selectedKuitansi.uraian || 'Tidak ada uraian'}
                      </p>
                    </CardContent>
                  </Card>

                  {selectedKuitansi.untukPembayaran && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Untuk Pembayaran</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {selectedKuitansi.untukPembayaran}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
                    <div>
                      <Label>Dibuat pada</Label>
                      <p>{new Date(selectedKuitansi.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <Label>Diupdate pada</Label>
                      <p>{new Date(selectedKuitansi.updatedAt).toLocaleString('id-ID')}</p>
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
              <DialogTitle>Edit Kuitansi</DialogTitle>
              <DialogDescription>
                Perbarui informasi Kuitansi
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editNomorKuitansi">Nomor Kuitansi *</Label>
                  <Input
                    id="editNomorKuitansi"
                    value={formData.nomorKuitansi}
                    onChange={(e) => setFormData({ ...formData, nomorKuitansi: e.target.value })}
                    placeholder="Contoh: KW/001/2024"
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
                <Label htmlFor="editSpbyId">SPBy *</Label>
                <Select value={formData.spbyId} onValueChange={(value) => setFormData({ ...formData, spbyId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih SPBy" />
                  </SelectTrigger>
                  <SelectContent>
                    {spby.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.nomorSpby} - {item.pihakBayarNama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Label htmlFor="editDiterimaDari">Diterima Dari *</Label>
                <Input
                  id="editDiterimaDari"
                  value={formData.diterimaDari}
                  onChange={(e) => setFormData({ ...formData, diterimaDari: e.target.value })}
                  placeholder="Nama pemberi dana"
                />
              </div>

              <div>
                <Label htmlFor="editJumlah">Jumlah *</Label>
                <Input
                  id="editJumlah"
                  type="number"
                  value={formData.jumlah}
                  onChange={(e) => setFormData({ ...formData, jumlah: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="editUraian">Uraian *</Label>
                <Textarea
                  id="editUraian"
                  value={formData.uraian}
                  onChange={(e) => setFormData({ ...formData, uraian: e.target.value })}
                  placeholder="Masukkan uraian pembayaran"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="editUntukPembayaran">Untuk Pembayaran</Label>
                <Textarea
                  id="editUntukPembayaran"
                  value={formData.untukPembayaran}
                  onChange={(e) => setFormData({ ...formData, untukPembayaran: e.target.value })}
                  placeholder="Masukkan keterangan pembayaran"
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleUpdateKuitansi}>
                Perbarui
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Upload Modal */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload File Kuitansi</DialogTitle>
              <DialogDescription>
                Upload file untuk kuitansi {selectedKuitansi?.nomorKuitansi}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="file">File *</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Format yang didukung: PDF, JPG, JPEG, PNG (Max 10MB)
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>
                Batal
              </Button>
              <Button 
                onClick={handleFileUpload} 
                disabled={!uploadFile || isUploading}
              >
                {isUploading ? 'Mengunggah...' : 'Upload'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}