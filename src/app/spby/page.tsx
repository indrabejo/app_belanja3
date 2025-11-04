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
import { Plus, Search, Edit, Trash2, Eye, FileText, Calendar, Building, DollarSign, Printer } from 'lucide-react'
import Layout from '@/components/layout'
import { toast } from '@/hooks/use-toast'

interface Spby {
  id: string
  nomorSpby: string
  tanggal: string
  suratTagihanId: string
  suratTagihanNomor?: string
  keterangan: string
  jumlahPembayaran: number
  pihakBayarId: string
  pihakBayarNama: string
  createdAt: string
  updatedAt: string
}

export default function SpbyPage() {
  const [spby, setSpby] = useState<Spby[]>([])
  const [suratTagihan, setSuratTagihan] = useState<any[]>([])
  const [pihakKetiga, setPihakKetiga] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedSpby, setSelectedSpby] = useState<Spby | null>(null)
  const [formData, setFormData] = useState({
    nomorSpby: '',
    tanggal: new Date().toISOString().split('T')[0],
    suratTagihanId: '',
    keterangan: '',
    jumlahPembayaran: '',
    pihakBayarId: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [spbyRes, suratRes, pihakRes] = await Promise.all([
        fetch('/api/spby'),
        fetch('/api/surat-tagihan'),
        fetch('/api/master-data/pihak-ketiga')
      ])

      if (spbyRes.ok) {
        const spbyData = await spbyRes.json()
        setSpby(spbyData)
      }

      if (suratRes.ok) {
        const suratData = await suratRes.json()
        setSuratTagihan(suratData)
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

  const handleCreateSpby = async () => {
    try {
      const response = await fetch('/api/spby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          jumlahPembayaran: parseFloat(formData.jumlahPembayaran) || 0
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'SPBy berhasil dibuat'
        })
        setIsCreateModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal membuat SPBy',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error creating spby:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat membuat SPBy',
        variant: 'destructive'
      })
    }
  }

  const handleUpdateSpby = async () => {
    if (!selectedSpby) return

    try {
      const response = await fetch(`/api/spby/${selectedSpby.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          jumlahPembayaran: parseFloat(formData.jumlahPembayaran) || 0
        })
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'SPBy berhasil diperbarui'
        })
        setIsEditModalOpen(false)
        resetForm()
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal memperbarui SPBy',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error updating spby:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat memperbarui SPBy',
        variant: 'destructive'
      })
    }
  }

  const handleDeleteSpby = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus SPBy ini?')) return

    try {
      const response = await fetch(`/api/spby/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'SPBy berhasil dihapus'
        })
        fetchData()
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.message || 'Gagal menghapus SPBy',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error deleting spby:', error)
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan saat menghapus SPBy',
        variant: 'destructive'
      })
    }
  }

  const resetForm = () => {
    setFormData({
      nomorSpby: '',
      tanggal: new Date().toISOString().split('T')[0],
      suratTagihanId: '',
      keterangan: '',
      jumlahPembayaran: '',
      pihakBayarId: ''
    })
    setSelectedSpby(null)
  }

  const openEditModal = (spby: Spby) => {
    setSelectedSpby(spby)
    setFormData({
      nomorSpby: spby.nomorSpby,
      tanggal: spby.tanggal.split('T')[0],
      suratTagihanId: spby.suratTagihanId,
      keterangan: spby.keterangan,
      jumlahPembayaran: spby.jumlahPembayaran.toString(),
      pihakBayarId: spby.pihakBayarId
    })
    setIsEditModalOpen(true)
  }

  const openViewModal = (spby: Spby) => {
    setSelectedSpby(spby)
    setIsViewModalOpen(true)
  }

  const handlePrintSpby = (spby: Spby) => {
    const printUrl = `/api/spby/pdf/${spby.id}`
    window.open(printUrl, '_blank')
  }

  const filteredSpby = spby.filter(item =>
    item.nomorSpby.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.pihakBayarNama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.suratTagihanNomor?.toLowerCase().includes(searchTerm.toLowerCase())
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
            <h1 className="text-3xl font-bold tracking-tight">SPBy</h1>
            <p className="text-muted-foreground">
              Manajemen dokumen Surat Perintah Bayar
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Buat SPBy
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Daftar SPBy</CardTitle>
            <CardDescription>
              Semua dokumen SPBy yang telah dibuat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari SPBy..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {filteredSpby.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Belum ada SPBy</h3>
                <p className="text-muted-foreground mb-4">
                  Buat SPBy pertama Anda untuk memulai
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Buat SPBy
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nomor SPBy</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Surat Tagihan</TableHead>
                      <TableHead>Pihak Bayar</TableHead>
                      <TableHead>Jumlah Pembayaran</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSpby.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.nomorSpby}</TableCell>
                        <TableCell>{new Date(item.tanggal).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell>{item.suratTagihanNomor || '-'}</TableCell>
                        <TableCell>{item.pihakBayarNama || '-'}</TableCell>
                        <TableCell>{formatCurrency(item.jumlahPembayaran)}</TableCell>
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
                              onClick={() => handlePrintSpby(item)}
                              title="Print"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeleteSpby(item.id)}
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
              <DialogTitle>Buat SPBy Baru</DialogTitle>
              <DialogDescription>
                Isi formulir untuk membuat SPBy baru
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nomorSpby">Nomor SPBy *</Label>
                  <Input
                    id="nomorSpby"
                    value={formData.nomorSpby}
                    onChange={(e) => setFormData({ ...formData, nomorSpby: e.target.value })}
                    placeholder="Contoh: SPBy/001/2024"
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
                <Label htmlFor="suratTagihanId">Surat Tagihan *</Label>
                <Select value={formData.suratTagihanId} onValueChange={(value) => setFormData({ ...formData, suratTagihanId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih surat tagihan" />
                  </SelectTrigger>
                  <SelectContent>
                    {suratTagihan.map((surat) => (
                      <SelectItem key={surat.id} value={surat.id}>
                        {surat.nomorSurat} - {surat.pihakKetigaNama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="pihakBayarId">Pihak Bayar *</Label>
                <Select value={formData.pihakBayarId} onValueChange={(value) => setFormData({ ...formData, pihakBayarId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pihak bayar" />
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
                <Label htmlFor="jumlahPembayaran">Jumlah Pembayaran *</Label>
                <Input
                  id="jumlahPembayaran"
                  type="number"
                  value={formData.jumlahPembayaran}
                  onChange={(e) => setFormData({ ...formData, jumlahPembayaran: e.target.value })}
                  placeholder="0"
                />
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
              <Button onClick={handleCreateSpby}>
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Detail SPBy</DialogTitle>
              <DialogDescription>
                Informasi lengkap dokumen SPBy
              </DialogDescription>
            </DialogHeader>
            {selectedSpby && (
              <ScrollArea className="max-h-[70vh]">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center">
                          <FileText className="mr-2 h-4 w-4" />
                          Informasi SPBy
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label className="text-xs text-slate-500">Nomor SPBy</Label>
                          <p className="font-medium">{selectedSpby.nomorSpby}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Tanggal</Label>
                          <p className="font-medium">{new Date(selectedSpby.tanggal).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Jumlah Pembayaran</Label>
                          <p className="font-medium text-lg">{formatCurrency(selectedSpby.jumlahPembayaran)}</p>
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
                          <Label className="text-xs text-slate-500">Surat Tagihan</Label>
                          <p className="font-medium">{selectedSpby.suratTagihanNomor || '-'}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Pihak Bayar</Label>
                          <p className="font-medium">{selectedSpby.pihakBayarNama || '-'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {selectedSpby.keterangan && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Keterangan</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {selectedSpby.keterangan}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
                    <div>
                      <Label>Dibuat pada</Label>
                      <p>{new Date(selectedSpby.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <Label>Diupdate pada</Label>
                      <p>{new Date(selectedSpby.updatedAt).toLocaleString('id-ID')}</p>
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
              <DialogTitle>Edit SPBy</DialogTitle>
              <DialogDescription>
                Perbarui informasi SPBy
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editNomorSpby">Nomor SPBy *</Label>
                  <Input
                    id="editNomorSpby"
                    value={formData.nomorSpby}
                    onChange={(e) => setFormData({ ...formData, nomorSpby: e.target.value })}
                    placeholder="Contoh: SPBy/001/2024"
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
                <Label htmlFor="editSuratTagihanId">Surat Tagihan *</Label>
                <Select value={formData.suratTagihanId} onValueChange={(value) => setFormData({ ...formData, suratTagihanId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih surat tagihan" />
                  </SelectTrigger>
                  <SelectContent>
                    {suratTagihan.map((surat) => (
                      <SelectItem key={surat.id} value={surat.id}>
                        {surat.nomorSurat} - {surat.pihakKetigaNama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="editPihakBayarId">Pihak Bayar *</Label>
                <Select value={formData.pihakBayarId} onValueChange={(value) => setFormData({ ...formData, pihakBayarId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pihak bayar" />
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
                <Label htmlFor="editJumlahPembayaran">Jumlah Pembayaran *</Label>
                <Input
                  id="editJumlahPembayaran"
                  type="number"
                  value={formData.jumlahPembayaran}
                  onChange={(e) => setFormData({ ...formData, jumlahPembayaran: e.target.value })}
                  placeholder="0"
                />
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
              <Button onClick={handleUpdateSpby}>
                Perbarui
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}