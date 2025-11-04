'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Building,
  AlertCircle
} from 'lucide-react'

interface PihakKetiga {
  id: string
  namaPerusahaan: string
  namaPimpinan?: string
  jabatanPimpinan?: string
  alamat?: string
  npwp?: string
  rekeningBanks?: Array<{
    id: string
    namaRekening: string
    nomorRekening: string
    bank?: string
  }>
  createdAt?: string
  updatedAt?: string
}

export default function PihakKetigaManagement() {
  const [pihakKetigaList, setPihakKetigaList] = useState<PihakKetiga[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPihakKetiga, setSelectedPihakKetiga] = useState<PihakKetiga | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    type: 'perusahaan' as 'perusahaan' | 'perorangan',
    npwp: '',
    address: '',
    phone: '',
    email: '',
    contactPerson: '',
    jabatanPimpinan: '', // Tambah field jabatan
    bankName: '',
    bankAccount: '',
    status: 'active' as 'active' | 'inactive'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/master-data/pihak-ketiga')
      
      if (response.ok) {
        const data = await response.json()
        setPihakKetigaList(data)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPihakKetiga = pihakKetigaList.filter(pihakKetiga =>
    pihakKetiga.namaPerusahaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pihakKetiga.npwp && pihakKetiga.npwp.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (pihakKetiga.namaPimpinan && pihakKetiga.namaPimpinan.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  

  const handleAddPihakKetiga = () => {
    setFormData({
      name: '',
      type: 'perusahaan',
      npwp: '',
      address: '',
      phone: '',
      email: '',
      contactPerson: '',
      jabatanPimpinan: '', // Tambah field jabatan
      bankName: '',
      bankAccount: '',
      status: 'active'
    })
    setError('')
    setShowAddModal(true)
  }

  const handleViewPihakKetiga = (pihakKetiga: PihakKetiga) => {
    setSelectedPihakKetiga(pihakKetiga)
    setShowViewModal(true)
  }

  const handleEditPihakKetiga = (pihakKetiga: PihakKetiga) => {
    setSelectedPihakKetiga(pihakKetiga)
    setFormData({
      name: pihakKetiga.namaPerusahaan,
      type: 'perusahaan',
      npwp: pihakKetiga.npwp || '',
      address: pihakKetiga.alamat || '',
      phone: '',
      email: '',
      contactPerson: pihakKetiga.namaPimpinan || '',
      jabatanPimpinan: pihakKetiga.jabatanPimpinan || '', // Tambah field jabatan
      bankName: pihakKetiga.rekeningBanks?.[0]?.bank || '',
      bankAccount: pihakKetiga.rekeningBanks?.[0]?.nomorRekening || '',
      status: 'active'
    })
    setError('')
    setShowEditModal(true)
  }

  const handleDeletePihakKetiga = (pihakKetiga: PihakKetiga) => {
    setSelectedPihakKetiga(pihakKetiga)
    setShowDeleteModal(true)
  }

  const handleSubmitAdd = async () => {
    if (!formData.name || !formData.npwp) {
      setError('Nama dan NPWP wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/master-data/pihak-ketiga', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await loadData()
        setShowAddModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menambah pihak ketiga')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambah pihak ketiga')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEdit = async () => {
    if (!selectedPihakKetiga || !formData.name || !formData.npwp) {
      setError('Nama dan NPWP wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch(`/api/master-data/pihak-ketiga/${selectedPihakKetiga.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await loadData()
        setShowEditModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal mengubah pihak ketiga')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mengubah pihak ketiga')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedPihakKetiga) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/master-data/pihak-ketiga/${selectedPihakKetiga.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadData()
        setShowDeleteModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menghapus pihak ketiga')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus pihak ketiga')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat data pihak ketiga...</p>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manajemen Pihak Ketiga</h1>
            <p className="text-gray-600">Kelola data vendor dan pihak ketiga</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddPihakKetiga}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Pihak Ketiga
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama, NPWP, atau contact person..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pihak Ketiga Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Pihak Ketiga</CardTitle>
            <CardDescription>Total {filteredPihakKetiga.length} pihak ketiga</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi Pihak Ketiga</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">NPWP</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Contact Person & Jabatan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bank</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPihakKetiga.map((pihakKetiga) => (
                    <tr key={pihakKetiga.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Building className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-medium text-gray-900">{pihakKetiga.namaPerusahaan}</p>
                              <Badge className="bg-blue-100 text-blue-800">
                                Perusahaan
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">{pihakKetiga.alamat || 'Alamat tidak tersedia'}</p>
                            {pihakKetiga.namaPimpinan && (
                              <p className="text-sm text-gray-500">Contact: {pihakKetiga.namaPimpinan}{pihakKetiga.jabatanPimpinan ? ` - ${pihakKetiga.jabatanPimpinan}` : ''}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-mono text-gray-900">{pihakKetiga.npwp || '-'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-sm text-gray-900">{pihakKetiga.namaPimpinan || '-'}</span>
                          {pihakKetiga.jabatanPimpinan && (
                            <p className="text-xs text-gray-500">{pihakKetiga.jabatanPimpinan}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {pihakKetiga.rekeningBanks && pihakKetiga.rekeningBanks.length > 0 ? (
                          <div>
                            <p className="text-sm text-gray-900">{pihakKetiga.rekeningBanks[0].bank}</p>
                            <p className="text-sm font-mono text-gray-500">{pihakKetiga.rekeningBanks[0].nomorRekening}</p>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className="bg-green-100 text-green-800">
                          Aktif
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewPihakKetiga(pihakKetiga)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditPihakKetiga(pihakKetiga)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeletePihakKetiga(pihakKetiga)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredPihakKetiga.length === 0 && (
                <div className="text-center py-8">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada data pihak ketiga yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Add Pihak Ketiga Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Pihak Ketiga Baru</DialogTitle>
              <DialogDescription>
                Masukkan data pihak ketiga yang akan ditambahkan
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-600">{error}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Pihak Ketiga *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama perusahaan atau pihak ketiga"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipe *</Label>
                  <Select value={formData.type} onValueChange={(value: 'perusahaan' | 'perorangan') => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih tipe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="perusahaan">Perusahaan</SelectItem>
                      <SelectItem value="perorangan">Perorangan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="npwp">NPWP *</Label>
                  <Input
                    id="npwp"
                    value={formData.npwp}
                    onChange={(e) => setFormData({ ...formData, npwp: e.target.value })}
                    placeholder="Masukkan NPWP"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="Masukkan nama contact person"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jabatanPimpinan">Jabatan Pimpinan</Label>
                  <Input
                    id="jabatanPimpinan"
                    value={formData.jabatanPimpinan}
                    onChange={(e) => setFormData({ ...formData, jabatanPimpinan: e.target.value })}
                    placeholder="Masukkan jabatan pimpinan (contoh: Direktur, Pimpinan, Manager)"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Alamat</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Masukkan alamat lengkap"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telepon</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Masukkan nomor telepon"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Masukkan email"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Nama Bank</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="Masukkan nama bank"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankAccount">Nomor Rekening</Label>
                  <Input
                    id="bankAccount"
                    value={formData.bankAccount}
                    onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                    placeholder="Masukkan nomor rekening"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitAdd} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Pihak Ketiga Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail Pihak Ketiga</DialogTitle>
              <DialogDescription>
                Informasi lengkap pihak ketiga
              </DialogDescription>
            </DialogHeader>
            {selectedPihakKetiga && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nama Pihak Ketiga</Label>
                    <p className="mt-1 text-sm">{selectedPihakKetiga.namaPerusahaan}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Tipe</Label>
                    <div className="mt-1">
                      <Badge className="bg-blue-100 text-blue-800">
                        Perusahaan
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">NPWP</Label>
                    <p className="mt-1 text-sm font-mono">{selectedPihakKetiga.npwp || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Contact Person</Label>
                    <p className="mt-1 text-sm">{selectedPihakKetiga.namaPimpinan || '-'}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Alamat</Label>
                  <p className="mt-1 text-sm">{selectedPihakKetiga.alamat || '-'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nama Bank</Label>
                    <p className="mt-1 text-sm">
                      {selectedPihakKetiga.rekeningBanks && selectedPihakKetiga.rekeningBanks.length > 0 
                        ? selectedPihakKetiga.rekeningBanks[0].bank 
                        : '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nomor Rekening</Label>
                    <p className="mt-1 text-sm font-mono">
                      {selectedPihakKetiga.rekeningBanks && selectedPihakKetiga.rekeningBanks.length > 0 
                        ? selectedPihakKetiga.rekeningBanks[0].nomorRekening 
                        : '-'}
                    </p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Status</Label>
                  <div className="mt-1">
                    <Badge className="bg-green-100 text-green-800">
                      Aktif
                    </Badge>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setShowViewModal(false)}>
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Pihak Ketiga Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Pihak Ketiga</DialogTitle>
              <DialogDescription>
                Ubah data pihak ketiga
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-600">{error}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Nama Pihak Ketiga *</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama perusahaan atau pihak ketiga"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Tipe *</Label>
                  <Select value={formData.type} onValueChange={(value: 'perusahaan' | 'perorangan') => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih tipe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="perusahaan">Perusahaan</SelectItem>
                      <SelectItem value="perorangan">Perorangan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-npwp">NPWP *</Label>
                  <Input
                    id="edit-npwp"
                    value={formData.npwp}
                    onChange={(e) => setFormData({ ...formData, npwp: e.target.value })}
                    placeholder="Masukkan NPWP"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contactPerson">Contact Person</Label>
                  <Input
                    id="edit-contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="Masukkan nama contact person"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-jabatanPimpinan">Jabatan Pimpinan</Label>
                  <Input
                    id="edit-jabatanPimpinan"
                    value={formData.jabatanPimpinan}
                    onChange={(e) => setFormData({ ...formData, jabatanPimpinan: e.target.value })}
                    placeholder="Masukkan jabatan pimpinan (contoh: Direktur, Pimpinan, Manager)"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-address">Alamat</Label>
                <Input
                  id="edit-address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Masukkan alamat lengkap"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Telepon</Label>
                  <Input
                    id="edit-phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Masukkan nomor telepon"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Masukkan email"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-bankName">Nama Bank</Label>
                  <Input
                    id="edit-bankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="Masukkan nama bank"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-bankAccount">Nomor Rekening</Label>
                  <Input
                    id="edit-bankAccount"
                    value={formData.bankAccount}
                    onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                    placeholder="Masukkan nomor rekening"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitEdit} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus Pihak Ketiga</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus pihak ketiga ini?
              </DialogDescription>
            </DialogHeader>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}
            {selectedPihakKetiga && (
              <div className="py-4">
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="font-medium">{selectedPihakKetiga.namaPerusahaan}</p>
                  <p className="text-sm text-gray-500">{selectedPihakKetiga.npwp}</p>
                  <p className="text-sm text-gray-500">
                    {selectedPihakKetiga.namaPimpinan || 'Tidak ada contact person'}
                    {selectedPihakKetiga.jabatanPimpinan && ` - ${selectedPihakKetiga.jabatanPimpinan}`}
                  </p>
                </div>
                <p className="mt-4 text-sm text-gray-600">
                  Peringatan: Pihak ketiga yang memiliki data terkait (order, surat tagihan, SPBY, atau kuitansi) tidak dapat dihapus.
                </p>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDelete} 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Menghapus...' : 'Hapus'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}