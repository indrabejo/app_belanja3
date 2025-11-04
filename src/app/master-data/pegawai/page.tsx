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
  Users,
  AlertCircle
} from 'lucide-react'

interface Pegawai {
  id: string
  nip: string
  name: string
  position: string
  opdId: string
  opdName: string
  phone: string
  email: string
  address: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

interface Opd {
  id: string
  name: string
  code: string
  status: 'active' | 'inactive'
}

export default function PegawaiManagement() {
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>([])
  const [opdList, setOpdList] = useState<Opd[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPegawai, setSelectedPegawai] = useState<Pegawai | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    nip: '',
    position: '',
    opdId: '',
    phone: '',
    email: '',
    address: '',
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
      const [pegawaiResponse, opdResponse] = await Promise.all([
        fetch('/api/pegawai'),
        fetch('/api/opd')
      ])
      
      if (pegawaiResponse.ok) {
        const pegawaiData = await pegawaiResponse.json()
        setPegawaiList(pegawaiData)
      }
      
      if (opdResponse.ok) {
        const opdData = await opdResponse.json()
        setOpdList(opdData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPegawai = pegawaiList.filter(pegawai =>
    pegawai.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pegawai.nip.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pegawai.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pegawai.opdName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800'
  }

  const handleAddPegawai = () => {
    setFormData({
      name: '',
      nip: '',
      position: '',
      opdId: '',
      phone: '',
      email: '',
      address: '',
      status: 'active'
    })
    setError('')
    setShowAddModal(true)
  }

  const handleViewPegawai = (pegawai: Pegawai) => {
    setSelectedPegawai(pegawai)
    setShowViewModal(true)
  }

  const handleEditPegawai = (pegawai: Pegawai) => {
    setSelectedPegawai(pegawai)
    setFormData({
      name: pegawai.name,
      nip: pegawai.nip,
      position: pegawai.position,
      opdId: pegawai.opdId,
      phone: pegawai.phone,
      email: pegawai.email,
      address: pegawai.address,
      status: pegawai.status
    })
    setError('')
    setShowEditModal(true)
  }

  const handleDeletePegawai = (pegawai: Pegawai) => {
    setSelectedPegawai(pegawai)
    setShowDeleteModal(true)
  }

  const handleSubmitAdd = async () => {
    if (!formData.name || !formData.position || !formData.opdId) {
      setError('Nama, jabatan, dan OPD wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/pegawai', {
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
        setError(errorData.error || 'Gagal menambah pegawai')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambah pegawai')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEdit = async () => {
    if (!selectedPegawai || !formData.name || !formData.position || !formData.opdId) {
      setError('Nama, jabatan, dan OPD wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch(`/api/pegawai/${selectedPegawai.id}`, {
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
        setError(errorData.error || 'Gagal mengubah pegawai')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mengubah pegawai')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedPegawai) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/pegawai/${selectedPegawai.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadData()
        setShowDeleteModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menghapus pegawai')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus pegawai')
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
              <p className="text-gray-600">Memuat data pegawai...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Manajemen Pegawai</h1>
            <p className="text-gray-600">Kelola data pegawai OPD</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddPegawai}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Pegawai
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama, NIP, atau jabatan..."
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

        {/* Pegawai Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Pegawai</CardTitle>
            <CardDescription>Total {filteredPegawai.length} pegawai</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi Pegawai</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">NIP</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">OPD</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPegawai.map((pegawai) => (
                    <tr key={pegawai.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{pegawai.name}</p>
                            <p className="text-sm text-gray-500">{pegawai.position}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                              <span>📞 {pegawai.phone}</span>
                              <span>✉️ {pegawai.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-mono text-gray-900">{pegawai.nip}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{pegawai.opdName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(pegawai.status)}>
                          {pegawai.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewPegawai(pegawai)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditPegawai(pegawai)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeletePegawai(pegawai)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredPegawai.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada data pegawai yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Add Pegawai Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Pegawai Baru</DialogTitle>
              <DialogDescription>
                Masukkan data pegawai yang akan ditambahkan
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
                  <Label htmlFor="name">Nama Pegawai *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama pegawai"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nip">NIP</Label>
                  <Input
                    id="nip"
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    placeholder="Masukkan NIP"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="position">Jabatan *</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Masukkan jabatan"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="opdId">OPD *</Label>
                  <Select value={formData.opdId} onValueChange={(value) => setFormData({ ...formData, opdId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih OPD" />
                    </SelectTrigger>
                    <SelectContent>
                      {opdList.map((opd) => (
                        <SelectItem key={opd.id} value={opd.id}>
                          {opd.name}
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

        {/* View Pegawai Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail Pegawai</DialogTitle>
              <DialogDescription>
                Informasi lengkap pegawai
              </DialogDescription>
            </DialogHeader>
            {selectedPegawai && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nama Pegawai</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">NIP</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.nip || '-'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Jabatan</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.position}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">OPD</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.opdName}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Alamat</Label>
                  <p className="mt-1 text-sm">{selectedPegawai.address || '-'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Telepon</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.phone || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Email</Label>
                    <p className="mt-1 text-sm">{selectedPegawai.email || '-'}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Status</Label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(selectedPegawai.status)}>
                      {selectedPegawai.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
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

        {/* Edit Pegawai Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Pegawai</DialogTitle>
              <DialogDescription>
                Ubah data pegawai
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
                  <Label htmlFor="edit-name">Nama Pegawai *</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama pegawai"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-nip">NIP</Label>
                  <Input
                    id="edit-nip"
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    placeholder="Masukkan NIP"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-position">Jabatan *</Label>
                  <Input
                    id="edit-position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Masukkan jabatan"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-opdId">OPD *</Label>
                  <Select value={formData.opdId} onValueChange={(value) => setFormData({ ...formData, opdId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih OPD" />
                    </SelectTrigger>
                    <SelectContent>
                      {opdList.map((opd) => (
                        <SelectItem key={opd.id} value={opd.id}>
                          {opd.name}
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
              <DialogTitle>Konfirmasi Hapus Pegawai</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus pegawai ini?
              </DialogDescription>
            </DialogHeader>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}
            {selectedPegawai && (
              <div className="py-4">
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="font-medium">{selectedPegawai.name}</p>
                  <p className="text-sm text-gray-500">{selectedPegawai.nip || 'Tidak ada NIP'}</p>
                  <p className="text-sm text-gray-500">{selectedPegawai.position}</p>
                  <p className="text-sm text-gray-500">{selectedPegawai.opdName}</p>
                </div>
                <p className="mt-4 text-sm text-gray-600">
                  Peringatan: Pegawai yang memiliki data terkait (order sebagai pejabat teknis, pengurus barang, atau kepala OPD) tidak dapat dihapus.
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