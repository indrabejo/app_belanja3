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
  Building2,
  X,
  AlertCircle
} from 'lucide-react'

interface Opd {
  id: string
  name: string
  code: string
  pemdaId: string
  pemdaName: string
  address: string
  phone: string
  email: string
  headOfOffice: string
  headOfOfficeNip?: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

interface Pemda {
  id: string
  name: string
  code: string
  status: 'active' | 'inactive'
}

export default function OpdManagement() {
  const [opdList, setOpdList] = useState<Opd[]>([])
  const [pemdaList, setPemdaList] = useState<Pemda[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedOpd, setSelectedOpd] = useState<Opd | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    headOfOffice: '',
    headOfOfficeNip: '',
    pemdaId: '',
    phone: '',
    email: '',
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
      const [opdResponse, pemdaResponse] = await Promise.all([
        fetch('/api/opd'),
        fetch('/api/pemda')
      ])
      
      if (opdResponse.ok) {
        const opdData = await opdResponse.json()
        setOpdList(opdData)
      }
      
      if (pemdaResponse.ok) {
        const pemdaData = await pemdaResponse.json()
        setPemdaList(pemdaData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredOpd = opdList.filter(opd =>
    opd.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opd.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opd.headOfOffice.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opd.pemdaName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800'
  }

  const handleAddOpd = () => {
    setFormData({
      name: '',
      address: '',
      headOfOffice: '',
      headOfOfficeNip: '',
      pemdaId: '',
      phone: '',
      email: '',
      status: 'active'
    })
    setError('')
    setShowAddModal(true)
  }

  const handleViewOpd = (opd: Opd) => {
    setSelectedOpd(opd)
    setShowViewModal(true)
  }

  const handleEditOpd = (opd: Opd) => {
    setSelectedOpd(opd)
    setFormData({
      name: opd.name,
      address: opd.address,
      headOfOffice: opd.headOfOffice,
      headOfOfficeNip: opd.headOfOfficeNip || '',
      pemdaId: opd.pemdaId,
      phone: opd.phone,
      email: opd.email,
      status: opd.status
    })
    setError('')
    setShowEditModal(true)
  }

  const handleDeleteOpd = (opd: Opd) => {
    setSelectedOpd(opd)
    setShowDeleteModal(true)
  }

  const handleSubmitAdd = async () => {
    if (!formData.name || !formData.pemdaId) {
      setError('Nama dan PEMDA wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/opd', {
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
        setError(errorData.error || 'Gagal menambah OPD')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambah OPD')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEdit = async () => {
    if (!selectedOpd || !formData.name || !formData.pemdaId) {
      setError('Nama dan PEMDA wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch(`/api/opd/${selectedOpd.id}`, {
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
        setError(errorData.error || 'Gagal mengubah OPD')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mengubah OPD')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedOpd) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/opd/${selectedOpd.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadData()
        setShowDeleteModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menghapus OPD')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus OPD')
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
              <p className="text-gray-600">Memuat data OPD...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Manajemen OPD</h1>
            <p className="text-gray-600">Kelola data Organisasi Perangkat Daerah</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddOpd}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah OPD
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama, kode, atau kepala dinas..."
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

        {/* OPD Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar OPD</CardTitle>
            <CardDescription>Total {filteredOpd.length} OPD</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi OPD</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Kode</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">PEMDA</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Kepala Dinas</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOpd.map((opd) => (
                    <tr key={opd.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{opd.name}</p>
                            <p className="text-sm text-gray-500">{opd.address}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                              <span>📞 {opd.phone}</span>
                              <span>✉️ {opd.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{opd.code}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{opd.pemdaName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{opd.headOfOffice}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(opd.status)}>
                          {opd.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewOpd(opd)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditOpd(opd)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteOpd(opd)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredOpd.length === 0 && (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada data OPD yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Add OPD Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah OPD Baru</DialogTitle>
              <DialogDescription>
                Masukkan data OPD yang akan ditambahkan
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
                  <Label htmlFor="name">Nama OPD *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama OPD"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pemdaId">PEMDA *</Label>
                  <Select value={formData.pemdaId} onValueChange={(value) => setFormData({ ...formData, pemdaId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih PEMDA" />
                    </SelectTrigger>
                    <SelectContent>
                      {pemdaList.map((pemda) => (
                        <SelectItem key={pemda.id} value={pemda.id}>
                          {pemda.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Alamat</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Masukkan alamat"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="headOfOffice">Kepala Dinas</Label>
                  <Input
                    id="headOfOffice"
                    value={formData.headOfOffice}
                    onChange={(e) => setFormData({ ...formData, headOfOffice: e.target.value })}
                    placeholder="Masukkan nama kepala dinas"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="headOfOfficeNip">NIP Kepala Dinas</Label>
                  <Input
                    id="headOfOfficeNip"
                    value={formData.headOfOfficeNip}
                    onChange={(e) => setFormData({ ...formData, headOfOfficeNip: e.target.value })}
                    placeholder="Masukkan NIP kepala dinas"
                  />
                </div>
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

        {/* View OPD Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail OPD</DialogTitle>
              <DialogDescription>
                Informasi lengkap OPD
              </DialogDescription>
            </DialogHeader>
            {selectedOpd && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nama OPD</Label>
                    <p className="mt-1 text-sm">{selectedOpd.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Kode OPD</Label>
                    <p className="mt-1 text-sm">{selectedOpd.code}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">PEMDA</Label>
                    <p className="mt-1 text-sm">{selectedOpd.pemdaName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Status</Label>
                    <div className="mt-1">
                      <Badge className={getStatusColor(selectedOpd.status)}>
                        {selectedOpd.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Alamat</Label>
                  <p className="mt-1 text-sm">{selectedOpd.address || '-'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Kepala Dinas</Label>
                    <p className="mt-1 text-sm">{selectedOpd.headOfOffice || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">NIP Kepala Dinas</Label>
                    <p className="mt-1 text-sm">{selectedOpd.headOfOfficeNip || '-'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Telepon</Label>
                    <p className="mt-1 text-sm">{selectedOpd.phone || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Email</Label>
                    <p className="mt-1 text-sm">{selectedOpd.email || '-'}</p>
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

        {/* Edit OPD Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit OPD</DialogTitle>
              <DialogDescription>
                Ubah data OPD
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
                  <Label htmlFor="edit-name">Nama OPD *</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama OPD"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-pemdaId">PEMDA *</Label>
                  <Select value={formData.pemdaId} onValueChange={(value) => setFormData({ ...formData, pemdaId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih PEMDA" />
                    </SelectTrigger>
                    <SelectContent>
                      {pemdaList.map((pemda) => (
                        <SelectItem key={pemda.id} value={pemda.id}>
                          {pemda.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-address">Alamat</Label>
                <Input
                  id="edit-address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Masukkan alamat"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-headOfOffice">Kepala Dinas</Label>
                  <Input
                    id="edit-headOfOffice"
                    value={formData.headOfOffice}
                    onChange={(e) => setFormData({ ...formData, headOfOffice: e.target.value })}
                    placeholder="Masukkan nama kepala dinas"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-headOfOfficeNip">NIP Kepala Dinas</Label>
                  <Input
                    id="edit-headOfOfficeNip"
                    value={formData.headOfOfficeNip}
                    onChange={(e) => setFormData({ ...formData, headOfOfficeNip: e.target.value })}
                    placeholder="Masukkan NIP kepala dinas"
                  />
                </div>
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
              <DialogTitle>Konfirmasi Hapus OPD</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus OPD ini?
              </DialogDescription>
            </DialogHeader>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}
            {selectedOpd && (
              <div className="py-4">
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="font-medium">{selectedOpd.name}</p>
                  <p className="text-sm text-gray-500">{selectedOpd.code}</p>
                  <p className="text-sm text-gray-500">{selectedOpd.pemdaName}</p>
                </div>
                <p className="mt-4 text-sm text-gray-600">
                  Peringatan: OPD yang memiliki data terkait (pegawai, program kegiatan, atau order) tidak dapat dihapus.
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